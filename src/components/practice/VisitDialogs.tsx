"use client";

import { useEffect, useState, useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { addPaymentAction, patientHistoryAction, removePaymentAction, updatePatientAction, updateVisitAction } from "@/app/practice-actions";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { dash } from "@/components/dashboard/prefs";
import { PatientFields, patientPayload, type PatientDraft } from "@/components/practice/PatientFields";
import { GENDER_LABEL, PAYMENT_MODES, PAYMENT_MODE_LABEL, STATUS_LABEL, dayLabel, rupees, type PaymentMode } from "@/lib/appointments/constants";
import type { PatientRow, QueueContext, QueueRow } from "@/lib/appointments/types";
import { cn } from "@/lib/cn";

const frame = "max-h-[92dvh] overflow-y-auto border-line bg-surface sm:max-w-lg";

/** Fee, payments and "received now" for one visit. */
export function PaymentDialog({ ctx, row, onClose, onSaved }: { ctx: QueueContext; row: QueueRow | null; onClose: () => void; onSaved: (r: QueueRow) => void }) {
  const [fee, setFee] = useState("");
  const [amount, setAmount] = useState("");
  const [mode, setMode] = useState<PaymentMode>("cash");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  useEffect(() => {
    if (!row) return;
    setFee(String(row.fee || ""));
    setAmount(row.balance ? String(row.balance) : "");
    setMode("cash");
    setError("");
  }, [row]);
  if (!row) return null;
  const owner = ctx.permissions.role === "owner";

  function saveFee() {
    start(async () => {
      const res = await updateVisitAction(ctx.practice, row!.id, { fee });
      if (!res.ok) return setError(res.error);
      onSaved(res.data);
      setAmount(res.data.balance ? String(res.data.balance) : "");
      toast.success("Fee saved.");
    });
  }
  function receive(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const res = await addPaymentAction(ctx.practice, row!.id, Number(amount), mode);
      if (!res.ok) return setError(res.error);
      onSaved(res.data);
      toast.success(`${rupees(Number(amount))} received.`);
      onClose();
    });
  }
  function undo(paymentId: string) {
    start(async () => {
      const res = await removePaymentAction(ctx.practice, row!.id, paymentId);
      if (!res.ok) return setError(res.error);
      onSaved(res.data);
      toast.success("Payment removed.");
    });
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className={frame}>
        <DialogTitle className="font-display text-xl font-semibold text-ink">Fees · Token {row.token}</DialogTitle>
        <DialogDescription className="text-sm text-muted-foreground">
          {row.patient.name}
          {row.type ? ` · ${row.type}` : ""} · {dayLabel(row.day)}
        </DialogDescription>

        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            ["Fee", row.fee, "text-ink"],
            ["Paid", row.paid, "text-leaf-text"],
            ["Balance", row.balance, row.balance ? "text-clay-text" : "text-muted-foreground"],
          ].map(([l, v, c]) => (
            <div key={l as string} className="rounded-xl border border-line bg-paper px-2 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{l}</p>
              <p className={cn("mt-1 font-display text-xl font-semibold", c as string)}>{rupees(v as number)}</p>
            </div>
          ))}
        </div>

        <div className="flex items-end gap-2">
          <label className="block flex-1 space-y-1.5">
            <span className={dash.label}>Fee for this visit (₹)</span>
            <input value={fee} onChange={(e) => setFee(e.target.value.replace(/\D/g, ""))} inputMode="numeric" className={dash.input} />
          </label>
          <button type="button" onClick={saveFee} disabled={pending || fee === String(row.fee || "")} className={dash.ghost}>
            Save fee
          </button>
        </div>

        {row.balance > 0 && (
          <form onSubmit={receive} className="space-y-3 rounded-xl border border-line bg-paper p-3">
            <p className={dash.label}>Receive payment</p>
            <div className="grid grid-cols-2 gap-2">
              <input value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} inputMode="numeric" aria-label="Amount received (₹)" placeholder="Amount ₹" className={dash.input} />
              <select value={mode} onChange={(e) => setMode(e.target.value as PaymentMode)} aria-label="Payment mode" className={dash.input}>
                {PAYMENT_MODES.map((m) => (
                  <option key={m} value={m}>
                    {PAYMENT_MODE_LABEL[m]}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" disabled={pending || !Number(amount)} className={cn(dash.primary, "w-full")}>
              {pending && <Loader2 className="size-4 animate-spin" />} Mark {amount ? rupees(Number(amount)) : ""} received
            </button>
          </form>
        )}

        {row.payments.length > 0 && (
          <div>
            <p className={dash.label}>Payments</p>
            <ul className="mt-2 divide-y divide-line rounded-xl border border-line">
              {row.payments.map((p) => (
                <li key={p.id} className="flex items-center gap-3 px-3 py-2 text-sm">
                  <span className="font-semibold text-ink">{rupees(p.amount)}</span>
                  <span className="text-muted-foreground">
                    {PAYMENT_MODE_LABEL[p.mode]} · {dayLabel(p.day)}
                    {p.by ? ` · ${p.by}` : ""}
                  </span>
                  {owner && (
                    <button type="button" onClick={() => undo(p.id)} disabled={pending} aria-label="Remove this payment" className="ml-auto rounded-lg p-1.5 text-muted-foreground hover:bg-clay/10 hover:text-clay-text">
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
        {error && (
          <p role="alert" className="text-sm font-medium text-clay-text">
            {error}
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** Change what a visit is for, or the doctor. */
export function EditVisitDialog({ ctx, row, onClose, onSaved }: { ctx: QueueContext; row: QueueRow | null; onClose: () => void; onSaved: (r: QueueRow) => void }) {
  const [type, setType] = useState("");
  const [doctorName, setDoctorName] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  useEffect(() => {
    if (!row) return;
    setType(row.type ?? "");
    setDoctorName(row.doctorName ?? "");
    setError("");
  }, [row]);
  if (!row) return null;
  const types = ctx.visitTypes.map((t) => t.name);
  if (row.type && !types.includes(row.type)) types.unshift(row.type);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className={frame}>
        <DialogTitle className="font-display text-xl font-semibold text-ink">Edit visit · Token {row.token}</DialogTitle>
        <DialogDescription className="text-sm text-muted-foreground">{row.patient.name}</DialogDescription>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            start(async () => {
              const res = await updateVisitAction(ctx.practice, row.id, { type, ...(ctx.doctors.length ? { doctorName } : {}) });
              if (!res.ok) return setError(res.error);
              onSaved(res.data);
              toast.success("Visit updated.");
              onClose();
            });
          }}
        >
          <div className="flex flex-wrap gap-2">
            {types.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={type === t}
                onClick={() => setType(t)}
                className={cn("min-h-10 rounded-full border px-3.5 text-sm font-semibold", type === t ? "border-lagoon bg-lagoon text-white dark:text-paper" : "border-line bg-paper text-body")}
              >
                {t}
              </button>
            ))}
          </div>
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
          {error && <p className="text-sm text-clay-text">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className={dash.ghost}>
              Cancel
            </button>
            <button type="submit" disabled={pending} className={dash.primary}>
              {pending && <Loader2 className="size-4 animate-spin" />} Save
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Correct a patient's name, mobile, age, gender or address. */
export function EditPatientDialog({ practice, patient, onClose, onSaved }: { practice: string; patient: PatientRow | null; onClose: () => void; onSaved: (p: PatientRow) => void }) {
  const [draft, setDraft] = useState<PatientDraft>({ name: "", age: "", gender: "", address: "", phone: "" });
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  useEffect(() => {
    if (!patient) return;
    setDraft({ name: patient.name, age: patient.age !== undefined ? String(patient.age) : "", gender: patient.gender ?? "", address: patient.address ?? "", phone: patient.phone ?? "" });
    setError("");
  }, [patient]);
  if (!patient) return null;
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className={frame}>
        <DialogTitle className="font-display text-xl font-semibold text-ink">Patient details</DialogTitle>
        <DialogDescription className="text-sm text-muted-foreground">P-{String(patient.no).padStart(4, "0")}</DialogDescription>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            start(async () => {
              const res = await updatePatientAction(practice, patient.id, patientPayload(draft));
              if (!res.ok) return setError(res.error);
              onSaved(res.data);
              toast.success("Patient details saved.");
              onClose();
            });
          }}
        >
          <PatientFields value={draft} onChange={setDraft} />
          {error && <p className="text-sm text-clay-text">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className={dash.ghost}>
              Cancel
            </button>
            <button type="submit" disabled={pending || draft.name.trim().length < 2} className={dash.primary}>
              {pending && <Loader2 className="size-4 animate-spin" />} Save
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** A patient's visits, newest first. */
export function HistoryDialog({ ctx, patientId, onClose }: { ctx: QueueContext; patientId: string | null; onClose: () => void }) {
  const [data, setData] = useState<{ patient: PatientRow; visits: QueueRow[] } | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!patientId) return;
    setData(null);
    setError("");
    patientHistoryAction(ctx.practice, patientId).then((res) => (res.ok ? setData(res.data) : setError(res.error)));
  }, [patientId, ctx.practice]);
  if (!patientId) return null;
  const p = data?.patient;
  const fees = ctx.permissions.canFees;
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className={cn(frame, "sm:max-w-2xl")}>
        <DialogTitle className="font-display text-xl font-semibold text-ink">{p?.name ?? "Patient"}</DialogTitle>
        <DialogDescription className="text-sm text-muted-foreground">
          {p
            ? [
                `P-${String(p.no).padStart(4, "0")}`,
                p.age !== undefined ? `${p.age} yrs` : "",
                p.gender ? GENDER_LABEL[p.gender] : "",
                p.phone ?? "",
                p.address ?? "",
              ]
                .filter(Boolean)
                .join(" · ")
            : "Loading…"}
        </DialogDescription>
        {error && <p className="text-sm text-clay-text">{error}</p>}
        {!data && !error && <Loader2 className="mx-auto my-6 size-6 animate-spin text-muted-foreground" />}
        {data && (
          <>
            {fees && (
              <p className="text-sm text-body">
                {data.visits.filter((v) => v.status !== "cancelled").length} visits · fees {rupees(data.visits.reduce((n, v) => n + (v.status === "cancelled" ? 0 : v.fee), 0))} · balance{" "}
                <strong className={data.visits.some((v) => v.balance > 0) ? "text-clay-text" : ""}>{rupees(data.visits.reduce((n, v) => n + (v.status === "cancelled" ? 0 : v.balance), 0))}</strong>
              </p>
            )}
            <ul className="divide-y divide-line rounded-xl border border-line">
              {data.visits.length === 0 && <li className="p-4 text-sm text-muted-foreground">No visits yet.</li>}
              {data.visits.map((v) => (
                <li key={v.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2.5 text-sm">
                  <span className="w-32 font-semibold text-ink">{dayLabel(v.day)}</span>
                  <span className="text-body">{v.type ?? "Visit"}</span>
                  {v.doctorName && <span className="text-muted-foreground">{v.doctorName}</span>}
                  <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", v.status === "checked" ? "bg-leaf/15 text-leaf-text" : v.status === "cancelled" ? "bg-muted text-muted-foreground" : "bg-marigold/20 text-ink")}>
                    {STATUS_LABEL[v.status]}
                  </span>
                  {fees && (
                    <span className="ml-auto tabular-nums text-muted-foreground">
                      {rupees(v.fee)}
                      {v.balance > 0 && <span className="text-clay-text"> · due {rupees(v.balance)}</span>}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
