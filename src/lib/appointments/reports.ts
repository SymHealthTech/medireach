import "server-only";
import { connectToDatabase } from "@/lib/db";
import { addMonths, DAY_RE, daysInMonth, istDay, MONTH_RE, PAYMENT_MODES, YEAR_RE, type PaymentMode } from "@/lib/appointments/constants";
import type { DueRow, TotalsRow, TransactionsData } from "@/lib/appointments/types";
import { Appointment } from "@/models/Appointment";
import { Patient } from "@/models/Patient";

/**
 * The transactions page: patients, fees, balance and income for a day, a
 * month, a year or all time, with a breakdown one level down (days of the
 * month, months of the year, years). Income ("collected") counts money on
 * the day it was received, so an old balance paid today is today's income.
 */

export type Period = TransactionsData["period"];

export function normalizePeriod(period: string | undefined, value: string | undefined, today = istDay()): { period: Period; value: string } {
  if (period === "month") return { period, value: value && MONTH_RE.test(value) ? value : today.slice(0, 7) };
  if (period === "year") return { period, value: value && YEAR_RE.test(value) ? value : today.slice(0, 4) };
  if (period === "all") return { period, value: "all" };
  return { period: "day", value: value && DAY_RE.test(value) ? value : today };
}

/** Days matching a period: { $gte, $lte } on "YYYY-MM-DD" strings. */
function dayRange(period: Period, value: string): { $gte: string; $lte: string } | undefined {
  if (period === "day") return { $gte: value, $lte: value };
  if (period === "month") return { $gte: `${value}-01`, $lte: `${value}-31` };
  if (period === "year") return { $gte: `${value}-01-01`, $lte: `${value}-12-31` };
  return undefined;
}

/** How many characters of the day make one breakdown bucket. */
const BUCKET: Record<Period, number> = { day: 10, month: 10, year: 7, all: 4 };

const empty = (key: string): TotalsRow => ({ key, visits: 0, patients: 0, fees: 0, balance: 0, collected: 0 });

export async function transactions(practice: string, period: Period, value: string): Promise<TransactionsData> {
  await connectToDatabase();
  const range = dayRange(period, value);
  const len = BUCKET[period];
  const visitMatch = { practice, status: { $ne: "cancelled" }, ...(range ? { day: range } : {}) };

  const [visitGroups, totalsAgg, payGroups, modeGroups, typeGroups] = await Promise.all([
    Appointment.aggregate<{ _id: string; visits: number; patients: unknown[]; fees: number; paid: number }>([
      { $match: visitMatch },
      { $group: { _id: { $substrCP: ["$day", 0, len] }, visits: { $sum: 1 }, patients: { $addToSet: "$patientId" }, fees: { $sum: "$fee" }, paid: { $sum: "$paid" } } },
    ]),
    Appointment.aggregate<{ visits: number; patients: unknown[]; fees: number; paid: number }>([
      { $match: visitMatch },
      { $group: { _id: null, visits: { $sum: 1 }, patients: { $addToSet: "$patientId" }, fees: { $sum: "$fee" }, paid: { $sum: "$paid" } } },
    ]),
    Appointment.aggregate<{ _id: string; amount: number }>([
      { $match: { practice, ...(range ? { "payments.day": range } : { "payments.0": { $exists: true } }) } },
      { $unwind: "$payments" },
      ...(range ? [{ $match: { "payments.day": range } }] : []),
      { $group: { _id: { $substrCP: ["$payments.day", 0, len] }, amount: { $sum: "$payments.amount" } } },
    ]),
    Appointment.aggregate<{ _id: PaymentMode; amount: number }>([
      { $match: { practice, ...(range ? { "payments.day": range } : { "payments.0": { $exists: true } }) } },
      { $unwind: "$payments" },
      ...(range ? [{ $match: { "payments.day": range } }] : []),
      { $group: { _id: "$payments.mode", amount: { $sum: "$payments.amount" } } },
    ]),
    Appointment.aggregate<{ _id: string | null; visits: number; fees: number }>([
      { $match: visitMatch },
      { $group: { _id: "$type", visits: { $sum: 1 }, fees: { $sum: "$fee" } } },
      { $sort: { visits: -1 } },
      { $limit: 25 },
    ]),
  ]);

  const t = totalsAgg[0];
  const totals: TotalsRow = {
    key: value,
    visits: t?.visits ?? 0,
    patients: t?.patients.length ?? 0,
    fees: t?.fees ?? 0,
    balance: Math.max(0, (t?.fees ?? 0) - (t?.paid ?? 0)),
    collected: payGroups.reduce((n, g) => n + g.amount, 0),
  };

  // Breakdown rows: every day of the month / month of the year, so gaps show as zero.
  let keys: string[] = [];
  if (period === "month") keys = Array.from({ length: daysInMonth(value) }, (_, i) => `${value}-${String(i + 1).padStart(2, "0")}`);
  else if (period === "year") keys = Array.from({ length: 12 }, (_, i) => addMonths(`${value}-01`, i));
  else if (period === "all") keys = [...new Set([...visitGroups.map((g) => g._id), ...payGroups.map((g) => g._id)])].sort();
  const series = keys.map((key) => {
    const v = visitGroups.find((g) => g._id === key);
    const p = payGroups.find((g) => g._id === key);
    return {
      ...empty(key),
      ...(v ? { visits: v.visits, patients: v.patients.length, fees: v.fees, balance: Math.max(0, v.fees - v.paid) } : {}),
      collected: p?.amount ?? 0,
    };
  });

  return {
    period,
    value,
    totals,
    series,
    byMode: PAYMENT_MODES.map((mode) => ({ mode, amount: modeGroups.find((g) => g._id === mode)?.amount ?? 0 })).filter((m) => m.amount > 0),
    byType: typeGroups.map((g) => ({ type: g._id || "Not set", visits: g.visits, fees: g.fees })),
  };
}

/** Visits with money still due, oldest first, and the total due. */
export async function duesFor(practice: string, limit = 100): Promise<{ rows: DueRow[]; total: number; count: number }> {
  await connectToDatabase();
  const match = { practice, status: { $ne: "cancelled" }, $expr: { $gt: ["$fee", "$paid"] } };
  const [rows, agg] = await Promise.all([
    Appointment.find(match).sort({ day: -1, token: -1 }).limit(limit).lean(),
    Appointment.aggregate<{ total: number; count: number }>([{ $match: match }, { $group: { _id: null, total: { $sum: { $subtract: ["$fee", "$paid"] } }, count: { $sum: 1 } } }]),
  ]);
  const patients = await Patient.find({ practice, _id: { $in: rows.map((r) => r.patientId) } }).select({ no: 1, name: 1, phone: 1 }).lean();
  const byId = new Map(patients.map((p) => [String(p._id), p]));
  return {
    rows: rows.map((r) => {
      const p = byId.get(String(r.patientId));
      return {
        id: String(r._id),
        day: r.day,
        token: r.token,
        patient: { id: String(r.patientId), no: p?.no ?? 0, name: p?.name ?? "(removed)", ...(p?.phone ? { phone: p.phone } : {}) },
        ...(r.type ? { type: r.type } : {}),
        fee: r.fee,
        paid: r.paid,
        balance: r.fee - r.paid,
      };
    }),
    total: agg[0]?.total ?? 0,
    count: agg[0]?.count ?? 0,
  };
}

/** The oldest visit day kept for this practice (for the deletion warning). */
export async function oldestVisitDay(practice: string): Promise<string | null> {
  await connectToDatabase();
  const first = await Appointment.findOne({ practice }).sort({ day: 1 }).select({ day: 1 }).lean();
  return first?.day ?? null;
}
