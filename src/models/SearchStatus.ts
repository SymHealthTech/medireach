import mongoose, { Schema, type Model } from "mongoose";

/**
 * What Google Search Console last said about one website (lib/google/index-status.ts),
 * keyed on its address. Kept apart from the doctor or clinic, so a check never
 * touches their page, cards or caches. Safe to empty: it fills up again.
 */
export interface SearchStatusDoc {
  _id: string;
  indexed: boolean;
  coverage: string;
  lastCrawl?: Date;
  link?: string;
  checkedAt: Date;
}

const searchStatusSchema = new Schema<SearchStatusDoc>(
  {
    _id: { type: String, required: true },
    indexed: { type: Boolean, required: true },
    coverage: { type: String, required: true },
    lastCrawl: { type: Date },
    link: { type: String },
    checkedAt: { type: Date, required: true },
  },
  { versionKey: false, collection: "searchstatuses" },
);

export const SearchStatus: Model<SearchStatusDoc> =
  (mongoose.models.SearchStatus as Model<SearchStatusDoc>) || mongoose.model<SearchStatusDoc>("SearchStatus", searchStatusSchema);
