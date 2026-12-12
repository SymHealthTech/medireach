import "server-only";
import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { CHECKED_CHANGE_DAYS, checkedChangeOpen, istDay, LIMITS, type AppointmentStatus, type PatientInput, type PaymentMode } from "@/lib/appointments/constants";
import type { PatientRow, QueueRow } from "@/lib/appointments/types";
import { Appointment, type AppointmentDoc } from "@/models/Appointment";
import { Patient, type PatientDoc } from "@/models/Patient";
import { DeskUser } from "@/models/DeskUser";
import { PatientDataReport } from "@/models/PatientDataReport";
import { PracticeSettings } from "@/models/PracticeSettings";

/**
 * Appointment-system data operations. Callers have already checked access
 * (lib/appointments/access.ts) and pass the practice key; every query is
 * scoped to it, so one practice can never read or change another's rows.
 */

export class AppointmentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AppointmentError";
  }
}

const YEAR_MS = 365.25 * 86_400_000;
const isDup = (e: unknown) => (e as { code?: number })?.code === 11000;
const oid = (id: string) => {
  if (!Types.ObjectId.isValid(id)) throw new AppointmentError("Not found.");
  return new Types.ObjectId(id);
};

export function toPatientRow(p: Pick<PatientDoc, "_id" | "no" | "name" | "age" | "ageAt" | "gender" | "address" | "phone" | "visits" | "lastVisitDay">, now = Date.now()): PatientRow {
  const age = typeof p.age === "number" ? p.age + (p.ageAt ? Math.max(0, Math.floor((now - new Date(p.ageAt).getTime()) / YEAR_MS)) : 0) : undefined;
  return {
    id: String(p._id),
    no: p.no,
    name: p.name,
    ...(age !== undefined ? { age: Math.min(age, LIMITS.ageMax) } : {}),
    ...(p.gender ? { gender: p.gender } : {}),
    ...(p.address ? { address: p.address } : {}),
    ...(p.phone ? { phone: p.phone } : {}),
    visits: p.visits ?? 0,
    ...(p.lastVisitDay ? { lastVisitDay: p.lastVisitDay } : {}),
  };
}

export function toQueueRow(a: AppointmentDoc, patient: PatientRow): QueueRow {
  return {
    id: String(a._id),
    token: a.token,
    day: a.day,
    ...(a.type ? { type: a.type } : {}),
    ...(a.doctorName ? { doctorName: a.doctorName } : {}),
    ...(a.preferredTime ? { preferredTime: a.preferredTime } : {}),
    status: a.status,
    source: a.source,
    fee: a.fee ?? 0,
    paid: a.paid ?? 0,
    balance: Math.max(0, (a.fee ?? 0) - (a.paid ?? 0)),
    payments: (a.payments ?? []).map((p) => ({ id: String(p._id), amount: p.amount, mode: p.mode, day: p.day, ...(p.by ? { by: p.by } : {}) })),
    ...(a.createdBy ? { createdBy: a.createdBy } : {}),
    createdAt: new Date(a.createdAt).toISOString(),
    patient,
  };
}

const patientFields = (input: PatientInput) => ({
  name: input.name,
  nameKey: input.name.toLowerCase().replace(/\s+/g, " "),
  ...(input.age !== undefined ? { age: input.age, ageAt: new Date() } : {}),
  ...(input.gender ? { gender: input.gender } : {}),
  ...(input.address ? { address: input.address } : {}),
  ...(input.phone ? { phone: input.phone } : {}),
});

// ---------------------------------------------------------------------------
// Patients
// ---------------------------------------------------------------------------

/** A new patient with the next number of this practice. */
export async function createPatient(practice: string, input: PatientInput): Promise<PatientDoc> {
  await connectToDatabase();
  for (let attempt = 0; attempt < 6; attempt++) {
    const last = await Patient.findOne({ practice }).sort({ no: -1 }).select({ no: 1 }).lean();
    try {
      const doc = await Patient.create({ practice, no: (last?.no ?? 0) + 1, visits: 0, ...patientFields(input) });
      return doc.toObject();
    } catch (e) {
      if (!isDup(e)) throw e;
    }
  }
  throw new AppointmentError("Too many people saving at once. Please try again.");
}

export async function updatePatient(practice: string, patientId: string, input: PatientInput): Promise<PatientRow> {
  await connectToDatabase();
  const unset: Record<string, 1> = {};
  if (input.age === undefined) Object.assign(unset, { age: 1, ageAt: 1 });
  if (!input.gender) unset.gender = 1;
  if (!input.address) unset.address = 1;
  if (!input.phone) unset.phone = 1;
  const doc = await Patient.findOneAndUpdate(
    { _id: oid(patientId), practice },
    { $set: patientFields(input), ...(Object.keys(unset).length ? { $unset: unset } : {}) },
    { new: true },
  ).lean();
  if (!doc) throw new AppointmentError("Patient not found.");
  return toPatientRow(doc);
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Find old patients by name (any word starting with what was typed), mobile
 * number (any part of it) or patient number ("P-12", "12").
 */
export async function searchPatients(practice: string, raw: string, limit: number = LIMITS.searchResults): Promise<PatientRow[]> {
  await connectToDatabase();
  const q = raw.trim().toLowerCase().slice(0, 60);
  if (!q) {
    const recent = await Patient.find({ practice }).sort({ lastVisitDay: -1, updatedAt: -1 }).limit(limit).lean();
    return recent.map((p) => toPatientRow(p));
  }
  const or: Record<string, unknown>[] = [];
  const digits = q.replace(/[\s+-]/g, "");
  const no = /^p-?\s*(\d{1,7})$/.exec(q)?.[1] ?? (/^\d{1,5}$/.test(q) ? q : undefined);
  if (no) or.push({ no: Number(no) });
  if (/^\d{3,12}$/.test(digits)) or.push({ phone: { $regex: escapeRe(digits.replace(/^(91|0)(?=\d{10}$)/, "")) } });
  if (/[a-z]/.test(q)) or.push({ nameKey: { $regex: `(^|\\s)${q.split(/\s+/).map(escapeRe).join(".*\\s")}` } });
  if (or.length === 0) return [];
  const found = await Patient.find({ practice, $or: or }).sort({ lastVisitDay: -1 }).limit(limit).lean();
  return found.map((p) => toPatientRow(p));
}

/** A patient and their visits (newest first). */
export async function patientHistory(practice: string, patientId: string): Promise<{ patient: PatientRow; visits: QueueRow[] } | null> {
  await connectToDatabase();
  const p = await Patient.findOne({ _id: oid(patientId), practice }).lean();
  if (!p) return null;
  const row = toPatientRow(p);
  const visits = await Appointment.find({ practice, patientId: p._id }).sort({ day: -1, token: -1 }).limit(200).lean();
  return { patient: row, visits: visits.map((v) => toQueueRow(v, row)) };
}

// ---------------------------------------------------------------------------
// Queue
// ---------------------------------------------------------------------------

/** One day's queue in token order, with each patient. */
export async function queueFor(practice: string, day: string): Promise<QueueRow[]> {
  await connectToDatabase();
  const rows = await Appointment.find({ practice, day }).sort({ token: 1 }).lean();
  const patients = await Patient.find({ practice, _id: { $in: rows.map((r) => r.patientId) } }).lean();
  const byId = new Map(patients.map((p) => [String(p._id), toPatientRow(p)]));
  return rows.map((r) => toQueueRow(r, byId.get(String(r.patientId)) ?? { id: String(r.patientId), no: 0, name: "(removed)", visits: 0 }));
}

export interface NewVisit {
  patientId: string;
  day: string;
  type?: string;
  doctorName?: string;
  preferredTime?: string;
  fee?: number;
  payment?: { amount: number; mode: PaymentMode };
  source?: "desk" | "online";
  inquiryId?: Types.ObjectId;
  by?: string;
}

/** Add a patient to a day's queue with the next token. */
export async function addToQueue(practice: string, v: NewVisit): Promise<QueueRow> {
  await connectToDatabase();
  const patient = await Patient.findOne({ _id: oid(v.patientId), practice }).lean();
  if (!patient) throw new AppointmentError("Patient not found.");
  const fee = v.fee ?? 0;
  const pay = v.payment && v.payment.amount > 0 ? Math.min(v.payment.amount, fee) : 0;
  for (let attempt = 0; attempt < 8; attempt++) {
    const last = await Appointment.findOne({ practice, day: v.day }).sort({ token: -1 }).select({ token: 1 }).lean();
    try {
      const doc = await Appointment.create({
        practice,
        patientId: patient._id,
        day: v.day,
        token: (last?.token ?? 0) + 1,
        ...(v.type ? { type: v.type } : {}),
        ...(v.doctorName ? { doctorName: v.doctorName } : {}),
        ...(v.preferredTime ? { preferredTime: v.preferredTime } : {}),
        status: "waiting",
        source: v.source ?? "desk",
        ...(v.inquiryId ? { inquiryId: v.inquiryId } : {}),
        fee,
        paid: pay,
        payments: pay > 0 ? [{ amount: pay, mode: v.payment!.mode, day: istDay(), at: new Date(), ...(v.by ? { by: v.by } : {}) }] : [],
        ...(v.by ? { createdBy: v.by } : {}),
      });
      const updated = await Patient.findOneAndUpdate({ _id: patient._id }, { $inc: { visits: 1 }, $max: { lastVisitDay: v.day } }, { new: true }).lean();
      return toQueueRow(doc.toObject(), toPatientRow(updated ?? patient));
    } catch (e) {
      // Another entry took this token (or this online request is already in the queue).
      if (!isDup(e)) throw e;
      if (v.inquiryId && (await Appointment.exists({ inquiryId: v.inquiryId }))) throw new AppointmentError("Already in the queue.");
    }
  }
  throw new AppointmentError("Too many people saving at once. Please try again.");
}

async function oneVisit(practice: string, id: string) {
  const doc = await Appointment.findOne({ _id: oid(id), practice }).lean();
  if (!doc) throw new AppointmentError("This entry was removed. Refresh the list.");
  return doc;
}

async function rowOf(doc: AppointmentDoc): Promise<QueueRow> {
  const p = await Patient.findById(doc.patientId).lean();
  return toQueueRow(doc, p ? toPatientRow(p) : { id: String(doc.patientId), no: 0, name: "(removed)", visits: 0 });
}

/** Who is changing a visit: the doctor/owner or a receptionist. */
export type QueueRole = "owner" | "desk";

/** A checked visit: receptionists never change it away from checked; the owner only for CHECKED_CHANGE_DAYS days. */
function assertCheckedChangeable(cur: { status: AppointmentStatus; day: string }, role: QueueRole, what: string) {
  if (cur.status !== "checked") return;
  if (role !== "owner") throw new AppointmentError(`A checked patient can't be ${what} by the reception. Ask the doctor.`);
  if (!checkedChangeOpen(cur.day)) throw new AppointmentError(`A checked patient can't be ${what} more than ${CHECKED_CHANGE_DAYS} days after the visit.`);
}

export async function setStatus(practice: string, id: string, status: AppointmentStatus, role: QueueRole): Promise<QueueRow> {
  await connectToDatabase();
  const cur = await oneVisit(practice, id);
  if (status !== "checked") assertCheckedChangeable(cur, role, status === "cancelled" ? "cancelled" : "marked not checked");
  const doc = await Appointment.findOneAndUpdate(
    // Same status as when we checked, so a change in between can't slip past the rule.
    { _id: cur._id, practice, status: cur.status },
    status === "checked" ? { $set: { status, checkedAt: new Date() } } : { $set: { status }, $unset: { checkedAt: 1 } },
    { new: true },
  ).lean();
  if (!doc) throw new AppointmentError("This entry was changed or removed. Refresh the list.");
  return rowOf(doc);
}

export async function updateVisit(practice: string, id: string, patch: { type?: string; doctorName?: string; fee?: number }): Promise<QueueRow> {
  await connectToDatabase();
  const current = await oneVisit(practice, id);
  const $set: Record<string, unknown> = {};
  const $unset: Record<string, 1> = {};
  if ("type" in patch) {
    if (patch.type) $set.type = patch.type;
    else $unset.type = 1;
  }
  if ("doctorName" in patch) {
    if (patch.doctorName) $set.doctorName = patch.doctorName;
    else $unset.doctorName = 1;
  }
  if (patch.fee !== undefined) {
    if (patch.fee < (current.paid ?? 0)) throw new AppointmentError(`The fee can't be less than what was already paid (₹${current.paid}).`);
    $set.fee = patch.fee;
  }
  const doc = await Appointment.findOneAndUpdate({ _id: current._id, practice }, { ...(Object.keys($set).length ? { $set } : {}), ...(Object.keys($unset).length ? { $unset } : {}) }, { new: true }).lean();
  return rowOf(doc!);
}

/** Record money received. Never more than the balance. */
export async function addPayment(practice: string, id: string, amount: number, mode: PaymentMode, by?: string): Promise<QueueRow> {
  await connectToDatabase();
  if (!Number.isInteger(amount) || amount <= 0) throw new AppointmentError("Enter the amount received.");
  const doc = await Appointment.findOneAndUpdate(
    { _id: oid(id), practice, $expr: { $lte: [{ $add: ["$paid", amount] }, "$fee"] } },
    { $inc: { paid: amount }, $push: { payments: { amount, mode, day: istDay(), at: new Date(), ...(by ? { by } : {}) } } },
    { new: true },
  ).lean();
  if (!doc) {
    const cur = await oneVisit(practice, id);
    throw new AppointmentError(`Only ₹${Math.max(0, cur.fee - cur.paid)} is due on this visit.`);
  }
  return rowOf(doc);
}

export async function removePayment(practice: string, id: string, paymentId: string): Promise<QueueRow> {
  await connectToDatabase();
  const cur = await oneVisit(practice, id);
  const pay = cur.payments.find((p) => String(p._id) === paymentId);
  if (!pay) throw new AppointmentError("That payment was already removed.");
  const doc = await Appointment.findOneAndUpdate(
    { _id: cur._id, practice, "payments._id": pay._id },
    { $pull: { payments: { _id: pay._id } }, $inc: { paid: -pay.amount } },
    { new: true },
  ).lean();
  if (!doc) throw new AppointmentError("That payment was already removed.");
  return rowOf(doc);
}

/**
 * Take an entry out of the queue completely (a mistake). Not once money was
 * taken: cancel it instead. A checked entry only by the owner, and only for
 * CHECKED_CHANGE_DAYS days after the visit.
 */
export async function removeVisit(practice: string, id: string, role: QueueRole): Promise<void> {
  await connectToDatabase();
  const cur = await oneVisit(practice, id);
  assertCheckedChangeable(cur, role, "removed");
  if ((cur.paid ?? 0) > 0) throw new AppointmentError("A payment is recorded on this visit. Remove the payment first, or mark it cancelled.");
  const { deletedCount } = await Appointment.deleteOne({ _id: cur._id, practice, status: cur.status });
  if (!deletedCount) throw new AppointmentError("This entry was changed or removed. Refresh the list.");
  const last = await Appointment.findOne({ practice, patientId: cur.patientId }).sort({ day: -1 }).select({ day: 1 }).lean();
  await Patient.updateOne({ _id: cur.patientId, practice }, { $inc: { visits: -1 }, ...(last ? { $set: { lastVisitDay: last.day } } : { $unset: { lastVisitDay: 1 } }) });
}

/** Today's figures for the overview cards. */
export async function dayStats(practice: string, day: string = istDay()) {
  await connectToDatabase();
  const [counts] = await Appointment.aggregate<{ total: number; waiting: number; checked: number; online: number; fees: number }>([
    { $match: { practice, day, status: { $ne: "cancelled" } } },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        waiting: { $sum: { $cond: [{ $eq: ["$status", "waiting"] }, 1, 0] } },
        checked: { $sum: { $cond: [{ $eq: ["$status", "checked"] }, 1, 0] } },
        online: { $sum: { $cond: [{ $eq: ["$source", "online"] }, 1, 0] } },
        fees: { $sum: "$fee" },
      },
    },
  ]);
  const [money] = await Appointment.aggregate<{ collected: number }>([
    { $match: { practice, "payments.day": day } },
    { $unwind: "$payments" },
    { $match: { "payments.day": day } },
    { $group: { _id: null, collected: { $sum: "$payments.amount" } } },
  ]);
  return { total: counts?.total ?? 0, waiting: counts?.waiting ?? 0, checked: counts?.checked ?? 0, online: counts?.online ?? 0, fees: counts?.fees ?? 0, collected: money?.collected ?? 0 };
}

// ---------------------------------------------------------------------------
// Website requests → queue
// ---------------------------------------------------------------------------

const TIME_LABEL: Record<string, string> = { morning: "Morning", afternoon: "Afternoon", evening: "Evening", any: "Any time" };

/**
 * An appointment request from the website goes straight into the queue of
 * the day the patient asked for (today when no day was given), marked
 * Online. Only the name and mobile are copied, never the message. The
 * patient is matched to an old one with the same mobile and name, else
 * created; the desk adds age and gender when they arrive. Never throws: the
 * request itself is already saved.
 */
export async function addOnlineBooking(opts: {
  practice: string;
  inquiryId: Types.ObjectId;
  name: string;
  phone: string;
  preferredDate?: Date;
  preferredTime?: string;
  doctorName?: string;
}): Promise<QueueRow | null> {
  try {
    await connectToDatabase();
    const nameKey = opts.name.trim().toLowerCase().replace(/\s+/g, " ");
    const today = istDay();
    const wanted = opts.preferredDate ? istDay(opts.preferredDate) : today;
    const day = wanted < today ? today : wanted;
    const old = await Patient.findOne({ practice: opts.practice, phone: opts.phone, nameKey }).sort({ lastVisitDay: -1 }).lean();
    const patient = old ?? (await createPatient(opts.practice, { name: opts.name.trim().slice(0, LIMITS.nameMax), phone: opts.phone }));
    return await addToQueue(opts.practice, {
      patientId: String(patient._id),
      day,
      ...(opts.preferredTime ? { preferredTime: TIME_LABEL[opts.preferredTime] ?? opts.preferredTime } : {}),
      ...(opts.doctorName ? { doctorName: opts.doctorName.slice(0, 120) } : {}),
      source: "online",
      inquiryId: opts.inquiryId,
      by: "Website",
    });
  } catch (err) {
    if (!(err instanceof AppointmentError)) console.error("[appointments] online booking not queued", err);
    return null;
  }
}

/** When a doctor or site is deleted: its whole appointment system goes too (queue, patients, logins, settings). */
export async function deletePracticeData(practice: string): Promise<void> {
  await connectToDatabase();
  await Promise.all([
    Appointment.deleteMany({ practice }),
    Patient.deleteMany({ practice }),
    DeskUser.deleteMany({ practice }),
    PracticeSettings.deleteMany({ practice }),
    PatientDataReport.deleteMany({ practice }),
  ]);
}
