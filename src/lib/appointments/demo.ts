import {
  addDays,
  addMonths,
  checkedChangeOpen,
  CHECKED_CHANGE_DAYS,
  daysInMonth,
  defaultVisitTypes,
  LIMITS,
  PAYMENT_MODES,
  type AppointmentStatus,
  type PatientGender,
  type PaymentMode,
  type VisitType,
} from "@/lib/appointments/constants";
import type { DueRow, PatientRow, PaymentRow, QueueRow, TotalsRow, TransactionsData } from "@/lib/appointments/types";

/**
 * A fictional practice for the demo dashboards (/sample/…/admin): about four
 * months of visits, today's queue and two receptionists, built the same way
 * on the server and in the browser from (practice key, today), so the page
 * hydrates without differences. No Date.now() or Math.random(): a seeded
 * generator and dates relative to `today`.
 *
 * The functions below mirror lib/appointments/service.ts and reports.ts
 * (tokens, the checked-visit lock, fees never below what was paid, income on
 * the day money was received) on plain arrays. Nothing is ever saved.
 */

export interface DemoPatient {
  id: string;
  no: number;
  name: string;
  age?: number;
  gender?: PatientGender;
  address?: string;
  phone?: string;
}

export interface DemoVisit {
  id: string;
  patientId: string;
  day: string;
  token: number;
  type?: string;
  doctorName?: string;
  preferredTime?: string;
  status: AppointmentStatus;
  source: "desk" | "online";
  fee: number;
  paid: number;
  payments: PaymentRow[];
  createdBy?: string;
  createdAt: string;
}

export interface DemoDeskUser {
  id: string;
  name: string;
  loginName: string;
  lastLoginAt?: string;
  createdAt: string;
  password: string;
}

export interface DemoPracticeData {
  practice: string;
  name: string;
  doctors: string[];
  visitTypes: VisitType[];
  deskFees: boolean;
  patients: DemoPatient[];
  visits: DemoVisit[];
  desk: DemoDeskUser[];
  /** Next id number for rows added in the browser. */
  seq: number;
}

export interface DemoPracticeInput {
  /** "demo:arnav-deshpande", "demo:clinic:swasthya-clinic", … */
  practice: string;
  name: string;
  /** Specialty or clinic-type slug, for the visit types. */
  slug?: string;
  hospital?: boolean;
  /** Clinics and hospitals: their doctors' names. */
  doctors?: string[];
  /** IST "YYYY-MM-DD". */
  today: string;
}

export class DemoError extends Error {}

// ---------------------------------------------------------------------------
// Generation
// ---------------------------------------------------------------------------

function seeded(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FEMALE = ["Anita", "Sunita", "Meera", "Pooja", "Kavita", "Neha", "Priya", "Lakshmi", "Fatima", "Aisha", "Rekha", "Divya", "Shalini", "Geeta", "Swati", "Nandini", "Harpreet", "Jyoti", "Ritu", "Sneha", "Farah", "Deepa", "Asha", "Bhavana", "Mary", "Kiran", "Radha", "Sana"];
const MALE = ["Ravi", "Arjun", "Imran", "Rahul", "Suresh", "Vikram", "Amit", "Manoj", "Sanjay", "Ajay", "Faisal", "Rohit", "Deepak", "Gurpreet", "Anil", "Joseph", "Kiran", "Naveen", "Prakash", "Salim", "Vijay", "Harish", "Karthik", "Mohit", "Yusuf", "Ramesh", "Tarun", "Abhishek"];
const SURNAMES = ["Sharma", "Kumar", "Iyer", "Patel", "Khan", "Nair", "Verma", "Singh", "Reddy", "Das", "Gupta", "Joshi", "Menon", "Rao", "Shaikh", "Mehta", "Pillai", "Banerjee", "Yadav", "Fernandes", "Mishra", "Chauhan", "Ansari", "Bose", "Naidu", "Malhotra", "Thomas", "Kulkarni"];
/** Generic area names found in towns all over India (never one city). */
const AREAS = ["Shastri Nagar", "Gandhi Nagar", "Civil Lines", "Model Town", "Station Road", "Ram Nagar", "Nehru Colony", "Old Town", "Subhash Nagar", "Indira Colony", "Lake View", "MG Road", "New Colony", "Rajiv Nagar", "Ashok Vihar", "Market Road", "Shivaji Nagar", "Green Park", "Azad Nagar", "Patel Nagar"];

/** Usual fees for common visit types (the demo shows them in Settings). */
const FEE_GUESS: [RegExp, number][] = [
  [/consult|assessment|opd/i, 500],
  [/follow|review|repeat|report/i, 300],
  [/session|therapy|physio/i, 600],
  [/procedure|filling|scan|ecg|eye test|test|cleaning/i, 800],
  [/vaccin|injection|nebul|dressing|bp|plaster|growth|check/i, 200],
  [/admission/i, 2000],
  [/collection/i, 150],
];
const feeFor = (name: string) => FEE_GUESS.find(([re]) => re.test(name))?.[1] ?? 300;

const pad = (n: number, w = 2) => String(n).padStart(w, "0");
const weekday = (day: string) => new Date(`${day}T12:00:00Z`).getUTCDay();

export function buildDemoPractice(input: DemoPracticeInput): DemoPracticeData {
  // Seeded by the practice only: the same patients every day, with dates moving along with today.
  const rand = seeded(input.practice);
  const pick = <T,>(list: readonly T[]) => list[Math.floor(rand() * list.length)]!;
  const visitTypes = defaultVisitTypes({ slug: input.slug ?? null, hospital: input.hospital ?? false }).map((t) => ({ name: t.name, fee: t.fee ?? feeFor(t.name) }));
  const doctors = input.doctors ?? [];
  const patients: DemoPatient[] = [];
  const visits: DemoVisit[] = [];
  let seq = 1;

  const newPatient = (): DemoPatient => {
    const female = rand() < 0.52;
    const first = female ? pick(FEMALE) : pick(MALE);
    const child = rand() < 0.14;
    const p: DemoPatient = {
      id: `dp${seq++}`,
      no: patients.length + 1,
      name: `${first} ${pick(SURNAMES)}`,
      age: child ? 1 + Math.floor(rand() * 13) : 18 + Math.floor(rand() * 60),
      gender: female ? "female" : "male",
      address: pick(AREAS),
      phone: `9${pad(Math.floor(rand() * 1e9), 9)}`,
    };
    patients.push(p);
    return p;
  };

  // Types weighted towards the first two (consultation, follow-up).
  const typeFor = () => {
    const r = rand();
    if (r < 0.45 || visitTypes.length < 2) return visitTypes[0]!;
    if (r < 0.78) return visitTypes[1]!;
    return visitTypes[2 + Math.floor(rand() * Math.max(1, visitTypes.length - 2))] ?? visitTypes[0]!;
  };
  const mode = (): PaymentMode => {
    const r = rand();
    return r < 0.55 ? "cash" : r < 0.93 ? "upi" : "card";
  };
  const DAYS = 120;

  for (let back = DAYS; back >= -1; back--) {
    const day = addDays(input.today, -back);
    if (weekday(day) === 0 && back !== 0) continue; // Sundays closed (today always open, for the demo)
    const isToday = back === 0;
    const future = back < 0;
    const count = future ? 2 : isToday ? 13 : 5 + Math.floor(rand() * 9);
    const checkedToday = 7;
    for (let t = 1; t <= count; t++) {
      const old = patients.length > 15 && rand() < 0.55;
      const p = old ? patients[Math.floor(rand() * patients.length)]! : newPatient();
      const vt = typeFor();
      const online = future || (isToday ? [4, 9, 12].includes(t) : rand() < 0.12);
      let status: AppointmentStatus = "checked";
      if (future) status = "waiting";
      else if (isToday) status = t <= checkedToday ? "checked" : "waiting";
      else if (rand() < 0.04) status = "cancelled";
      const fee = vt.fee ?? 0;
      const payments: PaymentRow[] = [];
      if (status === "checked" && fee > 0) {
        const partial = !isToday && rand() < 0.06;
        const amount = partial ? Math.round(fee / 2 / 50) * 50 : fee;
        if (amount > 0) payments.push({ id: `pay${seq++}`, amount, mode: mode(), day, by: input.name });
      }
      const hour = 9 + Math.floor((t - 1) / 2);
      visits.push({
        id: `dv${seq++}`,
        patientId: p.id,
        day,
        token: t,
        type: vt.name,
        ...(doctors.length ? { doctorName: doctors[(t + back) % doctors.length]! } : {}),
        ...(online ? { preferredTime: hour < 12 ? "Morning" : "Evening" } : {}),
        status,
        source: online ? "online" : "desk",
        fee: status === "cancelled" ? 0 : fee,
        paid: payments.reduce((n, x) => n + x.amount, 0),
        payments,
        ...(online ? {} : { createdBy: t % 3 === 0 ? input.name : "Reception" }),
        createdAt: `${day}T${pad(hour - 5)}:${pad((t * 7) % 60)}:00.000Z`,
      });
    }
  }

  const deskName = (first: string) => `${first.toLowerCase()}.${input.practice.split(":").pop()!.split("-")[0]}`.slice(0, 32);
  return {
    practice: input.practice,
    name: input.name,
    doctors,
    visitTypes,
    deskFees: false,
    patients,
    visits,
    desk: [
      { id: "dd1", name: "Sunita Verma", loginName: deskName("sunita"), createdAt: `${addDays(input.today, -90)}T05:00:00.000Z`, lastLoginAt: `${input.today}T03:40:00.000Z`, password: "demo-pass-1" },
      { id: "dd2", name: "Imran Khan", loginName: deskName("imran"), createdAt: `${addDays(input.today, -30)}T05:00:00.000Z`, lastLoginAt: `${addDays(input.today, -1)}T12:10:00.000Z`, password: "demo-pass-2" },
    ],
    seq,
  };
}

// ---------------------------------------------------------------------------
// Reading
// ---------------------------------------------------------------------------

function patientRow(d: DemoPracticeData, p: DemoPatient): PatientRow {
  const mine = d.visits.filter((v) => v.patientId === p.id);
  const last = mine.reduce<string | undefined>((m, v) => (!m || v.day > m ? v.day : m), undefined);
  return {
    id: p.id,
    no: p.no,
    name: p.name,
    ...(p.age !== undefined ? { age: p.age } : {}),
    ...(p.gender ? { gender: p.gender } : {}),
    ...(p.address ? { address: p.address } : {}),
    ...(p.phone ? { phone: p.phone } : {}),
    visits: mine.length,
    ...(last ? { lastVisitDay: last } : {}),
  };
}

function queueRow(d: DemoPracticeData, v: DemoVisit, patient?: PatientRow): QueueRow {
  const p = patient ?? (d.patients.find((x) => x.id === v.patientId) ? patientRow(d, d.patients.find((x) => x.id === v.patientId)!) : { id: v.patientId, no: 0, name: "(removed)", visits: 0 });
  return {
    id: v.id,
    token: v.token,
    day: v.day,
    ...(v.type ? { type: v.type } : {}),
    ...(v.doctorName ? { doctorName: v.doctorName } : {}),
    ...(v.preferredTime ? { preferredTime: v.preferredTime } : {}),
    status: v.status,
    source: v.source,
    fee: v.fee,
    paid: v.paid,
    balance: Math.max(0, v.fee - v.paid),
    payments: v.payments.map((x) => ({ ...x })),
    ...(v.createdBy ? { createdBy: v.createdBy } : {}),
    createdAt: v.createdAt,
    patient: p,
  };
}

export function demoQueue(d: DemoPracticeData, day: string): QueueRow[] {
  return d.visits
    .filter((v) => v.day === day)
    .sort((a, b) => a.token - b.token)
    .map((v) => queueRow(d, v));
}

export function demoDayStats(d: DemoPracticeData, day: string) {
  const live = d.visits.filter((v) => v.day === day && v.status !== "cancelled");
  return {
    total: live.length,
    waiting: live.filter((v) => v.status === "waiting").length,
    checked: live.filter((v) => v.status === "checked").length,
    online: live.filter((v) => v.source === "online").length,
    fees: live.reduce((n, v) => n + v.fee, 0),
    collected: d.visits.reduce((n, v) => n + v.payments.filter((p) => p.day === day).reduce((m, p) => m + p.amount, 0), 0),
  };
}

/** Same matching as the server: patient number, any part of the mobile, or names starting with the words typed. */
export function demoSearch(d: DemoPracticeData, raw: string): PatientRow[] {
  const q = raw.trim().toLowerCase().slice(0, 60);
  const rows = d.patients.map((p) => patientRow(d, p));
  const byRecent = (a: PatientRow, b: PatientRow) => (b.lastVisitDay ?? "").localeCompare(a.lastVisitDay ?? "") || b.no - a.no;
  if (!q) return rows.sort(byRecent).slice(0, LIMITS.searchResults);
  const digits = q.replace(/[\s+-]/g, "");
  const no = /^p-?\s*(\d{1,7})$/.exec(q)?.[1] ?? (/^\d{1,5}$/.test(q) ? q : undefined);
  const phone = /^\d{3,12}$/.test(digits) ? digits.replace(/^(91|0)(?=\d{10}$)/, "") : undefined;
  const words = /[a-z]/.test(q) ? q.split(/\s+/) : [];
  if (!no && !phone && !words.length) return [];
  const nameHit = (name: string) => {
    const parts = name.toLowerCase().split(/\s+/);
    let i = 0;
    return words.every((w) => {
      while (i < parts.length && !parts[i]!.startsWith(w)) i++;
      return i++ < parts.length;
    });
  };
  return rows
    .filter((r) => (no && r.no === Number(no)) || (phone && r.phone?.includes(phone)) || (words.length > 0 && nameHit(r.name)))
    .sort(byRecent)
    .slice(0, LIMITS.searchResults);
}

export function demoHistory(d: DemoPracticeData, patientId: string): { patient: PatientRow; visits: QueueRow[] } | null {
  const p = d.patients.find((x) => x.id === patientId);
  if (!p) return null;
  const row = patientRow(d, p);
  const visits = d.visits
    .filter((v) => v.patientId === p.id)
    .sort((a, b) => b.day.localeCompare(a.day) || b.token - a.token)
    .map((v) => queueRow(d, v, row));
  return { patient: row, visits };
}

/** The Transactions page's ?period=&value= (same rules as normalizePeriod in reports.ts, which is server-only). */
export function normalizeDemoPeriod(period: string | undefined, value: string | undefined, today: string): { period: TransactionsData["period"]; value: string } {
  if (period === "month") return { period, value: value && /^\d{4}-\d{2}$/.test(value) ? value : today.slice(0, 7) };
  if (period === "year") return { period, value: value && /^\d{4}$/.test(value) ? value : today.slice(0, 4) };
  if (period === "all") return { period, value: "all" };
  return { period: "day", value: value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : today };
}

const empty = (key: string): TotalsRow => ({ key, visits: 0, patients: 0, fees: 0, balance: 0, collected: 0 });
const BUCKET = { day: 10, month: 10, year: 7, all: 4 } as const;

function inRange(period: TransactionsData["period"], value: string, day: string) {
  if (period === "all") return true;
  return day.startsWith(value);
}

export function demoTransactions(d: DemoPracticeData, period: TransactionsData["period"], value: string): TransactionsData {
  const len = BUCKET[period];
  const visits = d.visits.filter((v) => v.status !== "cancelled" && inRange(period, value, v.day));
  const pays = d.visits.flatMap((v) => v.payments).filter((p) => inRange(period, value, p.day));
  const sum = (key: string, vs: DemoVisit[], ps: PaymentRow[]): TotalsRow => {
    const fees = vs.reduce((n, v) => n + v.fee, 0);
    const paid = vs.reduce((n, v) => n + v.paid, 0);
    return { key, visits: vs.length, patients: new Set(vs.map((v) => v.patientId)).size, fees, balance: Math.max(0, fees - paid), collected: ps.reduce((n, p) => n + p.amount, 0) };
  };
  let keys: string[] = [];
  if (period === "month") keys = Array.from({ length: daysInMonth(value) }, (_, i) => `${value}-${pad(i + 1)}`);
  else if (period === "year") keys = Array.from({ length: 12 }, (_, i) => addMonths(`${value}-01`, i));
  else if (period === "all") keys = [...new Set([...visits.map((v) => v.day.slice(0, len)), ...pays.map((p) => p.day.slice(0, len))])].sort();
  const series = keys.map((key) => {
    const s = sum(key, visits.filter((v) => v.day.slice(0, len) === key), pays.filter((p) => p.day.slice(0, len) === key));
    return s.visits || s.collected ? s : empty(key);
  });
  const types = new Map<string, { visits: number; fees: number }>();
  for (const v of visits) {
    const t = types.get(v.type || "Not set") ?? { visits: 0, fees: 0 };
    t.visits++;
    t.fees += v.fee;
    types.set(v.type || "Not set", t);
  }
  return {
    period,
    value,
    totals: sum(value, visits, pays),
    series,
    byMode: PAYMENT_MODES.map((mode) => ({ mode, amount: pays.filter((p) => p.mode === mode).reduce((n, p) => n + p.amount, 0) })).filter((m) => m.amount > 0),
    byType: [...types.entries()].map(([type, t]) => ({ type, ...t })).sort((a, b) => b.visits - a.visits).slice(0, 25),
  };
}

export function demoDues(d: DemoPracticeData, limit = 50): { rows: DueRow[]; total: number; count: number } {
  const due = d.visits.filter((v) => v.status !== "cancelled" && v.fee > v.paid).sort((a, b) => b.day.localeCompare(a.day) || b.token - a.token);
  return {
    rows: due.slice(0, limit).map((v) => {
      const p = d.patients.find((x) => x.id === v.patientId);
      return {
        id: v.id,
        day: v.day,
        token: v.token,
        patient: { id: v.patientId, no: p?.no ?? 0, name: p?.name ?? "(removed)", ...(p?.phone ? { phone: p.phone } : {}) },
        ...(v.type ? { type: v.type } : {}),
        fee: v.fee,
        paid: v.paid,
        balance: v.fee - v.paid,
      };
    }),
    total: due.reduce((n, v) => n + v.fee - v.paid, 0),
    count: due.length,
  };
}

export function demoOldestDay(d: DemoPracticeData): string | null {
  return d.visits.reduce<string | null>((m, v) => (!m || v.day < m ? v.day : m), null);
}

// ---------------------------------------------------------------------------
// Changes (each returns a new data object; the caller keeps it in state)
// ---------------------------------------------------------------------------

type Role = "owner" | "desk";
type PatientInput = { name: string; age?: number; gender?: PatientGender; address?: string; phone?: string };

const clone = (d: DemoPracticeData): DemoPracticeData => ({ ...d, patients: [...d.patients], visits: [...d.visits], desk: [...d.desk], visitTypes: [...d.visitTypes] });

function visitOf(d: DemoPracticeData, id: string): DemoVisit {
  const v = d.visits.find((x) => x.id === id);
  if (!v) throw new DemoError("This entry was removed. Refresh the list.");
  return v;
}

function assertCheckedChangeable(v: DemoVisit, role: Role, today: string, what: string) {
  if (v.status !== "checked") return;
  if (role !== "owner") throw new DemoError(`A checked patient can't be ${what} by the reception. Ask the doctor.`);
  if (!checkedChangeOpen(v.day, today)) throw new DemoError(`A checked patient can't be ${what} more than ${CHECKED_CHANGE_DAYS} days after the visit.`);
}

const patientFields = (p: PatientInput) => ({
  name: p.name,
  ...(p.age !== undefined ? { age: p.age } : {}),
  ...(p.gender ? { gender: p.gender } : {}),
  ...(p.address ? { address: p.address } : {}),
  ...(p.phone ? { phone: p.phone } : {}),
});

export function demoUpdatePatient(d0: DemoPracticeData, id: string, input: PatientInput): { data: DemoPracticeData; row: PatientRow } {
  const d = clone(d0);
  const i = d.patients.findIndex((p) => p.id === id);
  if (i < 0) throw new DemoError("Patient not found.");
  d.patients[i] = { id, no: d.patients[i]!.no, ...patientFields(input) };
  return { data: d, row: patientRow(d, d.patients[i]!) };
}

export function demoAddVisit(
  d0: DemoPracticeData,
  v: { patientId?: string; patient: PatientInput; day: string; type?: string; doctorName?: string; fee?: number; paidNow?: number; mode?: PaymentMode },
  opts: { today: string; by: string },
): { data: DemoPracticeData; row: QueueRow } {
  if (v.day < opts.today) throw new DemoError("Pick today or a later date.");
  let d = clone(d0);
  let patientId = v.patientId;
  if (patientId) d = demoUpdatePatient(d, patientId, v.patient).data;
  else {
    patientId = `dp${d.seq++}`;
    d.patients.push({ id: patientId, no: d.patients.reduce((m, p) => Math.max(m, p.no), 0) + 1, ...patientFields(v.patient) });
  }
  const fee = v.fee ?? 0;
  const pay = v.paidNow && v.paidNow > 0 ? Math.min(v.paidNow, fee) : 0;
  const visit: DemoVisit = {
    id: `dv${d.seq++}`,
    patientId,
    day: v.day,
    token: d.visits.filter((x) => x.day === v.day).reduce((m, x) => Math.max(m, x.token), 0) + 1,
    ...(v.type ? { type: v.type } : {}),
    ...(v.doctorName ? { doctorName: v.doctorName } : {}),
    status: "waiting",
    source: "desk",
    fee,
    paid: pay,
    payments: pay > 0 ? [{ id: `pay${d.seq++}`, amount: pay, mode: v.mode ?? "cash", day: opts.today, by: opts.by }] : [],
    createdBy: opts.by,
    createdAt: new Date().toISOString(),
  };
  d.visits.push(visit);
  return { data: d, row: queueRow(d, visit) };
}

function replaceVisit(d0: DemoPracticeData, id: string, patch: (v: DemoVisit) => DemoVisit): { data: DemoPracticeData; row: QueueRow } {
  const d = clone(d0);
  const i = d.visits.findIndex((x) => x.id === id);
  if (i < 0) throw new DemoError("This entry was removed. Refresh the list.");
  d.visits[i] = patch(d.visits[i]!);
  return { data: d, row: queueRow(d, d.visits[i]!) };
}

export function demoSetStatus(d: DemoPracticeData, id: string, status: AppointmentStatus, role: Role, today: string) {
  const cur = visitOf(d, id);
  if (status !== "checked") assertCheckedChangeable(cur, role, today, status === "cancelled" ? "cancelled" : "marked not checked");
  return replaceVisit(d, id, (v) => ({ ...v, status }));
}

export function demoRemoveVisit(d0: DemoPracticeData, id: string, role: Role, today: string): DemoPracticeData {
  const cur = visitOf(d0, id);
  assertCheckedChangeable(cur, role, today, "removed");
  if (cur.paid > 0) throw new DemoError("A payment is recorded on this visit. Remove the payment first, or mark it cancelled.");
  const d = clone(d0);
  d.visits = d.visits.filter((v) => v.id !== id);
  return d;
}

export function demoUpdateVisit(d: DemoPracticeData, id: string, patch: { type?: string; doctorName?: string; fee?: number }) {
  const cur = visitOf(d, id);
  if (patch.fee !== undefined && patch.fee < cur.paid) throw new DemoError(`The fee can't be less than what was already paid (₹${cur.paid}).`);
  return replaceVisit(d, id, (v) => {
    const next = { ...v };
    if ("type" in patch) {
      if (patch.type) next.type = patch.type;
      else delete next.type;
    }
    if ("doctorName" in patch) {
      if (patch.doctorName) next.doctorName = patch.doctorName;
      else delete next.doctorName;
    }
    if (patch.fee !== undefined) next.fee = patch.fee;
    return next;
  });
}

export function demoAddPayment(d: DemoPracticeData, id: string, amount: number, mode: PaymentMode, opts: { today: string; by: string }) {
  if (!Number.isInteger(amount) || amount <= 0) throw new DemoError("Enter the amount received.");
  const cur = visitOf(d, id);
  if (cur.paid + amount > cur.fee) throw new DemoError(`Only ₹${Math.max(0, cur.fee - cur.paid)} is due on this visit.`);
  return replaceVisit(d, id, (v) => ({
    ...v,
    paid: v.paid + amount,
    payments: [...v.payments, { id: `pay-${id}-${Date.now()}`, amount, mode, day: opts.today, by: opts.by }],
  }));
}

export function demoRemovePayment(d: DemoPracticeData, id: string, paymentId: string) {
  const cur = visitOf(d, id);
  const pay = cur.payments.find((p) => p.id === paymentId);
  if (!pay) throw new DemoError("That payment was already removed.");
  return replaceVisit(d, id, (v) => ({ ...v, paid: v.paid - pay.amount, payments: v.payments.filter((p) => p.id !== paymentId) }));
}
