import mongoose, { Schema, type Model, type Types } from "mongoose";
import { LIMITS, PATIENT_GENDERS, type PatientGender } from "@/lib/appointments/constants";

/**
 * A patient of one practice (a doctor's or a clinic's/hospital's appointment
 * system). Only what the front desk needs: name, age, gender, a short
 * address and mobile. No medical information, ever.
 *
 * `practice` is "d:<DoctorProfile id>" or "s:<Establishment id>".
 * Deleted by the patient-data job once their last visit is older than
 * RETENTION_YEARS (after the practice has been emailed a copy).
 */
export interface PatientDoc {
  _id: Types.ObjectId;
  practice: string;
  /** Per-practice number, shown as P-0001. */
  no: number;
  name: string;
  /** Lower-cased name, for search. */
  nameKey: string;
  age?: number;
  /** When the age was given, so it can be shown as today's age later. */
  ageAt?: Date;
  gender?: PatientGender;
  address?: string;
  phone?: string;
  /** IST day of the latest visit ("YYYY-MM-DD"). */
  lastVisitDay?: string;
  visits: number;
  createdAt: Date;
  updatedAt: Date;
}

const patientSchema = new Schema<PatientDoc>(
  {
    practice: { type: String, required: true, maxlength: 40 },
    no: { type: Number, required: true },
    name: { type: String, required: true, trim: true, maxlength: LIMITS.nameMax },
    nameKey: { type: String, required: true, maxlength: LIMITS.nameMax },
    age: { type: Number, min: 0, max: LIMITS.ageMax },
    ageAt: { type: Date },
    gender: { type: String, enum: PATIENT_GENDERS },
    address: { type: String, trim: true, maxlength: LIMITS.addressMax },
    phone: { type: String, trim: true, maxlength: 10 },
    lastVisitDay: { type: String, maxlength: 10 },
    visits: { type: Number, default: 0 },
  },
  { timestamps: true },
);

patientSchema.index({ practice: 1, no: 1 }, { unique: true });
patientSchema.index({ practice: 1, phone: 1 });
patientSchema.index({ practice: 1, nameKey: 1 });
patientSchema.index({ practice: 1, lastVisitDay: 1 });

export const Patient: Model<PatientDoc> = (mongoose.models.Patient as Model<PatientDoc>) || mongoose.model<PatientDoc>("Patient", patientSchema);
