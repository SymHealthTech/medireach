import Link from "next/link";
import { AlertTriangle, Download, FileSpreadsheet } from "lucide-react";
import { practiceActor, type PracticeActor } from "@/lib/appointments/access";
import {
  PAYMENT_MODE_LABEL,
  RETENTION_WARN_MONTHS,
  RETENTION_YEARS,
  addMonths,
  dayLabel,
  istDay,
  monthLabel,
  rupees,
  shortMonthLabel,
} from "@/lib/appointments/constants";
import { duesFor, normalizePeriod, oldestVisitDay, transactions } from "@/lib/appointments/reports";
import { dayStats, queueFor, searchPatients } from "@/lib/appointments/service";
import type { DueRow, QueueContext } from "@/lib/appointments/types";
import { hasOwnerPassword } from "@/lib/auth/owner-password";
import { connectToDatabase } from "@/lib/db";
import { cn } from "@/lib/cn";
import { DeskUser } from "@/models/DeskUser";
import { dash } from "@/components/dashboard/prefs";
import { InstallAppButton } from "@/components/dashboard/InstallAppButton";
import { AppointmentQueue, Stat } from "@/components/practice/AppointmentQueue";
import { PatientsBrowser } from "@/components/practice/PatientsBrowser";
import { IncomeBars } from "@/components/practice/IncomeBars";
import { DeskUsersManager, VisitTypesEditor, DeskFeesToggle } from "@/components/practice/SettingsForms";
import { ChangePasswordForm } from "@/components/practice/ChangePasswordForm";

/**
 * The appointment-system pages, shared by the doctor's dashboard
 * (/account/…), each clinic/hospital dashboard (/account/site/{id}/…) and,
 * for the queue and patients, the receptionist desk (/desk). Route files
 * only resolve the practice and pass it here.
 */

export function queueContext(a: PracticeActor): QueueContext {
  return {
    practice: a.practice.key,
    practiceName: a.practice.name,
    visitTypes: a.config.visitTypes,
    doctors: a.practice.doctors,
    permissions: { role: a.role, canCheck: a.role === "owner", canFees: a.canFees },
  };
}

export async function AppointmentsView({ practice, day: rawDay }: { practice: string; day?: string }) {
  const a = await practiceActor(practice);
  const today = istDay();
  const day = rawDay && /^\d{4}-\d{2}-\d{2}$/.test(rawDay) ? rawDay : today;
  const rows = await queueFor(a.practice.key, day);
  const shown = a.canFees ? rows : rows.map((r) => ({ ...r, fee: 0, paid: 0, balance: 0, payments: [] }));
  return <AppointmentQueue key={day} ctx={queueContext(a)} day={day} today={today} initial={shown} />;
}

export async function PatientsView({ practice, q }: { practice: string; q?: string }) {
  const a = await practiceActor(practice);
  const initial = await searchPatients(a.practice.key, q ?? "");
  return (
    <div className="space-y-5">
      <div>
        <h1 className={dash.h1}>Patients</h1>
        <p className={dash.sub}>Search old patients by name, mobile number or patient number, see their visits, or add them to the queue.</p>
      </div>
      <PatientsBrowser ctx={queueContext(a)} today={istDay()} initialQuery={q ?? ""} initial={initial} />
    </div>
  );
}

const PERIODS = [
  { key: "day", label: "Day" },
  { key: "month", label: "Month" },
  { key: "year", label: "Year" },
  { key: "all", label: "All time" },
] as const;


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

/** Unpaid visits listed before "Show more" (newest first). */
const DUES_SHOWN = 8;

export async function TransactionsView({ practice, base, period: rawPeriod, value: rawValue }: { practice: string; base: string; period?: string; value?: string }) {
  const a = await practiceActor(practice, { ownerOnly: true });
  const today = istDay();
  const { period, value } = normalizePeriod(rawPeriod, rawValue, today);
  const [data, dues] = await Promise.all([transactions(a.practice.key, period, value), duesFor(a.practice.key, 50)]);
  const href = (p: string, v?: string) => `${base}/transactions?period=${p}${v ? `&value=${v}` : ""}`;

  const prev =
    period === "day" ? addDaysStr(value, -1) : period === "month" ? addMonths(value, -1) : period === "year" ? String(Number(value) - 1) : null;
  const next =
    period === "day" ? addDaysStr(value, 1) : period === "month" ? addMonths(value, 1) : period === "year" ? String(Number(value) + 1) : null;
  const title = period === "day" ? dayLabel(value) : period === "month" ? monthLabel(value) : period === "year" ? `Year ${value}` : "All time";
  const exportRange = period === "day" ? `from=${value}&to=${value}` : period === "month" ? `from=${value}-01&to=${value}-31` : period === "year" ? `from=${value}-01-01&to=${value}-12-31` : "";
  const exportHref = `/account/practice-export?practice=${encodeURIComponent(a.practice.key)}${exportRange ? `&${exportRange}` : ""}&label=${encodeURIComponent(title)}`;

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
          <a href={exportHref} className={dash.ghost}>
            <FileSpreadsheet className="size-4 text-leaf-text" /> Excel
          </a>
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

function addDaysStr(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export async function StaffView({ practice }: { practice: string }) {
  const a = await practiceActor(practice, { ownerOnly: true });
  await connectToDatabase();
  const users = await DeskUser.find({ practice: a.practice.key }).sort({ createdAt: 1 }).lean();
  return (
    <div className="space-y-6">
      <div>
        <h1 className={dash.h1}>Receptionists</h1>
        <p className={dash.sub}>
          Make a login for each receptionist. They see only the appointment queue and patient search of {a.practice.name}: never your website,
          transactions or settings. They log in at <strong className="text-ink">medireach.co.in/app</strong> (choose &quot;Receptionist&quot;) or in the installed app.
        </p>
      </div>
      <DeskUsersManager
        practice={a.practice.key}
        practiceName={a.practice.name}
        initial={users.map((u) => ({
          id: String(u._id),
          name: u.name,
          loginName: u.loginName,
          ...(u.lastLoginAt ? { lastLoginAt: u.lastLoginAt.toISOString() } : {}),
          createdAt: u.createdAt.toISOString(),
        }))}
      />
      <section className={dash.cardPad}>
        <h2 className={dash.h2}>Fees at the desk</h2>
        <p className={dash.sub}>By default only you see and enter fees. Turn this on if your receptionist collects fees. They still never see the Transactions page.</p>
        <div className="mt-4">
          <DeskFeesToggle practice={a.practice.key} initial={a.config.deskFees} />
        </div>
      </section>
    </div>
  );
}

export async function SettingsView({ practice, email }: { practice: string; email: string }) {
  const a = await practiceActor(practice, { ownerOnly: true });
  const today = istDay();
  const [hasPassword, oldest] = await Promise.all([hasOwnerPassword(email), oldestVisitDay(a.practice.key)]);
  // The job deletes a month on the 1st of the month after it turns RETENTION_YEARS old.
  const deleteFrom = oldest ? `${addMonths(oldest.slice(0, 7), RETENTION_YEARS * 12 + 1)}-01` : null;
  const lastMonth = addMonths(today.slice(0, 7), -1);
  const exportBase = `/account/practice-export?practice=${encodeURIComponent(a.practice.key)}`;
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
          <VisitTypesEditor practice={a.practice.key} initial={a.config.visitTypes} />
        </div>
      </section>

      <section className={dash.cardPad} id="password">
        <h2 className={dash.h2}>{hasPassword ? "Change password" : "Set a password"}</h2>
        <p className={dash.sub}>
          Log in with <strong className="text-ink">{email}</strong> and a password, or keep using the 6-digit email code: both work.
        </p>
        <div className="mt-4 max-w-md">
          <ChangePasswordForm hasPassword={hasPassword} />
        </div>
      </section>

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
          <a href={`${exportBase}&from=${lastMonth}-01&to=${lastMonth}-31&label=${encodeURIComponent(monthLabel(lastMonth))}`} className={dash.ghost}>
            <Download className="size-4" /> {monthLabel(lastMonth)}
          </a>
          <a href={`${exportBase}&from=${today.slice(0, 4)}-01-01&to=${today.slice(0, 4)}-12-31&label=${encodeURIComponent(`Year ${today.slice(0, 4)}`)}`} className={dash.ghost}>
            <Download className="size-4" /> This year
          </a>
          <a href={`${exportBase}&label=${encodeURIComponent("All records")}`} className={dash.teal}>
            <FileSpreadsheet className="size-4" /> Download everything (Excel)
          </a>
        </div>
      </section>
    </div>
  );
}

/** Overview pages: today's queue and money at a glance, with a way in. */
export async function TodayPanel({ practice, base }: { practice: string; base: string }) {
  const today = istDay();
  const s = await dayStats(practice, today);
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
