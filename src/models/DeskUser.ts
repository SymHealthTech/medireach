import mongoose, { Schema, type Model, type Types } from "mongoose";

/**
 * A receptionist login, created by the doctor (or clinic/hospital owner) for
 * one practice. Receptionists see only the appointment queue and patient
 * search of that practice. `loginName` is unique across MediReach.
 * `sessionVersion` goes up on every password change, which ends their
 * open sessions; deleting the login ends them too.
 */
export interface DeskUserDoc {
  _id: Types.ObjectId;
  practice: string;
  name: string;
  loginName: string;
  passwordHash: string;
  sessionVersion: number;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const schema = new Schema<DeskUserDoc>(
  {
    practice: { type: String, required: true, maxlength: 40 },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    loginName: { type: String, required: true, trim: true, lowercase: true, maxlength: 32 },
    passwordHash: { type: String, required: true, select: false },
    sessionVersion: { type: Number, default: 1 },
    lastLoginAt: { type: Date },
  },
  { timestamps: true },
);

schema.index({ loginName: 1 }, { unique: true });
schema.index({ practice: 1 });

export const DeskUser: Model<DeskUserDoc> = (mongoose.models.DeskUser as Model<DeskUserDoc>) || mongoose.model<DeskUserDoc>("DeskUser", schema);
