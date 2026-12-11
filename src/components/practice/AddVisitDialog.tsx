"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Loader2, Search, UserPlus, UserRoundCheck, X } from "lucide-react";
import { toast } from "sonner";
import { addVisitAction, searchPatientsAction } from "@/app/practice-actions";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { dash } from "@/components/dashboard/prefs";
import { PatientFields, emptyPatient, patientPayload, type PatientDraft } from "@/components/practice/PatientFields";
import { GENDER_SHORT, PAYMENT_MODES, PAYMENT_MODE_LABEL, dayLabel, type PaymentMode } from "@/lib/appointments/constants";
import type { PatientRow, QueueContext, QueueRow } from "@/lib/appointments/types";
import { cn } from "@/lib/cn";

/**
 * "Add patient to the queue": find an old patient by name, mobile or
 * patient number (their details fill in), or type a new one; pick what the
 * visit is for, the doctor (clinics/hospitals), the day, and the fee if the
 * signed-in person handles fees.
 */
export function AddVisitDialog({
  ctx,
  day,
  today,
  open,
  onOpenChange,
  onAdded,
  preset,
}: {
  ctx: QueueContext;
  day: string;
  today: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdded: (row: QueueRow) => void;
  /** Open with this old patient picked (from the Patients page). */
  preset?: PatientRow;
}) {
  const [picked, setPicked] = useState<PatientRow | null>(preset ?? null);
  const [patient, setPatient] = useState<PatientDraft>(preset ? draftOf(preset) : emptyPatient);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<PatientRow[]>([]);
  const [searching, setSearching] = useState(false);
  const [type, setType] = useState(ctx.visitTypes[0]?.name ?? "");
  const [doctorName, setDoctorName] = useState(ctx.doctors.length === 1 ? ctx.doctors[0]! : "");
  const [date, setDate] = useState(day < today ? today : day);
  const [fee, setFee] = useState(feeOf(ctx, ctx.visitTypes[0]?.name));
  const [paidNow, setPaidNow] = useState("");
  const [mode, setMode] = useState<PaymentMode>("cash");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const seq = useRef(0);

  // Reset each time it opens.
  useEffect(() => {
    if (!open) return;
    setPicked(preset ?? null);
    setPatient(preset ? draftOf(preset) : emptyPatient);
    setQ("");
    setResults([]);
    setType(ctx.visitTypes[0]?.name ?? "");
    setFee(feeOf(ctx, ctx.visitTypes[0]?.name));
    setPaidNow("");
    setMode("cash");
    setDate(day < today ? today : day);
    setError("");
  }, [open, preset, ctx, day, today]);

  // Search as you type (debounced).
  useEffect(() => {
    const text = q.trim();
    if (text.length < 2) {
      setResults([]);
      return;
    }
    const n = ++seq.current;
    setSearching(true);
    const t = setTimeout(async () => {
      const res = await searchPatientsAction(ctx.practice, text);
      if (n !== seq.current) return;
      setSearching(false);
      setResults(res.ok ? res.data.slice(0, 8) : []);
    }, 250);
    return () => clearTimeout(t);
  }, [q, ctx.practice]);

  function pick(p: PatientRow) {
    setPicked(p);
    setPatient(draftOf(p));
    setQ("");
    setResults([]);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    start(async () => {
      const res = await addVisitAction(ctx.practice, {
        ...(picked ? { patientId: picked.id } : {}),
        patient: patientPayload(patient),
        day: date,
        type,
        doctorName,
        ...(ctx.permissions.canFees ? { fee, paidNow, mode } : {}),
      });
      if (!res.ok) return setError(res.error);
      toast.success(`Token ${res.data.token}: ${res.data.patient.name} added${date === today ? "" : ` for ${dayLabel(date)}`}.`);
      onAdded(res.data);
      onOpenChange(false);
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto border-line bg-surface p-0 sm:max-w-2xl">
        <form onSubmit={submit}>
          <div className="sticky top-0 z-10 border-b border-line bg-surface px-5 pb-4 pt-5 sm:px-6">
            <DialogTitle className="font-display text-xl font-semibold text-ink">Add patient to the queue</DialogTitle>
            <DialogDescription className="mt-1 text-sm text-muted-foreground">Only name, mobile, age, gender and area. No medical details.</DialogDescription>
          </div>

          <div className="space-y-5 px-5 py-5 sm:px-6">
            {/* Old patient search */}
            {picked ? (
              <div className="flex items-center gap-3 rounded-xl border border-leaf/30 bg-leaf/10 px-3 py-2.5">
                <UserRoundCheck className="size-5 shrink-0 text-leaf-text" />
                <p className="min-w-0 flex-1 text-sm text-body">
                  <strong className="text-ink">Old patient</strong> · P-{String(picked.no).padStart(4, "0")} · {picked.visits} visit{picked.visits === 1 ? "" : "s"}
                  {picked.lastVisitDay ? ` · last ${dayLabel(picked.lastVisitDay)}` : ""}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setPicked(null);
                    setPatient(emptyPatient);
                  }}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-lagoon hover:underline"
                >
                  <X className="size-4" /> New patient
                </button>
              </div>
            ) : (
              <div className="relative">
                <Search aria-hidden className="pointer-events-none absolute left-3 top-3 size-5 text-muted-foreground" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  autoFocus
                  autoComplete="off"
                  aria-label="Search old patients"
                  placeholder="Old patient? Search name, mobile or P-number"
                  className={cn(dash.input, "pl-10")}
                />
                {searching && <Loader2 aria-hidden className="absolute right-3 top-3 size-5 animate-spin text-muted-foreground" />}
                {results.length > 0 && (
                  <ul className="mt-2 max-h-64 divide-y divide-line overflow-y-auto rounded-xl border border-line bg-paper">
                    {results.map((p) => (
                      <li key={p.id}>
                        <button type="button" onClick={() => pick(p)} className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-muted">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-lagoon/10 text-sm font-bold text-lagoon">{p.name[0]?.toUpperCase()}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-semibold text-ink">{p.name}</span>
                            <span className="block truncate text-xs text-muted-foreground">
                              P-{String(p.no).padStart(4, "0")}
                              {p.phone ? ` · ${p.phone}` : ""}
                              {p.age !== undefined ? ` · ${p.age}${p.gender ? GENDER_SHORT[p.gender] : ""}` : ""}
                              {p.address ? ` · ${p.address}` : ""}
                            </span>
                          </span>
                          <span className="text-xs font-semibold text-lagoon">Select</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                {q.trim().length >= 2 && !searching && results.length === 0 && <p className="mt-2 text-sm text-muted-foreground">No old patient found. Fill in the details below for a new one.</p>}
              </div>
            )}

            <PatientFields value={patient} onChange={setPatient} />

            <div className="space-y-2">
              <p className={dash.label}>Appointment for</p>
              <div className="flex flex-wrap gap-2">
                {ctx.visitTypes.map((t) => (
                  <button
                    key={t.name}
                    type="button"
                    aria-pressed={type === t.name}
                    onClick={() => {
                      setType(t.name);
                      if (t.fee !== undefined) setFee(String(t.fee));
                    }}
                    className={cn(
                      "min-h-10 rounded-full border px-3.5 text-sm font-semibold transition",
                      type === t.name ? "border-lagoon bg-lagoon text-white dark:text-paper" : "border-line bg-paper text-body hover:border-lagoon/50",
                    )}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {ctx.doctors.length > 0 && (
                <label className="block space-y-1.5">
                  <span className={dash.label}>Doctor</span>
                  <select value={doctorName} onChange={(e) => setDoctorName(e.target.value)} className={dash.input}>
                    <option value="">Any doctor</option>
                    {ctx.doctors.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                </label>
              )}
              <label className="block space-y-1.5">
                <span className={dash.label}>Date</span>
                <input type="date" value={date} min={today} onChange={(e) => setDate(e.target.value)} className={dash.input} required />
              </label>
            </div>

            {ctx.permissions.canFees && (
              <div className="grid gap-3 rounded-xl border border-line bg-paper p-3 sm:grid-cols-3">
                <label className="block space-y-1.5">
                  <span className={dash.label}>Fee (₹)</span>
                  <input value={fee} onChange={(e) => setFee(e.target.value.replace(/\D/g, ""))} inputMode="numeric" className={dash.input} placeholder="0" />
                </label>
                <label className="block space-y-1.5">
                  <span className={dash.label}>Paid now (₹)</span>
                  <input value={paidNow} onChange={(e) => setPaidNow(e.target.value.replace(/\D/g, ""))} inputMode="numeric" className={dash.input} placeholder="0" />
                </label>
                <label className="block space-y-1.5">
                  <span className={dash.label}>Mode</span>
                  <select value={mode} onChange={(e) => setMode(e.target.value as PaymentMode)} className={dash.input}>
                    {PAYMENT_MODES.map((m) => (
                      <option key={m} value={m}>
                        {PAYMENT_MODE_LABEL[m]}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="flex flex-wrap gap-2 sm:col-span-3">
                  <button type="button" onClick={() => setPaidNow(fee)} disabled={!fee} className="text-sm font-semibold text-lagoon hover:underline disabled:text-muted-foreground">
                    Paid in full
                  </button>
                  {fee && paidNow && Number(paidNow) < Number(fee) && <span className="text-sm text-muted-foreground">Balance ₹{Number(fee) - Number(paidNow)}</span>}
                  {fee && paidNow && Number(paidNow) > Number(fee) && <span className="text-sm text-clay-text">Paid can&apos;t be more than the fee.</span>}
                </div>
              </div>
            )}

            {error && (
              <p role="alert" className="rounded-lg bg-clay/10 px-3 py-2 text-sm font-medium text-clay-text">
                {error}
              </p>
            )}
          </div>

          <div className="sticky bottom-0 flex items-center justify-end gap-2 border-t border-line bg-surface px-5 py-4 sm:px-6">
            <button type="button" onClick={() => onOpenChange(false)} className={dash.ghost}>
              Cancel
            </button>
            <button type="submit" disabled={pending || patient.name.trim().length < 2} className={dash.primary}>
              {pending ? <Loader2 className="size-4 animate-spin" /> : <UserPlus className="size-4" />} Add to queue
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function draftOf(p: PatientRow): PatientDraft {
  return { name: p.name, age: p.age !== undefined ? String(p.age) : "", gender: p.gender ?? "", address: p.address ?? "", phone: p.phone ?? "" };
}

function feeOf(ctx: QueueContext, type?: string): string {
  const f = ctx.visitTypes.find((t) => t.name === type)?.fee;
  return f !== undefined ? String(f) : "";
}
