import { practiceActor, type PracticeActor } from "@/lib/appointments/access";
import { istDay } from "@/lib/appointments/constants";
import { duesFor, normalizePeriod, oldestVisitDay, transactions } from "@/lib/appointments/reports";
import { dayStats, queueFor, searchPatients } from "@/lib/appointments/service";
import type { QueueContext } from "@/lib/appointments/types";
import { hasOwnerPassword } from "@/lib/auth/owner-password";
import { connectToDatabase } from "@/lib/db";
import { DeskUser } from "@/models/DeskUser";
import { dash } from "@/components/dashboard/prefs";
import { AppointmentQueue } from "@/components/practice/AppointmentQueue";
import { PatientsBrowser } from "@/components/practice/PatientsBrowser";
import { ChangePasswordForm } from "@/components/practice/ChangePasswordForm";
import { SettingsScreen, StaffScreen, TodayPanelView, TransactionsScreen, periodTitle } from "@/components/practice/screens";

/**
 * The appointment-system pages, shared by the doctor's dashboard
 * (/account/…), each clinic/hospital dashboard (/account/site/{id}/…) and,
 * for the queue and patients, the receptionist desk (/desk). Route files
 * only resolve the practice and pass it here; the markup is in screens.tsx
 * (shared with the demo dashboards).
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

export async function TransactionsView({ practice, base, period: rawPeriod, value: rawValue }: { practice: string; base: string; period?: string; value?: string }) {
  const a = await practiceActor(practice, { ownerOnly: true });
  const { period, value } = normalizePeriod(rawPeriod, rawValue, istDay());
  const [data, dues] = await Promise.all([transactions(a.practice.key, period, value), duesFor(a.practice.key, 50)]);
  const { title, range } = periodTitle(period, value);
  const exportHref = `/account/practice-export?practice=${encodeURIComponent(a.practice.key)}${range ? `&${range}` : ""}&label=${encodeURIComponent(title)}`;
  return <TransactionsScreen data={data} dues={dues} base={base} exportHref={exportHref} />;
}

export async function StaffView({ practice }: { practice: string }) {
  const a = await practiceActor(practice, { ownerOnly: true });
  await connectToDatabase();
  const users = await DeskUser.find({ practice: a.practice.key }).sort({ createdAt: 1 }).lean();
  return (
    <StaffScreen
      practice={a.practice.key}
      practiceName={a.practice.name}
      deskFees={a.config.deskFees}
      users={users.map((u) => ({
        id: String(u._id),
        name: u.name,
        loginName: u.loginName,
        ...(u.lastLoginAt ? { lastLoginAt: u.lastLoginAt.toISOString() } : {}),
        createdAt: u.createdAt.toISOString(),
      }))}
    />
  );
}

export async function SettingsView({ practice, email }: { practice: string; email: string }) {
  const a = await practiceActor(practice, { ownerOnly: true });
  const [hasPassword, oldest] = await Promise.all([hasOwnerPassword(email), oldestVisitDay(a.practice.key)]);
  return (
    <SettingsScreen
      practice={a.practice.key}
      visitTypes={a.config.visitTypes}
      today={istDay()}
      oldest={oldest}
      exportBase={`/account/practice-export?practice=${encodeURIComponent(a.practice.key)}`}
      password={
        <section className={dash.cardPad} id="password">
          <h2 className={dash.h2}>{hasPassword ? "Change password" : "Set a password"}</h2>
          <p className={dash.sub}>
            Log in with <strong className="text-ink">{email}</strong> and a password, or keep using the 6-digit email code: both work.
          </p>
          <div className="mt-4 max-w-md">
            <ChangePasswordForm hasPassword={hasPassword} />
          </div>
        </section>
      }
    />
  );
}

/** Overview pages: today's queue and money at a glance, with a way in. */
export async function TodayPanel({ practice, base }: { practice: string; base: string }) {
  const today = istDay();
  return <TodayPanelView stats={await dayStats(practice, today)} today={today} base={base} />;
}
