"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarPlus, History, Loader2, Search, UserPen } from "lucide-react";
import { usePracticeApi } from "@/components/practice/practice-api";
import { dash } from "@/components/dashboard/prefs";
import { AddVisitDialog } from "@/components/practice/AddVisitDialog";
import { EditPatientDialog, HistoryDialog } from "@/components/practice/VisitDialogs";
import { GENDER_LABEL, dayLabel } from "@/lib/appointments/constants";
import type { PatientRow, QueueContext } from "@/lib/appointments/types";
import { cn } from "@/lib/cn";

/** Search old patients (name, mobile, P-number), open their history, fix details, add to the queue. */
export function PatientsBrowser({ ctx, today, initialQuery, initial }: { ctx: QueueContext; today: string; initialQuery: string; initial: PatientRow[] }) {
  const api = usePracticeApi();
  const [q, setQ] = useState(initialQuery);
  const [rows, setRows] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<string | null>(null);
  const [editing, setEditing] = useState<PatientRow | null>(null);
  const [adding, setAdding] = useState<PatientRow | null>(null);
  const seq = useRef(0);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const n = ++seq.current;
    setLoading(true);
    const t = setTimeout(async () => {
      const res = await api.searchPatientsAction(ctx.practice, q);
      if (n !== seq.current) return;
      setLoading(false);
      if (res.ok) setRows(res.data);
      const url = new URL(window.location.href);
      if (q.trim()) url.searchParams.set("q", q.trim());
      else url.searchParams.delete("q");
      window.history.replaceState(window.history.state, "", url);
    }, 250);
    return () => clearTimeout(t);
  }, [q, ctx.practice, api]);

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search aria-hidden className="pointer-events-none absolute left-3.5 top-3.5 size-5 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          autoFocus
          placeholder="Name, mobile number or P-number"
          aria-label="Search patients"
          className={cn(dash.input, "h-12 pl-11 text-base")}
        />
        {loading && <Loader2 aria-hidden className="absolute right-3.5 top-3.5 size-5 animate-spin text-muted-foreground" />}
      </div>
      <p className="text-sm text-muted-foreground">{q.trim() ? `${rows.length} found${rows.length >= 30 ? " (first 30)" : ""}` : "Recent patients"}</p>

      {rows.length === 0 ? (
        <div className={cn(dash.card, "px-6 py-12 text-center text-muted-foreground")}>{q.trim() ? "No patient matches. Check the spelling or try the mobile number." : "No patients yet. They appear here once added to the queue."}</div>
      ) : (
        <ul className={cn(dash.card, "divide-y divide-line overflow-hidden")}>
          {rows.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-lagoon/10 font-display text-lg font-semibold text-lagoon">{p.name[0]?.toUpperCase()}</span>
              <div className="min-w-0 flex-1 basis-56">
                <button type="button" onClick={() => setHistory(p.id)} className="max-w-full truncate text-left font-semibold text-ink hover:text-lagoon hover:underline">
                  {p.name}
                </button>
                <p className="truncate text-sm text-muted-foreground">
                  {[`P-${String(p.no).padStart(4, "0")}`, p.age !== undefined ? `${p.age} yrs` : "", p.gender ? GENDER_LABEL[p.gender] : "", p.phone ?? "", p.address ?? ""].filter(Boolean).join(" · ")}
                </p>
              </div>
              <p className="text-sm text-muted-foreground">
                {p.visits} visit{p.visits === 1 ? "" : "s"}
                {p.lastVisitDay ? ` · last ${dayLabel(p.lastVisitDay)}` : ""}
              </p>
              <div className="ml-auto flex gap-1.5">
                <button type="button" onClick={() => setHistory(p.id)} className={cn(dash.ghost, "px-3")} aria-label={`History of ${p.name}`} title="Visit history">
                  <History className="size-4" />
                </button>
                <button type="button" onClick={() => setEditing(p)} className={cn(dash.ghost, "px-3")} aria-label={`Edit ${p.name}`} title="Edit details">
                  <UserPen className="size-4" />
                </button>
                <button type="button" onClick={() => setAdding(p)} className={dash.primary}>
                  <CalendarPlus className="size-4" /> Add to queue
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AddVisitDialog
        ctx={ctx}
        day={today}
        today={today}
        open={Boolean(adding)}
        onOpenChange={(o) => !o && setAdding(null)}
        {...(adding ? { preset: adding } : {})}
        onAdded={(r) => setRows((list) => list.map((x) => (x.id === r.patient.id ? r.patient : x)))}
      />
      <EditPatientDialog practice={ctx.practice} patient={editing} onClose={() => setEditing(null)} onSaved={(p) => setRows((list) => list.map((x) => (x.id === p.id ? p : x)))} />
      <HistoryDialog ctx={ctx} patientId={history} onClose={() => setHistory(null)} />
    </div>
  );
}
