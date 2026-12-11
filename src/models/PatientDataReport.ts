import mongoose, { Schema, type Model, type Types } from "mongoose";

/**
 * Log of the patient-data emails sent to each practice, so the daily job
 * never sends one twice: the monthly Excel ("2026-11"), the yearly full copy
 * ("2026") and the final copy of a month before it is deleted ("2023-11").
 */
export const REPORT_KINDS = ["monthly", "yearly", "purge"] as const;
export type ReportKind = (typeof REPORT_KINDS)[number];

export interface PatientDataReportDoc {
  _id: Types.ObjectId;
  practice: string;
  kind: ReportKind;
  period: string;
  to?: string;
  visits: number;
  sentAt: Date;
}

const schema = new Schema<PatientDataReportDoc>({
  practice: { type: String, required: true, maxlength: 40 },
  kind: { type: String, enum: REPORT_KINDS, required: true },
  period: { type: String, required: true, maxlength: 10 },
  to: { type: String, maxlength: 254 },
  visits: { type: Number, default: 0 },
  sentAt: { type: Date, default: Date.now },
});

schema.index({ practice: 1, kind: 1, period: 1 }, { unique: true });

export const PatientDataReport: Model<PatientDataReportDoc> =
  (mongoose.models.PatientDataReport as Model<PatientDataReportDoc>) || mongoose.model<PatientDataReportDoc>("PatientDataReport", schema);
