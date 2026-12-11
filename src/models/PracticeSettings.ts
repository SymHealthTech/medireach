import mongoose, { Schema, type Model, type Types } from "mongoose";
import { LIMITS } from "@/lib/appointments/constants";

/**
 * Appointment-system settings of one practice ("d:<doctor id>" or
 * "s:<site id>"). Created on first use with the starting visit types for the
 * doctor's specialty or the clinic's type.
 */
export interface PracticeSettingsDoc {
  _id: Types.ObjectId;
  practice: string;
  visitTypes: { name: string; fee?: number }[];
  /** Receptionists may enter fees and payments (never the transactions page). */
  deskFees: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const schema = new Schema<PracticeSettingsDoc>(
  {
    practice: { type: String, required: true, unique: true, maxlength: 40 },
    visitTypes: {
      type: [
        new Schema(
          {
            name: { type: String, required: true, trim: true, maxlength: LIMITS.visitTypeName },
            fee: { type: Number, min: 0, max: LIMITS.feeMax },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    deskFees: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const PracticeSettings: Model<PracticeSettingsDoc> =
  (mongoose.models.PracticeSettings as Model<PracticeSettingsDoc>) || mongoose.model<PracticeSettingsDoc>("PracticeSettings", schema);
