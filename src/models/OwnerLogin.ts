import mongoose, { Schema, type Model, type Types } from "mongoose";

/**
 * The optional password of a doctor's or clinic/hospital owner's login email.
 * The email code login keeps working alongside it (and is how a forgotten
 * password is replaced).
 */
export interface OwnerLoginDoc {
  _id: Types.ObjectId;
  email: string;
  passwordHash: string;
  changedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const schema = new Schema<OwnerLoginDoc>(
  {
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    passwordHash: { type: String, required: true },
    changedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

schema.index({ email: 1 }, { unique: true });

export const OwnerLogin: Model<OwnerLoginDoc> = (mongoose.models.OwnerLogin as Model<OwnerLoginDoc>) || mongoose.model<OwnerLoginDoc>("OwnerLogin", schema);
