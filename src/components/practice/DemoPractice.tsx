"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Headset, Info, Stethoscope } from "lucide-react";
import { z } from "zod";
import { DashboardShell, type DashNavGroup } from "@/components/dashboard/DashboardShell";
import { dash } from "@/components/dashboard/prefs";
import { AppointmentQueue } from "@/components/practice/AppointmentQueue";
import { PatientsBrowser } from "@/components/practice/PatientsBrowser";
import { PracticeApiProvider, type PracticeApi } from "@/components/practice/practice-api";
import { SettingsScreen, StaffScreen, TodayPanelView, TransactionsScreen } from "@/components/practice/screens";
import { feeSchema, LIMITS, loginNameSchema, PAYMENT_MODES, passwordSchema, patientSchema, visitTypesSchema, type PaymentMode } from "@/lib/appointments/constants";
import {
  buildDemoPractice,
  demoAddPayment,
  demoAddVisit,
  demoDayStats,
  demoDues,
  demoHistory,
  demoOldestDay,
  demoQueue,
  demoRemovePayment,
  demoRemoveVisit,
  demoSearch,
  demoSetStatus,
  demoTransactions,
  demoUpdatePatient,
  demoUpdateVisit,
  DemoError,
  type DemoPracticeData,
  type DemoPracticeInput,
} from "@/lib/appointments/demo";
import type { QueueContext, QueueRow, TransactionsData } from "@/lib/appointments/types";
import { cn } from "@/lib/cn";

/**
 * The appointment app inside the demo dashboards: fictional patients and
 * visits kept in the browser (lib/appointments/demo.ts), the real screens,
 * and an in-browser stand-in for the server actions. Changes last until the
 * page is reloaded; nothing is sent anywhere. "View as" switches the queue
 * and patients between the doctor and a receptionist.
 */

type Role = "owner" | "desk";
type Result<T = undefined> = { ok: true; data: T } | { ok: false; error: string };

interface DemoState {
  data: DemoPracticeData;
  today: string;
  base: string;
  role: Role;
  setRole: (r: Role) => void;
}

const DemoContext = createContext<DemoState | null>(null);

function useDemo(): DemoState {
  const s = useContext(DemoContext);
  if (!s) throw new Error("Demo appointment pages need DemoPracticeProvider.");
  return s;
}

const DESK_NAME = "Sunita Verma";
const hideMoney = (r: QueueRow): QueueRow => ({ ...r, fee: 0, paid: 0, balance: 0, payments: [] });

function run<T>(fn: () => T): Promise<Result<T>> {
  try {
    return Promise.resolve({ ok: true, data: fn() });
  } catch (e) {
    if (e instanceof DemoError) return Promise.resolve({ ok: false, error: e.message });
    if (e instanceof z.ZodError) return Promise.resolve({ ok: false, error: e.issues[0]?.message ?? "Please check the form." });
    console.error("[demo practice]", e);
    return Promise.resolve({ ok: false, error: "Something went wrong. Please try again." });
  }
}

const str = (max: number) => z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? undefined : v), z.string().trim().max(max).optional());
const visitSchema = z.object({
  patientId: str(30),
  patient: patientSchema,
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date."),
  type: str(LIMITS.visitTypeName),
  doctorName: str(120),
  fee: feeSchema,
  paidNow: feeSchema,
  mode: z.enum(PAYMENT_MODES).optional(),
});

export function DemoPracticeProvider({ input, base, children }: { input: DemoPracticeInput; base: string; children: React.ReactNode }) {
  const [data, setData] = useState(() => buildDemoPractice(input));
  const [role, setRole] = useState<Role>("owner");
  // The latest values for the API functions (they are created once).
  const ref = useRef({ data, role });
  ref.current = { data, role };
  const today = input.today;

  const api = useMemo<PracticeApi>(() => {
    const commit = (d: DemoPracticeData) => {
      ref.current.data = d;
      setData(d);
    };
    const cur = () => ref.current.data;
    const canFees = () => ref.current.role === "owner" || ref.current.data.deskFees;
    const by = () => (ref.current.role === "owner" ? ref.current.data.name : DESK_NAME);
    const money = (r: QueueRow) => (canFees() ? r : hideMoney(r));
    const ownerOnly = (what: string) => {
      if (ref.current.role !== "owner") throw new DemoError(`Only the doctor can ${what}.`);
    };
    const typeFee = (type?: string) => cur().visitTypes.find((t) => t.name === type)?.fee;

    const impl = {
      queueAction: (_p: string, day: string) => run(() => demoQueue(cur(), day).map(money)),
      searchPatientsAction: (_p: string, q: string) => run(() => demoSearch(cur(), String(q ?? ""))),
      patientHistoryAction: (_p: string, id: string) =>
        run(() => {
          const h = demoHistory(cur(), id);
          if (!h) throw new DemoError("Patient not found.");
          return { ...h, visits: h.visits.map(money) };
        }),
      addVisitAction: (_p: string, input: unknown) =>
        run(() => {
          const v = visitSchema.parse(input);
          const fee = canFees() ? (v.fee ?? typeFee(v.type)) : typeFee(v.type);
          const { data: d, row } = demoAddVisit(
            cur(),
            {
              patient: v.patient,
              day: v.day,
              ...(v.patientId ? { patientId: v.patientId } : {}),
              ...(v.type ? { type: v.type } : {}),
              ...(v.doctorName ? { doctorName: v.doctorName } : {}),
              ...(fee !== undefined ? { fee } : {}),
              ...(canFees() && v.paidNow ? { paidNow: v.paidNow, mode: v.mode ?? "cash" } : {}),
            },
            { today, by: by() },
          );
          commit(d);
          return money(row);
        }),
      updatePatientAction: (_p: string, id: string, input: unknown) =>
        run(() => {
          const { data: d, row } = demoUpdatePatient(cur(), id, patientSchema.parse(input));
          commit(d);
          return row;
        }),
      setCheckedAction: (_p: string, id: string, checked: boolean) =>
        run(() => {
          ownerOnly("mark patients checked");
          const { data: d, row } = demoSetStatus(cur(), id, checked ? "checked" : "waiting", "owner", today);
          commit(d);
          return row;
        }),
      setCancelledAction: (_p: string, id: string, cancelled: boolean) =>
        run(() => {
          const { data: d, row } = demoSetStatus(cur(), id, cancelled ? "cancelled" : "waiting", ref.current.role, today);
          commit(d);
          return money(row);
        }),
      removeVisitAction: (_p: string, id: string) =>
        run(() => {
          commit(demoRemoveVisit(cur(), id, ref.current.role, today));
          return undefined;
        }),
      updateVisitAction: (_p: string, id: string, input: { type?: string; doctorName?: string; fee?: number | string }) =>
        run(() => {
          const patch: { type?: string; doctorName?: string; fee?: number } = {};
          if ("type" in input) patch.type = str(LIMITS.visitTypeName).parse(input.type);
          if ("doctorName" in input) patch.doctorName = str(120).parse(input.doctorName);
          if ("fee" in input) {
            if (!canFees()) throw new DemoError("Only the doctor can change fees.");
            patch.fee = feeSchema.parse(input.fee) ?? 0;
          }
          const { data: d, row } = demoUpdateVisit(cur(), id, patch);
          commit(d);
          return money(row);
        }),
      addPaymentAction: (_p: string, id: string, amount: number, mode: PaymentMode) =>
        run(() => {
          if (!canFees()) throw new DemoError("Only the doctor can record payments.");
          const { data: d, row } = demoAddPayment(cur(), id, z.coerce.number().int().min(1).max(LIMITS.feeMax).parse(amount), z.enum(PAYMENT_MODES).parse(mode), { today, by: by() });
          commit(d);
          return row;
        }),
      removePaymentAction: (_p: string, id: string, paymentId: string) =>
        run(() => {
          ownerOnly("remove a payment");
          const { data: d, row } = demoRemovePayment(cur(), id, String(paymentId));
          commit(d);
          return row;
        }),
      saveVisitTypesAction: (_p: string, types: { name: string; fee?: number | string }[]) =>
        run(() => {
          commit({ ...cur(), visitTypes: visitTypesSchema.parse(types) });
          return undefined;
        }),
      setDeskFeesAction: (_p: string, on: boolean) =>
        run(() => {
          commit({ ...cur(), deskFees: Boolean(on) });
          return undefined;
        }),
      createDeskUserAction: (_p: string, input: { name: string; loginName: string; password: string }) =>
        run(() => {
          const v = z.object({ name: z.string().trim().min(2, "Enter the receptionist's name.").max(80), loginName: loginNameSchema, password: passwordSchema }).parse(input);
          const d = cur();
          if (d.desk.length >= LIMITS.deskUsers) throw new DemoError(`Up to ${LIMITS.deskUsers} receptionist logins.`);
          if (d.desk.some((u) => u.loginName === v.loginName)) throw new DemoError("This login name is taken. Try another, e.g. add your clinic's name.");
          if (d.desk.some((u) => u.password === v.password)) throw new DemoError("Choose a different password: another login of yours already uses this one.");
          const user = { id: `dd${d.seq}`, name: v.name, loginName: v.loginName, password: v.password, createdAt: new Date().toISOString() };
          commit({ ...d, seq: d.seq + 1, desk: [...d.desk, user] });
          return { id: user.id, name: user.name, loginName: user.loginName, createdAt: user.createdAt };
        }),
      changeDeskPasswordAction: (_p: string, id: string, password: string) =>
        run(() => {
          const plain = passwordSchema.parse(password);
          const d = cur();
          if (!d.desk.some((u) => u.id === id)) throw new DemoError("This login was already deleted.");
          if (d.desk.some((u) => u.id !== id && u.password === plain)) throw new DemoError("Choose a different password: another login of yours already uses this one.");
          commit({ ...d, desk: d.desk.map((u) => (u.id === id ? { ...u, password: plain } : u)) });
          return undefined;
        }),
      deleteDeskUserAction: (_p: string, id: string) =>
        run(() => {
          commit({ ...cur(), desk: cur().desk.filter((u) => u.id !== id) });
          return undefined;
        }),
    };
    // Same call signatures as the server actions (their inputs are validated above).
    return impl as unknown as PracticeApi;
  }, [today]);

  const state = useMemo<DemoState>(() => ({ data, today, base, role, setRole }), [data, today, base, role]);
  return (
    <DemoContext.Provider value={state}>
      <PracticeApiProvider value={api}>{children}</PracticeApiProvider>
    </DemoContext.Provider>
  );
}

/**
 * The demo's app frame: the owner's menu, or in the receptionist's view the
 * desk app's (Appointments and Patients only, "Reception" under the name, no
 * website link), as at /desk.
 */
export function DemoShell({
  brand,
  ownerNav,
  initialDark,
  websiteUrl,
  logout,
  children,
}: {
  brand: { name: string; subtitle: string; logoUrl?: string };
  ownerNav: DashNavGroup[];
  initialDark: boolean;
  websiteUrl: string;
  logout: React.ReactNode;
  children: React.ReactNode;
}) {
  const s = useDemo();
  if (s.role !== "desk") {
    return (
      <DashboardShell brand={brand} nav={ownerNav} initialDark={initialDark} websiteUrl={websiteUrl} logout={logout}>
        {children}
      </DashboardShell>
    );
  }
  const waiting = demoDayStats(s.data, s.today).waiting;
  const deskNav: DashNavGroup[] = [
    {
      label: "Reception",
      items: [
        { href: `${s.base}/appointments`, label: "Appointments", short: "Queue", icon: "queue", tab: true, ...(waiting ? { badge: waiting } : {}) },
        { href: `${s.base}/patients`, label: "Patients", icon: "patients", tab: true },
      ],
    },
  ];
  return (
    <DashboardShell brand={{ ...brand, subtitle: "Reception" }} roleLabel={`Reception · ${DESK_NAME}`} nav={deskNav} initialDark={initialDark} logout={logout}>
      {children}
    </DashboardShell>
  );
}

function queueCtx(s: DemoState): QueueContext {
  const owner = s.role === "owner";
  return {
    practice: s.data.practice,
    practiceName: s.data.name,
    visitTypes: s.data.visitTypes,
    doctors: s.data.doctors,
    permissions: { role: s.role, canCheck: owner, canFees: owner || s.data.deskFees },
  };
}

/** "View as: Doctor | Receptionist", above the queue and patients. Demo only. */
function ViewAs() {
  const s = useDemo();
  const desk = s.role === "desk";
  return (
    <div data-demo-chrome className="mb-5 flex flex-col gap-3 rounded-2xl border border-marigold/40 bg-marigold/10 p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
      <p className="flex items-start gap-2 text-sm text-ink">
        <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-marigold-700" />
        <span>
          {desk
            ? `You are seeing what ${DESK_NAME}, a receptionist, sees: she adds patients and gives tokens, but can't mark them checked${s.data.deskFees ? "" : " or see fees"}.`
            : "Try it: add a patient, mark the next one checked, record a fee. Then switch to the receptionist's view."}
        </span>
      </p>
      <div role="group" aria-label="View as" className="flex shrink-0 gap-1 rounded-[12px] border border-line bg-surface p-1">
        {(
          [
            ["owner", "Doctor", Stethoscope],
            ["desk", "Receptionist", Headset],
          ] as const
        ).map(([r, label, Icon]) => (
          <button
            key={r}
            type="button"
            aria-pressed={s.role === r}
            onClick={() => s.setRole(r)}
            className={cn("inline-flex min-h-9 items-center gap-1.5 rounded-[9px] px-3 text-sm font-semibold transition", s.role === r ? "bg-ink text-paper" : "text-body/75 hover:text-ink")}
          >
            <Icon aria-hidden className="size-4" /> {label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function DemoAppointments({ day: rawDay, as }: { day?: string; as?: string }) {
  const s = useDemo();
  const { setRole } = s;
  // ?as=desk opens in the receptionist's view (links and the marketing screenshots).
  useEffect(() => {
    if (as === "desk") setRole("desk");
  }, [as, setRole]);
  const day = rawDay && /^\d{4}-\d{2}-\d{2}$/.test(rawDay) ? rawDay : s.today;
  const ctx = queueCtx(s);
  // Rows from the moment this view opens; the queue keeps its own copy after that (as with the server).
  const rows = demoQueue(s.data, day).map((r) => (ctx.permissions.canFees ? r : hideMoney(r)));
  return (
    <>
      <ViewAs />
      <AppointmentQueue key={`${day}-${s.role}-${s.data.deskFees}`} ctx={ctx} day={day} today={s.today} initial={rows} />
    </>
  );
}

export function DemoPatients({ q }: { q?: string }) {
  const s = useDemo();
  return (
    <div className="space-y-5">
      <ViewAs />
      <div>
        <h1 className={dash.h1}>Patients</h1>
        <p className={dash.sub}>Search old patients by name, mobile number or patient number, see their visits, or add them to the queue.</p>
      </div>
      <PatientsBrowser key={s.role} ctx={queueCtx(s)} today={s.today} initialQuery={q ?? ""} initial={demoSearch(s.data, q ?? "")} />
    </div>
  );
}

export function DemoTransactions({ period, value }: { period: TransactionsData["period"]; value: string }) {
  const s = useDemo();
  return <TransactionsScreen data={demoTransactions(s.data, period, value)} dues={demoDues(s.data, 50)} base={s.base} exportHref={null} />;
}

export function DemoStaff() {
  const s = useDemo();
  return (
    <StaffScreen
      practice={s.data.practice}
      practiceName={s.data.name}
      deskFees={s.data.deskFees}
      users={s.data.desk.map((u) => ({ id: u.id, name: u.name, loginName: u.loginName, createdAt: u.createdAt, ...(u.lastLoginAt ? { lastLoginAt: u.lastLoginAt } : {}) }))}
    />
  );
}

export function DemoSettings() {
  const s = useDemo();
  return (
    <SettingsScreen
      practice={s.data.practice}
      visitTypes={s.data.visitTypes}
      today={s.today}
      oldest={demoOldestDay(s.data)}
      exportBase={null}
      password={
        <section className={dash.cardPad} id="password">
          <h2 className={dash.h2}>Change password</h2>
          <p className={dash.sub}>
            In your own dashboard you log in with your email and a password, or with a 6-digit code sent to your email. Change the password here at any time. Not
            available in the demo.
          </p>
        </section>
      }
    />
  );
}

export function DemoTodayPanel() {
  const s = useDemo();
  return <TodayPanelView stats={demoDayStats(s.data, s.today)} today={s.today} base={s.base} />;
}
