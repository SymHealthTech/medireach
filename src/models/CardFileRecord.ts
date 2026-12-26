import mongoose, { Schema, type Model } from "mongoose";

/**
 * Where a drawn visiting-card file is kept (src/lib/cards/store.ts). One
 * document per owner and file, e.g. "production/doctor-<id>/phone.png",
 * overwritten when the card changes, so storage stays at four files per site.
 * `key` is the hash of the card's data and the card-design fingerprint: the
 * stored file is used only while it matches.
 */
export interface CardFileRecordDoc {
  _id: string;
  key: string;
  url: string;
  bytes: number;
  updatedAt: Date;
}

const cardFileRecordSchema = new Schema<CardFileRecordDoc>(
  {
    _id: { type: String, required: true },
    key: { type: String, required: true },
    url: { type: String, required: true },
    bytes: { type: Number, required: true },
  },
  { timestamps: { createdAt: false, updatedAt: true }, versionKey: false, collection: "cardfiles" },
);

export const CardFileRecord: Model<CardFileRecordDoc> =
  (mongoose.models.CardFileRecord as Model<CardFileRecordDoc>) ||
  mongoose.model<CardFileRecordDoc>("CardFileRecord", cardFileRecordSchema);
