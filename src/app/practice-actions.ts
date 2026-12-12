"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { audit, type AuditActor } from "@/lib/api/audit";
import { PracticeAccessError, practiceActor, type PracticeActor } from "@/lib/appointments/access";
import {
  DAY_RE,
  LIMITS,
  PAYMENT_MODES,
  feeSchema,
  istDay,
  loginNameSchema,
  passwordSchema,
  patientSchema,
  visitTypesSchema,
  type PaymentMode,
} from "@/lib/appointments/constants";
import {
  AppointmentError,
  addPayment,
  addToQueue,
  createPatient,
  patientHistory,
  queueFor,
  removePayment,
  removeVisit,
  searchPatients,
  setStatus,
  updatePatient,
  updateVisit,
} from "@/lib/appointments/service";
import type { PatientRow, QueueRow } from "@/lib/appointments/types";
import { hashPassword } from "@/lib/auth/password";
import { passwordTakenInPractice } from "@/lib/auth/owner-password";
import { connectToDatabase } from "@/lib/db";
import { DeskUser } from "@/models/DeskUser";
import { PracticeSettings } from "@/models/PracticeSettings";

/**
 * Appointment-system actions for the owner's dashboard and the receptionist
 * desk. Each one resolves who is acting from the session cookies
 * (practiceActor) and is scoped to that practice; owner-only actions refuse
 * receptionists. Errors come back as `{ error }` for the UI to show.
 */

export type Result<T = undefined> = { ok: true; data: T } | { ok: false; error: string };

async function run<T>(fn: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (e) {
    if (e instanceof PracticeAccessError || e instanceof AppointmentError) return { ok: false, error: e.message };
    if (e instanceof z.ZodError) return { ok: false, error: e.issues[0]?.message ?? "Please check the form." };
    console.error("[practice-actions]", e);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}

const auditActor = (a: PracticeActor): AuditActor => ({
  userId: a.deskId ?? a.practice.id,
  role: a.role === "desk" ? "reception" : a.practice.kind === "doctor" ? "doctor" : "owner",
  name: a.role === "desk" ? a.name : a.practice.name,
});

const str = (max: number) => z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? undefined : v), z.string().trim().max(max).optional());
const daySchema = z.string().regex(DAY_RE, "Pick a date.");
const modeSchema = z.enum(PAYMENT_MODES);

// ---------------------------------------------------------------------------
// Queue (owner and receptionists)
// ---------------------------------------------------------------------------

export async function queueAction(practice: string, day: string): Promise<Result<QueueRow[]>> {
  return run(async () => {
    const a = await practiceActor(practice);
    const rows = await queueFor(a.practice.key, daySchema.parse(day));
    return a.canFees ? rows : rows.map(hideMoney);
  });
}

/** Receptionists without fee access never receive amounts. */
function hideMoney(r: QueueRow): QueueRow {
  return { ...r, fee: 0, paid: 0, balance: 0, payments: [] };
}

const visitSchema = z.object({
  patientId: str(30),
  patient: patientSchema,
  day: daySchema,
  type: str(LIMITS.visitTypeName),
  doctorName: str(120),
  fee: feeSchema,
  paidNow: feeSchema,
  mode: modeSchema.optional(),
});

/**
 * Add a patient to a day's queue: a new patient (their details), or an old
 * one picked from search (their details are updated if changed).
 */
export async function addVisitAction(practice: string, input: z.input<typeof visitSchema>): Promise<Result<QueueRow>> {
  return run(async () => {
    const a = await practiceActor(practice);
    const v = visitSchema.parse(input);
    if (v.day < istDay()) throw new AppointmentError("Pick today or a later date.");
    const patientId = v.patientId ? (await updatePatient(a.practice.key, v.patientId, v.patient)).id : String((await createPatient(a.practice.key, v.patient))._id);
    const fee = a.canFees ? (v.fee ?? a.config.visitTypes.find((t) => t.name === v.type)?.fee) : a.config.visitTypes.find((t) => t.name === v.type)?.fee;
    const row = await addToQueue(a.practice.key, {
      patientId,
      day: v.day,
      ...(v.type ? { type: v.type } : {}),
      ...(v.doctorName ? { doctorName: v.doctorName } : {}),
      ...(fee !== undefined ? { fee } : {}),
      ...(a.canFees && v.paidNow ? { payment: { amount: v.paidNow, mode: v.mode ?? "cash" } } : {}),
      by: a.name,
    });
    return a.canFees ? row : hideMoney(row);
  });
}

export async function updatePatientAction(practice: string, patientId: string, input: z.input<typeof patientSchema>): Promise<Result<PatientRow>> {
  return run(async () => {
    const a = await practiceActor(practice);
    return updatePatient(a.practice.key, patientId, patientSchema.parse(input));
  });
}

export async function searchPatientsAction(practice: string, q: string): Promise<Result<PatientRow[]>> {
  return run(async () => {
    const a = await practiceActor(practice);
    return searchPatients(a.practice.key, String(q ?? ""));
  });
}

export async function patientHistoryAction(practice: string, patientId: string): Promise<Result<{ patient: PatientRow; visits: QueueRow[] }>> {
  return run(async () => {
    const a = await practiceActor(practice);
    const h = await patientHistory(a.practice.key, patientId);
    if (!h) throw new AppointmentError("Patient not found.");
    return a.canFees ? h : { ...h, visits: h.visits.map(hideMoney) };
  });
}

/** Checked / not checked: the doctor (owner) only. */
export async function setCheckedAction(practice: string, id: string, checked: boolean): Promise<Result<QueueRow>> {
  return run(async () => {
    const a = await practiceActor(practice, { ownerOnly: true });
    return setStatus(a.practice.key, id, checked ? "checked" : "waiting", a.role);
  });
}

export async function setCancelledAction(practice: string, id: string, cancelled: boolean): Promise<Result<QueueRow>> {
  return run(async () => {
    const a = await practiceActor(practice);
    const row = await setStatus(a.practice.key, id, cancelled ? "cancelled" : "waiting", a.role);
    return a.canFees ? row : hideMoney(row);
  });
}

export async function removeVisitAction(practice: string, id: string): Promise<Result> {
  return run(async () => {
    const a = await practiceActor(practice);
    await removeVisit(a.practice.key, id, a.role);
    return undefined;
  });
}

const visitPatch = z.object({ type: str(LIMITS.visitTypeName), doctorName: str(120), fee: feeSchema });

export async function updateVisitAction(practice: string, id: string, input: { type?: string; doctorName?: string; fee?: number | string }): Promise<Result<QueueRow>> {
  return run(async () => {
    const a = await practiceActor(practice);
    const p = visitPatch.parse(input);
    const patch: { type?: string; doctorName?: string; fee?: number } = {};
    if ("type" in input) patch.type = p.type;
    if ("doctorName" in input) patch.doctorName = p.doctorName;
    if ("fee" in input) {
      if (!a.canFees) throw new PracticeAccessError("Only the doctor can change fees.");
      patch.fee = p.fee ?? 0;
    }
    const row = await updateVisit(a.practice.key, id, patch);
    return a.canFees ? row : hideMoney(row);
  });
}

export async function addPaymentAction(practice: string, id: string, amount: number, mode: PaymentMode): Promise<Result<QueueRow>> {
  return run(async () => {
    const a = await practiceActor(practice);
    if (!a.canFees) throw new PracticeAccessError("Only the doctor can record payments.");
    return addPayment(a.practice.key, id, z.coerce.number().int().min(1).max(LIMITS.feeMax).parse(amount), modeSchema.parse(mode), a.name);
  });
}

export async function removePaymentAction(practice: string, id: string, paymentId: string): Promise<Result<QueueRow>> {
  return run(async () => {
    const a = await practiceActor(practice, { ownerOnly: true });
    const row = await removePayment(a.practice.key, id, String(paymentId));
    await audit(auditActor(a), "appointment.payment.remove", { entity: "Appointment", entityId: id });
    return row;
  });
}

// ---------------------------------------------------------------------------
// Settings (owner only)
// ---------------------------------------------------------------------------

export async function saveVisitTypesAction(practice: string, types: { name: string; fee?: number | string }[]): Promise<Result> {
  return run(async () => {
    const a = await practiceActor(practice, { ownerOnly: true });
    const list = visitTypesSchema.parse(types);
    await PracticeSettings.updateOne({ practice: a.practice.key }, { $set: { visitTypes: list } }, { upsert: true });
    await audit(auditActor(a), "appointment.types.save", { entity: "PracticeSettings", diff: { visitTypes: list.map((t) => t.name) } });
    revalidatePath("/account", "layout");
    return undefined;
  });
}

export async function setDeskFeesAction(practice: string, on: boolean): Promise<Result> {
  return run(async () => {
    const a = await practiceActor(practice, { ownerOnly: true });
    await PracticeSettings.updateOne({ practice: a.practice.key }, { $set: { deskFees: Boolean(on) } }, { upsert: true });
    await audit(auditActor(a), "appointment.deskFees", { entity: "PracticeSettings", diff: { deskFees: Boolean(on) } });
    return undefined;
  });
}

export interface DeskUserRow {
  id: string;
  name: string;
  loginName: string;
  lastLoginAt?: string;
  createdAt: string;
}

const deskUserSchema = z.object({
  name: z.string().trim().min(2, "Enter the receptionist's name.").max(80),
  loginName: loginNameSchema,
  password: passwordSchema,
});

export async function createDeskUserAction(practice: string, input: { name: string; loginName: string; password: string }): Promise<Result<DeskUserRow>> {
  return run(async () => {
    const a = await practiceActor(practice, { ownerOnly: true });
    const v = deskUserSchema.parse(input);
    await connectToDatabase();
    if ((await DeskUser.countDocuments({ practice: a.practice.key })) >= LIMITS.deskUsers) {
      throw new AppointmentError(`Up to ${LIMITS.deskUsers} receptionist logins.`);
    }
    if (await DeskUser.exists({ loginName: v.loginName })) throw new AppointmentError("This login name is taken. Try another, e.g. add your clinic's name.");
    if (await passwordTakenInPractice({ practice: a.practice.key, ownerEmail: a.practice.email, plain: v.password })) {
      throw new AppointmentError("Choose a different password: another login of yours already uses this one.");
    }
    try {
      const doc = await DeskUser.create({ practice: a.practice.key, name: v.name, loginName: v.loginName, passwordHash: await hashPassword(v.password) });
      await audit(auditActor(a), "desk.create", { entity: "DeskUser", entityId: doc._id, diff: { loginName: v.loginName } });
      return { id: String(doc._id), name: doc.name, loginName: doc.loginName, createdAt: doc.createdAt.toISOString() };
    } catch (e) {
      if ((e as { code?: number }).code === 11000) throw new AppointmentError("This login name is taken. Try another.");
      throw e;
    }
  });
}

export async function changeDeskPasswordAction(practice: string, id: string, password: string): Promise<Result> {
  return run(async () => {
    const a = await practiceActor(practice, { ownerOnly: true });
    const plain = passwordSchema.parse(password);
    await connectToDatabase();
    const user = await DeskUser.findOne({ _id: id, practice: a.practice.key }).lean();
    if (!user) throw new AppointmentError("This login was already deleted.");
    if (await passwordTakenInPractice({ practice: a.practice.key, ownerEmail: a.practice.email, plain, exceptDeskId: id })) {
      throw new AppointmentError("Choose a different password: another login of yours already uses this one.");
    }
    // A new session version logs the receptionist out everywhere.
    await DeskUser.updateOne({ _id: user._id }, { $set: { passwordHash: await hashPassword(plain) }, $inc: { sessionVersion: 1 } });
    await audit(auditActor(a), "desk.password", { entity: "DeskUser", entityId: user._id });
    return undefined;
  });
}

export async function deleteDeskUserAction(practice: string, id: string): Promise<Result> {
  return run(async () => {
    const a = await practiceActor(practice, { ownerOnly: true });
    await connectToDatabase();
    const user = await DeskUser.findOneAndDelete({ _id: id, practice: a.practice.key }).lean();
    if (user) await audit(auditActor(a), "desk.delete", { entity: "DeskUser", entityId: user._id, diff: { loginName: user.loginName } });
    return undefined;
  });
}
