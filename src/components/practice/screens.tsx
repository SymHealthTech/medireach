import Link from "next/link";
import type { ReactNode } from "react";
import { AlertTriangle, Download, FileSpreadsheet } from "lucide-react";
import { PAYMENT_MODE_LABEL, RETENTION_WARN_MONTHS, RETENTION_YEARS, addMonths, dayLabel, monthLabel, rupees, shortMonthLabel, type VisitType } from "@/lib/appointments/constants";
import type { DueRow, TransactionsData } from "@/lib/appointments/types";
import type { DeskUserRow } from "@/app/practice-actions";
import { cn } from "@/lib/cn";
import { dash } from "@/components/dashboard/prefs";
import { InstallAppButton } from "@/components/dashboard/InstallAppButton";
import { Stat } from "@/components/practice/AppointmentQueue";
import { IncomeBars } from "@/components/practice/IncomeBars";
import { DeskFeesToggle, DeskUsersManager, VisitTypesEditor } from "@/components/practice/SettingsForms";

/**
 * The appointment-system screens as plain components: data in, markup out.
 * The real dashboards (components/practice/pages.tsx) load the data from the
 * database; the demo dashboards (DemoPractice.tsx) from fictional data in
 * the browser. No server-only imports here, so both can render them.
 */

const PERIODS = [
  { key: "day", label: "Day" },
  { key: "month", label: "Month" },
  { key: "year", label: "Year" },
  { key: "all", label: "All time" },
] as const;

/** Unpaid visits listed before "Show more" (newest first). */
const DUES_SHOWN = 8;

function addDaysStr(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** An Excel link, or (demo) a button that does nothing but explain. */
function ExcelLink({ href, label, className, children }: { href: string | null; label?: string; className: string; children: ReactNode }) {
  if (href) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }
  return (
    <span className={cn(className, "cursor-not-allowed opacity-60")} title={label ?? "Excel downloads are not available in the demo"}>
      {children}
    </span>
  );
}

function DueTr({ d, base }: { d: DueRow; base: string }) {
  return (
    <tr className="border-b border-line/60">
      <td className="py-2 pr-3">
        <Link href={`${base}/appointments?day=${d.day}`} className="font-medium text-ink hover:text-lagoon hover:underline">
          {dayLabel(d.day)}
        </Link>
        <span className="text-muted-foreground"> · #{d.token}</span>
      </td>
      <td className="py-2 pr-3">
        {d.patient.name}
        {d.patient.phone && <span className="block text-xs text-muted-foreground">{d.patient.phone}</span>}
      </td>
      <td className="py-2 pr-3 text-muted-foreground">{d.type ?? ""}</td>
      <td className="py-2 pr-3 text-right tabular-nums">{rupees(d.fee)}</td>
      <td className="py-2 text-right font-semibold tabular-nums text-clay-text">{rupees(d.balance)}</td>
    </tr>
  );
}

/** Excel query for a period ("from=…&to=…", empty for all time) and its title. */
export function periodTitle(period: TransactionsData["period"], value: string): { title: string; range: string } {
  const title = period === "day" ? dayLabel(value) : period === "month" ? monthLabel(value) : period === "year" ? `Year ${value}` : "All time";
  const range = period === "day" ? `from=${value}&to=${value}` : period === "month" ? `from=${value}-01&to=${value}-31` : period === "year" ? `from=${value}-01-01&to=${value}-12-31` : "";
  return { title, range };
}

export function TransactionsScreen({
  data,
  dues,
  base,
  exportHref,
}: {
  data: TransactionsData;
  dues: { rows: DueRow[]; total: number; count: number };
  base: string;
  /** Excel download for this period; null in the demo. */
  exportHref: string | null;
}) {
  const { period, value } = data;
  const href = (p: string, v?: string) => `${base}/transactions?period=${p}${v ? `&value=${v}` : ""}`;
  const prev = period === "day" ? addDaysStr(value, -1) : period === "month" ? addMonths(value, -1) : period === "year" ? String(Number(value) - 1) : null;
  const next = period === "day" ? addDaysStr(value, 1) : period === "month" ? addMonths(value, 1) : period === "year" ? String(Number(value) + 1) : null;
  const { title } = periodTitle(period, value);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-lagoon">Transactions</p>
          <h1 className={dash.h1}>{title}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <nav aria-label="Period" className="flex gap-1 rounded-[12px] border border-line bg-surface p-1">
            {PERIODS.map((p) => (
              <Link
                key={p.key}
                href={href(p.key)}
                aria-current={period === p.key ? "page" : undefined}
                className={cn("inline-flex min-h-9 items-center rounded-[9px] px-3 text-sm font-semibold", period === p.key ? "bg-ink text-paper" : "text-body/75 hover:text-ink")}
              >
                {p.label}
              </Link>
            ))}
          </nav>
          {prev && (
            <Link href={href(period, prev)} className={cn(dash.ghost, "px-3")} aria-label="Previous">
              ‹
            </Link>
          )}
          {next && (
            <Link href={href(period, next)} className={cn(dash.ghost, "px-3")} aria-label="Next">
              ›
            </Link>
          )}
          <ExcelLink href={exportHref} className={dash.ghost}>
            <FileSpreadsheet className="size-4 text-leaf-text" /> Excel
          </ExcelLink>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="col-span-2 rounded-2xl bg-gradient-to-br from-ink-900 to-lagoon-700 p-5 text-white dark:from-[#0c2b2b] dark:to-[#0f4a49] lg:col-span-1">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-white/75">Total income</p>
          <p className="mt-1 font-display text-3xl font-semibold tabular-nums">{rupees(data.totals.collected)}</p>
          <p className="mt-1 text-xs text-white/70">Money received {period === "all" ? "so far" : "in this period"}</p>
        </div>
        <Stat label="Patients" value={data.totals.patients} hint={`${data.totals.visits} visit${data.totals.visits === 1 ? "" : "s"}`} />
        <Stat label="Fees" value={rupees(data.totals.fees)} hint="Charged on these visits" />
        <Stat label="Paid" value={rupees(data.totals.fees - data.totals.balance)} tone="green" hint="Of these fees" />
        <Stat label="Balance" value={rupees(data.totals.balance)} tone={data.totals.balance ? "red" : "ink"} hint="Still to collect" />
      </div>

      {data.series.length > 0 && (
        <section className={dash.cardPad}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className={dash.h2}>Income by {period === "month" ? "day" : period === "year" ? "month" : "year"}</h2>
            <p className="text-sm text-muted-foreground">Hover or tap a bar for the figures</p>
          </div>
          <IncomeBars
            bars={data.series.map((s) => ({
              key: s.key,
              label: period === "month" ? String(Number(s.key.slice(8))) : period === "year" ? shortMonthLabel(s.key) : s.key,
              title: period === "month" ? dayLabel(s.key) : period === "year" ? monthLabel(s.key) : s.key,
              value: s.collected,
              patients: s.patients,
              fees: s.fees,
              balance: s.balance,
              href: period === "month" ? href("day", s.key) : period === "year" ? href("month", s.key) : href("year", s.key),
            }))}
          />
          <details className="mt-4">
            <summary className="cursor-pointer text-sm font-semibold text-lagoon">Show as a table</summary>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="py-2 pr-3 font-semibold">{period === "month" ? "Day" : period === "year" ? "Month" : "Year"}</th>
                    <th className="py-2 pr-3 text-right font-semibold">Patients</th>
                    <th className="py-2 pr-3 text-right font-semibold">Fees</th>
                    <th className="py-2 pr-3 text-right font-semibold">Balance</th>
                    <th className="py-2 text-right font-semibold">Income</th>
                  </tr>
                </thead>
                <tbody>
                  {data.series
                    .filter((s) => s.visits || s.collected)
                    .map((s) => (
                      <tr key={s.key} className="border-b border-line/60 tabular-nums">
                        <td className="py-2 pr-3 font-medium text-ink">{period === "month" ? dayLabel(s.key) : period === "year" ? monthLabel(s.key) : s.key}</td>
                        <td className="py-2 pr-3 text-right">{s.patients}</td>
                        <td className="py-2 pr-3 text-right">{rupees(s.fees)}</td>
                        <td className={cn("py-2 pr-3 text-right", s.balance && "text-clay-text")}>{rupees(s.balance)}</td>
                        <td className="py-2 text-right font-semibold text-ink">{rupees(s.collected)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </details>
        </section>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <section className={dash.cardPad}>
          <h2 className={dash.h2}>Income by payment mode</h2>
          {data.byMode.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No payments in this period.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {data.byMode.map((m) => (
                <li key={m.mode}>
                  <div className="flex justify-between text-sm">
                    <span className="font-semibold text-ink">{PAYMENT_MODE_LABEL[m.mode]}</span>
                    <span className="tabular-nums text-body">{rupees(m.amount)}</span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-muted">
                    <div className="h-2 rounded-full bg-lagoon" style={{ width: `${Math.max(2, (m.amount / Math.max(1, data.totals.collected)) * 100)}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className={dash.cardPad}>
          <h2 className={dash.h2}>Visits by type</h2>
          {data.byType.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No visits in this period.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {data.byType.map((t) => (
                <li key={t.type} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span className="font-semibold text-ink">{t.type}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {t.visits} visit{t.visits === 1 ? "" : "s"} · {rupees(t.fees)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className={dash.cardPad}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className={dash.h2}>Unpaid balances</h2>
          <p className="text-sm font-semibold text-clay-text">
            {dues.count} visit{dues.count === 1 ? "" : "s"} · {rupees(dues.total)} due in total
          </p>
        </div>
        {dues.rows.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Nothing is due. Every fee is paid.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[560px] table-fixed text-sm">
              <colgroup><col className="w-[30%]" /><col className="w-[25%]" /><col className="w-[21%]" /><col className="w-[12%]" /><col className="w-[12%]" /></colgroup>
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="py-2 pr-3 font-semibold">Visit</th>
                  <th className="py-2 pr-3 font-semibold">Patient</th>
                  <th className="py-2 pr-3 font-semibold">For</th>
                  <th className="py-2 pr-3 text-right font-semibold">Fee</th>
                  <th className="py-2 text-right font-semibold">Due</th>
                </tr>
              </thead>
              <tbody>
                {dues.rows.slice(0, DUES_SHOWN).map((d) => (
                  <DueTr key={d.id} d={d} base={base} />
                ))}
              </tbody>
            </table>
            {dues.rows.length > DUES_SHOWN && (
              <details className="group mt-2">
                <summary className="cursor-pointer py-2 text-sm font-semibold text-lagoon hover:underline">
                  <span className="group-open:hidden">Show {dues.rows.length - DUES_SHOWN} more</span>
                  <span className="hidden group-open:inline">Show fewer</span>
                </summary>
                <table className="w-full min-w-[560px] table-fixed text-sm">
                  <colgroup><col className="w-[30%]" /><col className="w-[25%]" /><col className="w-[21%]" /><col className="w-[12%]" /><col className="w-[12%]" /></colgroup>
                  <tbody>
                    {dues.rows.slice(DUES_SHOWN).map((d) => (
                      <DueTr key={d.id} d={d} base={base} />
                    ))}
                  </tbody>
                </table>
              </details>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export function StaffScreen({ practice, practiceName, users, deskFees }: { practice: string; practiceName: string; users: DeskUserRow[]; deskFees: boolean }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className={dash.h1}>Receptionists</h1>
        <p className={dash.sub}>
          Make a login for each receptionist. They see only the appointment queue and patient search of {practiceName}: never your website,
          transactions or settings. They log in at <strong className="text-ink">medireach.co.in/app</strong> (choose &quot;Receptionist&quot;) or in the installed app.
        </p>
      </div>
      <DeskUsersManager practice={practice} practiceName={practiceName} initial={users} />
      <section className={dash.cardPad}>
        <h2 className={dash.h2}>Fees at the desk</h2>
        <p className={dash.sub}>By default only you see and enter fees. Turn this on if your receptionist collects fees. They still never see the Transactions page.</p>
        <div className="mt-4">
          <DeskFeesToggle practice={practice} initial={deskFees} />
        </div>
      </section>
    </div>
  );
}

export function SettingsScreen({
  practice,
  visitTypes,
  password,
  today,
  oldest,
  exportBase,
}: {
  practice: string;
  visitTypes: VisitType[];
  /** The password section (the demo shows a note instead). */
  password: ReactNode;
  today: string;
  oldest: string | null;
  /** Excel download address without the range; null in the demo. */
  exportBase: string | null;
}) {
  // The job deletes a month on the 1st of the month after it turns RETENTION_YEARS old.
  const deleteFrom = oldest ? `${addMonths(oldest.slice(0, 7), RETENTION_YEARS * 12 + 1)}-01` : null;
  const lastMonth = addMonths(today.slice(0, 7), -1);
  const x = (query: string) => (exportBase ? `${exportBase}${query}` : null);
  return (
    <div className="space-y-6">
      <div>
        <h1 className={dash.h1}>Settings</h1>
        <p className={dash.sub}>Appointment types, your login password, the app and your patient data.</p>
      </div>

      <InstallAppButton variant="card" />

      <section className={dash.cardPad}>
        <h2 className={dash.h2}>Appointment types</h2>
        <p className={dash.sub}>
          What a visit can be for, shown as buttons when adding a patient. Add your own, rename, set a usual fee, or delete. Use plain service names only
          (e.g. Consultation, Follow-up, Dressing), never medical details.
        </p>
        <div className="mt-4">
          <VisitTypesEditor practice={practice} initial={visitTypes} />
        </div>
      </section>

      {password}

      <section className={dash.cardPad} id="data">
        <h2 className={dash.h2}>Your patient data</h2>
        <ul className="mt-3 space-y-2 text-sm text-body">
          <li>• Each month we email you last month&apos;s patients and fees as an Excel file, and every January a full copy of everything kept.</li>
          <li>
            • Records are kept for {RETENTION_YEARS} years. Before older records are deleted, we email you a final copy of them. Please download and keep your copies.
          </li>
          <li>• Only name, age, gender, area, mobile, visit type and fees are kept. Never medical information.</li>
        </ul>
        {deleteFrom && deleteFrom <= addMonths(today.slice(0, 7), RETENTION_WARN_MONTHS) + "-01" && (
          <p className="mt-4 flex items-start gap-2 rounded-xl border border-marigold/40 bg-marigold/10 p-3 text-sm text-ink">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-marigold-700" />
            Records from {monthLabel(oldest!.slice(0, 7))} will be deleted {deleteFrom <= today ? "in the next few days" : `on ${dayLabel(deleteFrom)}`}. Download them now to keep a copy.
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <ExcelLink href={x(`&from=${lastMonth}-01&to=${lastMonth}-31&label=${encodeURIComponent(monthLabel(lastMonth))}`)} className={dash.ghost}>
            <Download className="size-4" /> {monthLabel(lastMonth)}
          </ExcelLink>
          <ExcelLink href={x(`&from=${today.slice(0, 4)}-01-01&to=${today.slice(0, 4)}-12-31&label=${encodeURIComponent(`Year ${today.slice(0, 4)}`)}`)} className={dash.ghost}>
            <Download className="size-4" /> This year
          </ExcelLink>
          <ExcelLink href={x(`&label=${encodeURIComponent("All records")}`)} className={dash.teal}>
            <FileSpreadsheet className="size-4" /> Download everything (Excel)
          </ExcelLink>
        </div>
      </section>
    </div>
  );
}

export interface TodayStats {
  total: number;
  waiting: number;
  checked: number;
  online: number;
  collected: number;
}

/** Overview pages: today's queue and money at a glance, with a way in. */
export function TodayPanelView({ stats: s, today, base }: { stats: TodayStats; today: string; base: string }) {
  const tiles = [
    { label: "Patients today", value: String(s.total) },
    { label: "Waiting", value: String(s.waiting) },
    { label: "Checked", value: String(s.checked) },
    { label: "Collected today", value: rupees(s.collected) },
  ];
  return (
    <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-ink-900 via-ink to-lagoon-700 text-white shadow-lift dark:from-[#0c2b2b] dark:via-[#0d3535] dark:to-[#0f4a49] dark:shadow-none">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 sm:px-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/70">Today · {dayLabel(today)}</p>
          <h2 className="mt-1 font-display text-2xl font-semibold">Appointments</h2>
        </div>
        <div className="flex gap-2">
          <Link href={`${base}/appointments`} className="inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-marigold px-4 text-sm font-semibold text-white hover:bg-marigold-700">
            Open queue
          </Link>
          <Link href={`${base}/transactions`} className="inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-white/10 px-4 text-sm font-semibold text-white ring-1 ring-white/20 hover:bg-white/15">
            Transactions
          </Link>
        </div>
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-px bg-white/10 sm:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="bg-ink-900/40 px-5 py-4 dark:bg-black/20">
            <dt className="text-xs font-semibold uppercase tracking-wide text-white/65">{t.label}</dt>
            <dd className="mt-1 font-display text-2xl font-semibold tabular-nums">{t.value}</dd>
          </div>
        ))}
      </dl>
      {s.online > 0 && <p className="px-5 py-3 text-sm text-white/80 sm:px-6">{s.online} booked online from your website today.</p>}
    </section>
  );
}
