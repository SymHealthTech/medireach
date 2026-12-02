import mongoose, { Schema, type Model, type Types } from "mongoose";
import { INQUIRY_RETENTION_DAYS, INQUIRY_STATUSES, INQUIRY_TIMES, type InquiryStatus, type InquiryTime } from "@/lib/inquiries";

export { INQUIRY_STATUSES, INQUIRY_TIMES, type InquiryStatus, type InquiryTime };

/**
 * Inquiry — an appointment request or question sent from the contact form on a
 * doctor's page or a clinic/hospital site. The doctor sees it in their account (/account/inquiries) and
 * gets an email. Patients' details stay private: never shown on public pages,
 * and only the owning doctor (and the team's dashboard) can read them.
 *
 * NMC: this is a contact channel only. No reviews or ratings are collected.
 *
 * Privacy: deleted automatically INQUIRY_RETENTION_DAYS after it is sent
 * (TTL index below). Super admins can open one only from /admin/requests,
 * and every opening is audit-logged.
 */

export interface InquiryDoc {
  _id: Types.ObjectId;
  /** Sent from a doctor's page… */
  doctorId?: Types.ObjectId;
  /** …or from a clinic/hospital site (exactly one of the two is set). */
  siteId?: Types.ObjectId;
  /** Site forms: the doctor the patient would like to see (as typed on the site). */
  doctorName?: string;
  name: string;
  phone: string;
  email?: string;
  /** The clinic picked on the form (DoctorProfile.clinics[]._id), with its name kept for history. */
  clinicId?: Types.ObjectId;
  clinicName?: string;
  preferredDate?: Date;
  preferredTime?: InquiryTime;
  message?: string;
  status: InquiryStatus;
  /** Private note the doctor keeps for themselves. */
  note?: string;
  /** The page it came from ("subdomain", "page", "demo"). */
  via?: string;
  emailedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const inquirySchema = new Schema<InquiryDoc>(
  {
    doctorId: { type: Schema.Types.ObjectId, ref: "DoctorProfile" },
    siteId: { type: Schema.Types.ObjectId, ref: "Establishment" },
    doctorName: { type: String, trim: true, maxlength: 120 },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    email: { type: String, trim: true, lowercase: true, maxlength: 254 },
    clinicId: { type: Schema.Types.ObjectId },
    clinicName: { type: String, trim: true, maxlength: 120 },
    preferredDate: { type: Date },
    preferredTime: { type: String, enum: INQUIRY_TIMES },
    message: { type: String, trim: true, maxlength: 1000 },
    status: { type: String, enum: INQUIRY_STATUSES, default: "new" },
    note: { type: String, trim: true, maxlength: 500 },
    via: { type: String, trim: true, maxlength: 20 },
    emailedAt: { type: Date },
  },
  { timestamps: true },
);

inquirySchema.index({ doctorId: 1, createdAt: -1 });
inquirySchema.index({ doctorId: 1, status: 1 });
inquirySchema.index({ siteId: 1, createdAt: -1 }, { partialFilterExpression: { siteId: { $exists: true } } });
// Retention: MongoDB deletes each request this long after it was sent.
inquirySchema.index({ createdAt: 1 }, { expireAfterSeconds: INQUIRY_RETENTION_DAYS * 86_400, name: "inquiry_retention_ttl" });

export const Inquiry: Model<InquiryDoc> =
  (mongoose.models.Inquiry as Model<InquiryDoc>) || mongoose.model<InquiryDoc>("Inquiry", inquirySchema);
