import { PHOTO_DESCRIPTION_MAX } from "@/lib/procedures";
import { Schema } from "mongoose";

/** Sub-schemas shared by DoctorProfile and Establishment. */

export const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

export interface ImageRef {
  publicId: string;
  url: string;
  alt?: string;
}

export interface TimeSlot {
  open: string; // "HH:mm"
  close: string; // "HH:mm"
}

export interface DayTimings {
  day: number; // 0 = Sunday … 6 = Saturday
  slots: TimeSlot[];
}

/** `description` (clinics and hospitals): with a caption it puts the photo in "Treatments and procedures" (lib/procedures.ts). */
export type GalleryItem = ImageRef & { caption: string; description?: string };

export const imageSchema = new Schema<ImageRef>(
  {
    publicId: { type: String, required: true },
    url: { type: String, required: true },
    alt: { type: String, trim: true },
  },
  { _id: false },
);

export const slotSchema = new Schema<TimeSlot>(
  {
    open: { type: String, required: true, match: HHMM },
    close: { type: String, required: true, match: HHMM },
  },
  { _id: false },
);

export const dayTimingsSchema = new Schema<DayTimings>(
  {
    day: { type: Number, required: true, min: 0, max: 6 },
    slots: { type: [slotSchema], default: [] },
  },
  { _id: false },
);

export const galleryItemSchema = new Schema<GalleryItem>(
  {
    publicId: { type: String, required: true },
    url: { type: String, required: true },
    caption: { type: String, default: "", trim: true },
    description: { type: String, trim: true, maxlength: PHOTO_DESCRIPTION_MAX },
    alt: { type: String, trim: true },
  },
  { _id: false },
);

/** A stock photo of a website design replaced by the customer's own (templates/design-photos.ts). */
export interface DesignPhotoRef {
  design: string;
  slot: string;
  publicId: string;
  url: string;
}

export const designPhotoSchema = new Schema<DesignPhotoRef>(
  {
    design: { type: String, required: true, trim: true },
    slot: { type: String, required: true, trim: true },
    publicId: { type: String, required: true },
    url: { type: String, required: true },
  },
  { _id: false },
);

export const geoSchema = new Schema(
  { lat: { type: Number, min: -90, max: 90 }, lng: { type: Number, min: -180, max: 180 } },
  { _id: false },
);

export const complianceIssueSchema = new Schema({ field: String, phrase: String }, { _id: false });

export const currentYear = () => new Date().getFullYear();

/** Only for partial unique indexes on optional string keys (drafts may not have them yet). */
export const hasString = (field: string) => ({ partialFilterExpression: { [field]: { $type: "string" } } });

/** A DNS record the domain provider must have (`DnsRecord` in lib/domains/shared.ts). */
const dnsRecordSchema = new Schema({ type: { type: String, required: true }, name: { type: String, required: true }, value: { type: String, required: true } }, { _id: false });

/**
 * The own-domain add-on (drshah.in). `status` is the add-on as sold
 * (requested → active → expired); `connectedAt` is set once the connection
 * check saw the domain serve this site. The domain is the website address only
 * while it is active and connected (`liveDomain` in lib/site.ts).
 */
export interface OwnDomainDoc {
  name: string;
  status: "requested" | "active" | "expired";
  cost?: number;
  renewalDate?: Date;
  connectedAt?: Date;
  check?: { state: "connected" | "pending" | "error"; message: string; at: Date; records: { type: "A" | "CNAME" | "TXT"; name: string; value: string }[] };
}

export function ownDomainSchema(statuses: readonly string[]) {
  return new Schema(
    {
      name: { type: String, required: true, lowercase: true, trim: true },
      status: { type: String, enum: statuses, default: "requested" },
      cost: { type: Number, min: 0 },
      renewalDate: { type: Date },
      connectedAt: { type: Date },
      check: {
        type: new Schema(
          {
            state: { type: String, enum: ["connected", "pending", "error"], required: true },
            message: { type: String, default: "" },
            at: { type: Date, required: true },
            records: { type: [dnsRecordSchema], default: [] },
          },
          { _id: false },
        ),
        default: undefined,
      },
    },
    { _id: false },
  );
}
