import mongoose, { Schema, type Model, type Types } from "mongoose";
import { APPOINTMENT_SOURCES, APPOINTMENT_STATUSES, LIMITS, PAYMENT_MODES, type AppointmentSource, type AppointmentStatus, type PaymentMode } from "@/lib/appointments/constants";

/**
 * One visit in a practice's daily queue: who (Patient), which day and token,
 * what for (a visit type name, e.g. "Follow-up"), whether the doctor has
 * checked the patient, and the fee with its payments. No medical details.
 *
 * Payments are kept as entries so a balance paid on a later day counts as
 * that day's income. `paid` is their sum, kept for quick totals.
 */
export interface AppointmentPayment {
  _id: Types.ObjectId;
  amount: number;
  mode: PaymentMode;
  /** IST day the money was received. */
  day: string;
  at: Date;
  by?: string;
}

export interface AppointmentDoc {
  _id: Types.ObjectId;
  practice: string;
  patientId: Types.ObjectId;
  /** IST day of the visit, "YYYY-MM-DD". */
  day: string;
  /** Queue number for the day, from 1. */
  token: number;
  type?: string;
  /** Clinics and hospitals with several doctors: who the patient sees. */
  doctorName?: string;
  /** Online requests: the time of day the patient asked for. */
  preferredTime?: string;
  status: AppointmentStatus;
  checkedAt?: Date;
  source: AppointmentSource;
  inquiryId?: Types.ObjectId;
  fee: number;
  paid: number;
  payments: AppointmentPayment[];
  createdBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<AppointmentPayment>({
  amount: { type: Number, required: true, min: 1, max: LIMITS.feeMax },
  mode: { type: String, enum: PAYMENT_MODES, default: "cash" },
  day: { type: String, required: true, maxlength: 10 },
  at: { type: Date, default: Date.now },
  by: { type: String, trim: true, maxlength: 80 },
});

const appointmentSchema = new Schema<AppointmentDoc>(
  {
    practice: { type: String, required: true, maxlength: 40 },
    patientId: { type: Schema.Types.ObjectId, ref: "Patient", required: true },
    day: { type: String, required: true, maxlength: 10 },
    token: { type: Number, required: true, min: 1 },
    type: { type: String, trim: true, maxlength: LIMITS.visitTypeName },
    doctorName: { type: String, trim: true, maxlength: 120 },
    preferredTime: { type: String, trim: true, maxlength: 20 },
    status: { type: String, enum: APPOINTMENT_STATUSES, default: "waiting" },
    checkedAt: { type: Date },
    source: { type: String, enum: APPOINTMENT_SOURCES, default: "desk" },
    inquiryId: { type: Schema.Types.ObjectId, ref: "Inquiry" },
    fee: { type: Number, default: 0, min: 0, max: LIMITS.feeMax },
    paid: { type: Number, default: 0, min: 0 },
    payments: { type: [paymentSchema], default: [] },
    createdBy: { type: String, trim: true, maxlength: 80 },
  },
  { timestamps: true },
);

appointmentSchema.index({ practice: 1, day: 1, token: 1 }, { unique: true });
appointmentSchema.index({ practice: 1, patientId: 1, day: -1 });
appointmentSchema.index({ practice: 1, "payments.day": 1 });
appointmentSchema.index({ inquiryId: 1 }, { unique: true, partialFilterExpression: { inquiryId: { $exists: true } } });

export const Appointment: Model<AppointmentDoc> =
  (mongoose.models.Appointment as Model<AppointmentDoc>) || mongoose.model<AppointmentDoc>("Appointment", appointmentSchema);
