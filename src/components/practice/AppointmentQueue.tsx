"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import {
  Ban,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Globe,
  History,
  IndianRupee,
  Lock,
  MoreVertical,
  PencilLine,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  UserPen,
  UserPlus,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { usePracticeApi } from "@/components/practice/practice-api";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { dash } from "@/components/dashboard/prefs";
import { AddVisitDialog } from "@/components/practice/AddVisitDialog";
import { EditPatientDialog, EditVisitDialog, HistoryDialog, PaymentDialog } from "@/components/practice/VisitDialogs";
import { CHECKED_CHANGE_DAYS, GENDER_SHORT, addDays, checkedChangeOpen, dayLabel, rupees } from "@/lib/appointments/constants";
import { pollDelay } from "@/lib/appointments/polling";
import type { PatientRow, QueueContext, QueueRow } from "@/lib/appointments/types";
import { cn } from "@/lib/cn";

type Filter = "all" | "waiting" | "checked" | "online" | "cancelled";
const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "waiting", label: "Waiting" },
  { key: "checked", label: "Checked" },
  { key: "online", label: "Online" },
  { key: "cancelled", label: "Cancelled" },
];

/**
 * The day's queue for the doctor (owner) and receptionists: token, patient,
 * what the visit is for, doctor (clinics/hospitals), fees (when allowed) and
 * the doctor's checked / not checked mark. Website requests for the day
 * arrive here by themselves (marked Online). Refreshes every 20 seconds while
 * patients are moving, so the doctor's screen shows patients the desk adds,
 * and less often when nothing changes (lib/appointments/polling.ts).
 */
export function AppointmentQueue({ ctx, day: initialDay, today, initial }: { ctx: QueueContext; day: string; today: string; initial: QueueRow[] }) {
  const api = usePracticeApi();
  const [day, setDay] = useState(initialDay);
  const [rows, setRows] = useState(initial);
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const [paying, setPaying] = useState<QueueRow | null>(null);
  const [editing, setEditing] = useState<QueueRow | null>(null);
  const [editingPatient, setEditingPatient] = useState<PatientRow | null>(null);
  const [history, setHistory] = useState<string | null>(null);
  const [loading, startLoading] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  const { canCheck, canFees } = ctx.permissions;
  const site = ctx.doctors.length > 0;

  /** Quiet checks in a row that brought nothing new: the screen then checks less often. */
  const unchanged = useRef(0);
  const lastSeen = useRef(JSON.stringify(initial));

  const load = useCallback(
    (d: string, quiet = false) => {
      startLoading(async () => {
        const res = await api.queueAction(ctx.practice, d);
        if (res.ok) {
          const next = JSON.stringify(res.data);
          unchanged.current = quiet && next === lastSeen.current ? unchanged.current + 1 : 0;
          lastSeen.current = next;
          setRows(res.data);
        } else {
          unchanged.current += 1; // logged out or offline: ask less often
          if (!quiet) toast.error(res.error);
        }
      });
    },
    [ctx.practice, api],
  );

  function goTo(d: string) {
    setDay(d);
    setRows([]);
    load(d);
    const url = new URL(window.location.href);
    if (d === today) url.searchParams.delete("day");
    else url.searchParams.set("day", d);
    window.history.replaceState(window.history.state, "", url);
  }

  // Keep the list fresh while the tab is open.
  useEffect(() => {
    let t: number | undefined;
    const schedule = () => {
      window.clearTimeout(t);
      // A hidden tab never asks; coming back to it does.
      if (document.visibilityState === "visible") t = window.setTimeout(check, pollDelay(unchanged.current, day === today));
    };
    const check = () => {
      load(day, true);
      schedule();
    };
    const wake = () => {
      unchanged.current = 0;
      if (document.visibilityState === "visible") check();
      else window.clearTimeout(t);
    };
    // Someone is using a screen that had slowed down: catch up at once.
    const onTap = () => {
      if (unchanged.current > 0 && pollDelay(unchanged.current, day === today) > pollDelay(0, day === today)) wake();
    };
    schedule();
    document.addEventListener("visibilitychange", wake);
    document.addEventListener("pointerdown", onTap);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("visibilitychange", wake);
      document.removeEventListener("pointerdown", onTap);
    };
  }, [day, today, load]);

  const replace = (r: QueueRow) => setRows((list) => list.map((x) => (x.id === r.id ? r : x)));
  const patientSaved = (p: PatientRow) => setRows((list) => list.map((x) => (x.patient.id === p.id ? { ...x, patient: p } : x)));

  async function act(id: string, fn: () => Promise<{ ok: true; data: QueueRow } | { ok: false; error: string }>, msg?: string) {
    setBusy(id);
    const res = await fn();
    setBusy(null);
    if (!res.ok) return void toast.error(res.error);
    replace(res.data);
    if (msg) toast.success(msg);
  }

  async function remove(r: QueueRow) {
    if (!window.confirm(`Remove token ${r.token} (${r.patient.name}) from the queue?`)) return;
    setBusy(r.id);
    const res = await api.removeVisitAction(ctx.practice, r.id);
    setBusy(null);
    if (!res.ok) return void toast.error(res.error);
    setRows((list) => list.filter((x) => x.id !== r.id));
    toast.success("Removed from the queue.");
  }

  const live = rows.filter((r) => r.status !== "cancelled");
  const stats = {
    total: live.length,
    waiting: live.filter((r) => r.status === "waiting").length,
    checked: live.filter((r) => r.status === "checked").length,
    online: live.filter((r) => r.source === "online").length,
    fees: live.reduce((n, r) => n + r.fee, 0),
    paid: live.reduce((n, r) => n + r.paid, 0),
    balance: live.reduce((n, r) => n + r.balance, 0),
  };

  const shown = useMemo(() => {
    const text = q.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter === "waiting" && r.status !== "waiting") return false;
      if (filter === "checked" && r.status !== "checked") return false;
      if (filter === "online" && r.source !== "online") return false;
      if (filter === "cancelled" && r.status !== "cancelled") return false;
      if (filter === "all" && r.status === "cancelled") return false;
      if (!text) return true;
      return r.patient.name.toLowerCase().includes(text) || (r.patient.phone ?? "").includes(text) || String(r.token) === text;
    });
  }, [rows, filter, q]);

  const isToday = day === today;
  const nextWaiting = rows.find((r) => r.status === "waiting");

  return (
    <div className="space-y-5">
      {/* Title + date */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-lagoon">{isToday ? "Today" : day < today ? "Past day" : "Upcoming"}</p>
          <h1 className={dash.h1}>{dayLabel(day)}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-[10px] border border-line bg-surface">
            <button type="button" onClick={() => goTo(addDays(day, -1))} aria-label="Previous day" className="inline-flex size-11 items-center justify-center text-ink hover:text-lagoon">
              <ChevronLeft className="size-5" />
            </button>
            <label className="relative inline-flex h-11 items-center gap-2 border-x border-line px-3 text-sm font-semibold text-ink">
              <CalendarDays className="size-4 text-lagoon" />
              <span className="sr-only">Pick a date</span>
              <input type="date" value={day} onChange={(e) => e.target.value && goTo(e.target.value)} className="bg-transparent text-sm outline-none [color-scheme:light] dark:[color-scheme:dark]" />
            </label>
            <button type="button" onClick={() => goTo(addDays(day, 1))} aria-label="Next day" className="inline-flex size-11 items-center justify-center text-ink hover:text-lagoon">
              <ChevronRight className="size-5" />
            </button>
          </div>
          {!isToday && (
            <button type="button" onClick={() => goTo(today)} className={dash.ghost}>
              Today
            </button>
          )}
          <button type="button" onClick={() => load(day)} aria-label="Refresh" className={cn(dash.ghost, "px-3")}>
            <RefreshCw className={cn("size-4", loading && "animate-spin")} />
          </button>
          <button type="button" onClick={() => setAdding(true)} disabled={day < today} className={dash.primary}>
            <UserPlus className="size-4" /> Add patient
          </button>
        </div>
      </div>

      {/* Figures */}
      {/* Phones: four counts in one row, the three amounts in the next. */}
      <div className={cn("grid grid-cols-12 gap-2 sm:gap-3 md:grid-cols-4", canFees && "xl:grid-cols-7")}>
        <Stat label="Patients" value={stats.total} tone="ink" className={COUNT_TILE} />
        <Stat label="Waiting" value={stats.waiting} tone="amber" className={COUNT_TILE} />
        <Stat label="Checked" value={stats.checked} tone="green" className={COUNT_TILE} />
        <Stat label="Online" value={stats.online} tone="teal" className={COUNT_TILE} />
        {canFees && (
          <>
            <Stat label="Fees" value={rupees(stats.fees)} tone="ink" className={MONEY_TILE} />
            <Stat label="Paid" value={rupees(stats.paid)} tone="green" className={MONEY_TILE} />
            <Stat label="Balance" value={rupees(stats.balance)} tone={stats.balance ? "red" : "ink"} className={MONEY_TILE} />
          </>
        )}
      </div>

      {/* Now serving */}
      {isToday && nextWaiting && (
        <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-ink-900 to-lagoon-700 p-4 text-white dark:from-[#0c2b2b] dark:to-[#0f4a49] sm:p-5">
          <span className="flex size-14 flex-col items-center justify-center rounded-xl bg-white/12 ring-1 ring-white/20">
            <span className="text-[10px] font-bold uppercase tracking-wider opacity-75">Token</span>
            <span className="font-display text-2xl font-semibold leading-none">{nextWaiting.token}</span>
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/70">Next in queue</p>
            <p className="truncate text-lg font-semibold">
              {nextWaiting.patient.name}
              <span className="font-normal text-white/75">
                {" "}
                · {[nextWaiting.patient.age !== undefined ? `${nextWaiting.patient.age}${nextWaiting.patient.gender ? GENDER_SHORT[nextWaiting.patient.gender] : ""}` : "", nextWaiting.type].filter(Boolean).join(" · ")}
              </span>
            </p>
          </div>
          {canCheck && (
            <button
              type="button"
              onClick={() => act(nextWaiting.id, () => api.setCheckedAction(ctx.practice, nextWaiting.id, true), `Token ${nextWaiting.token} checked.`)}
              disabled={busy === nextWaiting.id}
              aria-label={`Mark token ${nextWaiting.token} checked`}
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[10px] bg-white px-3 text-sm font-semibold text-ink-900 hover:bg-white/90 sm:px-4"
            >
              <Check className="size-4" />
              <span className="hidden sm:inline">Mark checked</span>
              <span className="sm:hidden">Done</span>
            </button>
          )}
        </div>
      )}

      {/* Filters + search */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-1 overflow-x-auto rounded-[12px] border border-line bg-surface p-1">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              aria-pressed={filter === f.key}
              className={cn("min-h-9 whitespace-nowrap rounded-[9px] px-3 text-sm font-semibold transition", filter === f.key ? "bg-ink text-paper" : "text-body/75 hover:text-ink")}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="relative min-w-[200px] flex-1">
          <Search aria-hidden className="pointer-events-none absolute left-3 top-3 size-5 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find in this list: name, mobile or token" aria-label="Find in this list" className={cn(dash.input, "pl-10")} />
        </div>
      </div>

      {/* List */}
      {shown.length === 0 ? (
        <div className={cn(dash.card, "flex flex-col items-center gap-3 px-6 py-14 text-center")}>
          <span className="flex size-14 items-center justify-center rounded-2xl bg-lagoon/10 text-lagoon">
            <Users className="size-7" />
          </span>
          <p className="font-semibold text-ink">{loading ? "Loading…" : rows.length ? "Nobody matches." : isToday ? "No patients in the queue yet." : "No patients on this day."}</p>
          {!loading && rows.length === 0 && day >= today && (
            <button type="button" onClick={() => setAdding(true)} className={dash.primary}>
              <UserPlus className="size-4" /> Add the first patient
            </button>
          )}
        </div>
      ) : (
        <ul className="space-y-2.5">
          {shown.map((r) => {
            const p = r.patient;
            const checked = r.status === "checked";
            const cancelled = r.status === "cancelled";
            // A checked visit: only the doctor may un-check, cancel or remove it, and only for CHECKED_CHANGE_DAYS days.
            const locked = checked && (!canCheck || !checkedChangeOpen(r.day, today));
            return (
              <li
                key={r.id}
                className={cn(
                  dash.card,
                  "flex flex-wrap items-center gap-x-4 gap-y-3 p-3 transition sm:p-4",
                  checked && "border-leaf/30 bg-leaf/[.04]",
                  cancelled && "opacity-60",
                  busy === r.id && "animate-pulse",
                )}
              >
                <span
                  className={cn(
                    "flex size-12 shrink-0 flex-col items-center justify-center rounded-xl font-display text-xl font-semibold",
                    checked ? "bg-leaf/15 text-leaf-text" : cancelled ? "bg-muted text-muted-foreground line-through" : "bg-marigold/15 text-marigold-700 dark:text-marigold",
                  )}
                  aria-label={`Token ${r.token}`}
                >
                  {r.token}
                </span>

                <div className="min-w-0 flex-1 basis-56">
                  <button type="button" onClick={() => setHistory(p.id)} className="max-w-full truncate text-left font-semibold text-ink hover:text-lagoon hover:underline">
                    {p.name}
                  </button>
                  <p className="truncate text-sm text-muted-foreground">
                    {[
                      p.age !== undefined ? `${p.age} yrs` : "",
                      p.gender ? GENDER_SHORT[p.gender] : "",
                      p.phone ?? "",
                      p.address ?? "",
                      `P-${String(p.no).padStart(4, "0")}`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>

                {/* Phones: visit chips and the checked button share one row that never wraps (long chips shorten instead). sm+: they join the card's own row. */}
                <div className="flex w-full min-w-0 items-center gap-1.5 sm:contents">
                  <div className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden whitespace-nowrap max-sm:[&>span]:px-1.5 max-sm:[&>span]:text-[11px] sm:order-3 sm:flex-initial sm:flex-wrap sm:gap-1.5 sm:overflow-visible">
                    {r.type && (
                      <span className={cn(dash.chip, "min-w-0 bg-lagoon/10 text-lagoon")} title={r.type}>
                        <span className="truncate">{r.type}</span>
                      </span>
                    )}
                    {site && r.doctorName && (
                      <span className={cn(dash.chip, "min-w-0 bg-muted text-body")} title={r.doctorName}>
                        <span className="truncate">{r.doctorName}</span>
                      </span>
                    )}
                    {r.source === "online" && (
                      <span className={cn(dash.chip, "min-w-0 bg-marigold/15 text-ink")} title="Booked from the website">
                        <Globe className="size-3 shrink-0" />
                        <span className="truncate">Online{r.preferredTime ? ` · ${r.preferredTime}` : ""}</span>
                      </span>
                    )}
                    {p.visits > 1 && <span className={cn(dash.chip, "shrink-0 bg-muted text-muted-foreground")}>Visit {p.visits}</span>}
                  </div>


                  <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:order-5 sm:gap-1.5">
                    {cancelled ? (
                      <span className={cn(dash.chip, "bg-muted text-muted-foreground")}>Cancelled</span>
                    ) : canCheck ? (
                      <button
                        type="button"
                        role="switch"
                        aria-checked={checked}
                        disabled={busy === r.id || locked}
                        title={locked ? `Locked: checked visits can't be changed more than ${CHECKED_CHANGE_DAYS} days after the visit` : undefined}
                        onClick={() => act(r.id, () => api.setCheckedAction(ctx.practice, r.id, !checked), checked ? `Token ${r.token} marked not checked.` : `Token ${r.token} checked.`)}
                        className={cn(
                          "inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-[10px] px-2.5 text-sm font-semibold transition sm:gap-2 sm:px-3.5",
                          checked ? cn("bg-leaf text-white", locked ? "cursor-not-allowed" : "hover:bg-leaf/90") : "border border-line bg-surface text-ink hover:border-leaf/60 hover:text-leaf-text",
                        )}
                      >
                        <span className={cn("flex size-4 items-center justify-center rounded-md border sm:size-5", checked ? "border-white/60 bg-white/20" : "border-line")}>{checked && <Check className="size-3.5" strokeWidth={3} />}</span>
                        {checked ? "Checked" : "Not checked"}
                        {locked && <Lock className="size-3.5 opacity-80" aria-label="locked" />}
                      </button>
                    ) : (
                      <span className={cn(dash.chip, "whitespace-nowrap px-3 py-1.5 text-sm", checked ? "bg-leaf/15 text-leaf-text" : "bg-marigold/15 text-ink")}>{checked ? "Checked" : "Waiting"}</span>
                    )}

                    <DropdownMenu>
                      <DropdownMenuTrigger aria-label={`More for token ${r.token}`} className="inline-flex h-11 w-9 items-center justify-center rounded-[10px] text-muted-foreground sm:w-11 hover:bg-muted hover:text-ink">
                        <MoreVertical className="size-5" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuItem onSelect={() => setHistory(p.id)}>
                          <History className="size-4" /> Patient history
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => setEditingPatient(p)}>
                          <UserPen className="size-4" /> Edit patient details
                        </DropdownMenuItem>
                        {!cancelled && (
                          <DropdownMenuItem onSelect={() => setEditing(r)}>
                            <PencilLine className="size-4" /> Change visit type{site ? " / doctor" : ""}
                          </DropdownMenuItem>
                        )}
                        {canFees && !cancelled && (
                          <DropdownMenuItem onSelect={() => setPaying(r)}>
                            <IndianRupee className="size-4" /> Fees and payment
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        {cancelled ? (
                          <DropdownMenuItem onSelect={() => act(r.id, () => api.setCancelledAction(ctx.practice, r.id, false), "Back in the queue.")}>
                            <RotateCcw className="size-4" /> Put back in queue
                          </DropdownMenuItem>
                        ) : locked ? (
                          <p className="flex items-start gap-2 px-2 py-1.5 text-xs leading-snug text-muted-foreground">
                            <Lock className="mt-0.5 size-3.5 shrink-0" />
                            {canCheck ? `Checked visits can't be cancelled or removed after ${CHECKED_CHANGE_DAYS} days.` : "Checked patient: only the doctor can cancel or remove this visit."}
                          </p>
                        ) : (
                          <DropdownMenuItem onSelect={() => act(r.id, () => api.setCancelledAction(ctx.practice, r.id, true), "Marked cancelled.")}>
                            <Ban className="size-4" /> Cancel (didn&apos;t come)
                          </DropdownMenuItem>
                        )}
                        {!locked && (
                          <DropdownMenuItem variant="destructive" onSelect={() => remove(r)}>
                            <Trash2 className="size-4" /> Remove (added by mistake)
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>

                {canFees && (
                  <button type="button" onClick={() => setPaying(r)} disabled={cancelled} className="flex min-h-11 items-center gap-2 sm:order-4 rounded-[10px] border border-line px-3 text-sm tabular-nums hover:border-lagoon/50">
                    <IndianRupee className="size-4 text-muted-foreground" />
                    {r.fee ? (
                      r.balance ? (
                        <span>
                          <span className="font-semibold text-ink">{rupees(r.fee)}</span> <span className="text-clay-text">· due {rupees(r.balance)}</span>
                        </span>
                      ) : (
                        <span className="font-semibold text-leaf-text">{rupees(r.fee)} paid</span>
                      )
                    ) : (
                      <span className="text-muted-foreground">Add fee</span>
                    )}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <AddVisitDialog ctx={ctx} day={day} today={today} open={adding} onOpenChange={setAdding} onAdded={(r) => (r.day === day ? setRows((list) => [...list, r].sort((a, b) => a.token - b.token)) : undefined)} />
      <PaymentDialog ctx={ctx} row={paying} onClose={() => setPaying(null)} onSaved={(r) => (replace(r), setPaying((cur) => (cur ? r : cur)))} />
      <EditVisitDialog ctx={ctx} row={editing} onClose={() => setEditing(null)} onSaved={replace} />
      <EditPatientDialog practice={ctx.practice} patient={editingPatient} onClose={() => setEditingPatient(null)} onSaved={patientSaved} />
      <HistoryDialog ctx={ctx} patientId={history} onClose={() => setHistory(null)} />
    </div>
  );
}

const TONES = {
  ink: "text-ink",
  amber: "text-marigold-700 dark:text-marigold",
  green: "text-leaf-text",
  teal: "text-lagoon",
  red: "text-clay-text",
} as const;

const COUNT_TILE = "col-span-3 md:col-span-1";
const MONEY_TILE = "col-span-4 md:col-span-1";

export function Stat({ label, value, tone = "ink", hint, className }: { label: string; value: string | number; tone?: keyof typeof TONES; hint?: string; className?: string }) {
  return (
    <div className={cn(dash.card, "min-w-0 px-2.5 py-2 sm:px-4 sm:py-3", className)}>
      <p className="truncate text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground sm:text-xs sm:tracking-[0.1em]">{label}</p>
      <p className={cn("mt-0.5 truncate font-display text-lg font-semibold tabular-nums sm:mt-1 sm:text-2xl", TONES[tone])}>{value}</p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
