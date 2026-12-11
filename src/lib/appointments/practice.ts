import "server-only";
import { Types } from "mongoose";
import { doctorGreetingName } from "@/lib/auth/login-link";
import { connectToDatabase } from "@/lib/db";
import { defaultVisitTypes, type VisitType } from "@/lib/appointments/constants";
import { ClinicCategory } from "@/models/ClinicCategory";
import { DoctorProfile } from "@/models/DoctorProfile";
import { Establishment } from "@/models/Establishment";
import { PracticeSettings } from "@/models/PracticeSettings";
import { Specialty } from "@/models/Specialty";

/**
 * A practice = one appointment system: a doctor's ("d:<id>") or a clinic's or
 * hospital's ("s:<id>"). One login email may own several.
 */

export type PracticeKind = "doctor" | "site";

export interface Practice {
  key: string;
  kind: PracticeKind;
  id: string;
  name: string;
  /** Clinic or hospital. */
  siteKind?: "clinic" | "hospital";
  /** The login email: monthly reports go here. */
  email?: string;
  /** Clinics/hospitals: their doctors' names, for the "Doctor" field. */
  doctors: string[];
  logoUrl?: string;
}

export const practiceKey = (kind: PracticeKind, id: unknown) => `${kind === "doctor" ? "d" : "s"}:${String(id)}`;

export function parsePracticeKey(key: unknown): { kind: PracticeKind; id: string } | null {
  if (typeof key !== "string") return null;
  const m = /^([ds]):([a-f0-9]{24})$/.exec(key);
  if (!m) return null;
  return { kind: m[1] === "d" ? "doctor" : "site", id: m[2]! };
}

/** The practice behind a key, or null when the doctor or site no longer exists. */
export async function loadPractice(key: string): Promise<Practice | null> {
  const p = parsePracticeKey(key);
  if (!p) return null;
  await connectToDatabase();
  const _id = new Types.ObjectId(p.id);
  if (p.kind === "doctor") {
    const d = await DoctorProfile.findById(_id).select({ title: 1, firstName: 1, lastName: 1, displayName: 1, ownerEmail: 1, photo: 1 }).lean();
    if (!d) return null;
    return { key, kind: "doctor", id: p.id, name: doctorGreetingName(d), ...(d.ownerEmail ? { email: d.ownerEmail } : {}), doctors: [], ...(d.photo?.url ? { logoUrl: d.photo.url } : {}) };
  }
  const s = await Establishment.findById(_id).select({ name: 1, kind: 1, ownerEmail: 1, doctors: 1, logo: 1 }).lean();
  if (!s) return null;
  const linked = s.doctors.map((x) => x.doctorProfileId).filter(Boolean);
  const profiles = linked.length
    ? await DoctorProfile.find({ _id: { $in: linked } }).select({ title: 1, firstName: 1, lastName: 1, displayName: 1 }).lean()
    : [];
  const doctors = s.doctors
    .map((x) => x.name || (x.doctorProfileId ? profiles.find((p) => String(p._id) === String(x.doctorProfileId)) : undefined))
    .map((x) => (typeof x === "string" ? x : x ? doctorGreetingName(x) : ""))
    .filter(Boolean);
  return {
    key,
    kind: "site",
    id: p.id,
    name: s.name,
    siteKind: s.kind === "hospital" ? "hospital" : "clinic",
    ...(s.ownerEmail ? { email: s.ownerEmail } : {}),
    doctors: [...new Set(doctors)],
    ...(s.logo?.url ? { logoUrl: s.logo.url } : {}),
  };
}

/** The starting visit types for this practice's specialty or clinic type. */
async function startingTypes(key: string): Promise<VisitType[]> {
  const p = parsePracticeKey(key)!;
  if (p.kind === "doctor") {
    const d = await DoctorProfile.findById(p.id).select({ primarySpecialtyId: 1 }).lean();
    const spec = d?.primarySpecialtyId ? await Specialty.findById(d.primarySpecialtyId).select({ slug: 1 }).lean() : null;
    return defaultVisitTypes({ slug: spec?.slug });
  }
  const s = await Establishment.findById(p.id).select({ kind: 1, categoryId: 1 }).lean();
  const cat = s?.categoryId ? await ClinicCategory.findById(s.categoryId).select({ slug: 1 }).lean() : null;
  return defaultVisitTypes({ slug: cat?.slug, hospital: s?.kind === "hospital" });
}

export interface PracticeConfig {
  visitTypes: VisitType[];
  deskFees: boolean;
}

/** This practice's settings, created with its starting visit types on first use. */
export async function practiceConfig(key: string): Promise<PracticeConfig> {
  await connectToDatabase();
  let doc = await PracticeSettings.findOne({ practice: key }).lean();
  if (!doc) {
    const visitTypes = await startingTypes(key);
    doc = await PracticeSettings.findOneAndUpdate({ practice: key }, { $setOnInsert: { practice: key, visitTypes, deskFees: false } }, { upsert: true, new: true }).lean();
  }
  return {
    visitTypes: (doc?.visitTypes ?? []).map((v) => ({ name: v.name, ...(typeof v.fee === "number" ? { fee: v.fee } : {}) })),
    deskFees: Boolean(doc?.deskFees),
  };
}
