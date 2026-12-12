import { z } from "zod";

/**
 * Appointment system for doctors, clinics and hospitals (the login
 * dashboard and the receptionist desk). Shared by server and client code, so
 * no server-only imports here.
 *
 * Data minimisation: this is NOT clinic software. We keep only what the front
 * desk needs to run a queue and count fees: a patient's name, age, gender, a
 * short address (area or village) and mobile number, plus each visit's type
 * (consultation, follow-up, dressing…), its fee and payments. Never symptoms,
 * diagnoses, prescriptions or reports. Records are kept for RETENTION_YEARS
 * and then deleted, after a final copy is emailed to the practice.
 */

export const RETENTION_YEARS = 3;
/** Months before deletion when the dashboard starts warning about it. */
export const RETENTION_WARN_MONTHS = 2;

export const PATIENT_GENDERS = ["male", "female", "other"] as const;
export type PatientGender = (typeof PATIENT_GENDERS)[number];
export const GENDER_LABEL: Record<PatientGender, string> = { male: "Male", female: "Female", other: "Other" };
export const GENDER_SHORT: Record<PatientGender, string> = { male: "M", female: "F", other: "O" };

export const APPOINTMENT_STATUSES = ["waiting", "checked", "cancelled"] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];
export const STATUS_LABEL: Record<AppointmentStatus, string> = { waiting: "Waiting", checked: "Checked", cancelled: "Cancelled" };

/** Where a queue entry came from: the desk/doctor, or the website's appointment form. */
export const APPOINTMENT_SOURCES = ["desk", "online"] as const;
export type AppointmentSource = (typeof APPOINTMENT_SOURCES)[number];

export const PAYMENT_MODES = ["cash", "upi", "card", "other"] as const;
export type PaymentMode = (typeof PAYMENT_MODES)[number];
export const PAYMENT_MODE_LABEL: Record<PaymentMode, string> = { cash: "Cash", upi: "UPI", card: "Card", other: "Other" };

export const LIMITS = {
  nameMax: 80,
  addressMax: 60,
  ageMax: 120,
  feeMax: 1_000_000,
  visitTypes: 20,
  visitTypeName: 40,
  deskUsers: 10,
  passwordMin: 8,
  /** bcrypt ignores everything after 72 bytes. */
  passwordMax: 72,
  searchResults: 30,
} as const;

// ---------------------------------------------------------------------------
// Dates: every queue day is an IST calendar day, stored as "YYYY-MM-DD".
// ---------------------------------------------------------------------------

export const IST = "Asia/Kolkata";
export const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
export const MONTH_RE = /^\d{4}-\d{2}$/;
export const YEAR_RE = /^\d{4}$/;

/** The IST calendar day of `d` as "YYYY-MM-DD". */
export function istDay(d: Date = new Date()): string {
  return d.toLocaleDateString("en-CA", { timeZone: IST });
}

/** Start of an IST day as a Date. */
export function dayStart(day: string): Date {
  return new Date(`${day}T00:00:00+05:30`);
}

/** "2026-12-11" ± n days. */
export function addDays(day: string, n: number): string {
  return istDay(new Date(dayStart(day).getTime() + n * 86_400_000 + 6 * 3_600_000));
}

/**
 * A checked visit is the record of a consultation. Receptionists can never
 * remove, cancel or un-check it; the doctor (owner) can, but only up to this
 * many days after the visit day. After that it is locked for everyone.
 */
export const CHECKED_CHANGE_DAYS = 8;

/** True while the doctor may still remove, cancel or un-check a checked visit of `day`. */
export function checkedChangeOpen(day: string, today: string = istDay()): boolean {
  return today <= addDays(day, CHECKED_CHANGE_DAYS);
}

/** "2026-12" → previous month "2026-11"; works across years. */
export function addMonths(month: string, n: number): string {
  const [y, m] = month.split("-").map(Number) as [number, number];
  const idx = y * 12 + (m - 1) + n;
  return `${Math.floor(idx / 12)}-${String((idx % 12) + 1).padStart(2, "0")}`;
}

/** Days in a "YYYY-MM" month. */
export function daysInMonth(month: string): number {
  const [y, m] = month.split("-").map(Number) as [number, number];
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/** First day of the month RETENTION_YEARS ago: visits before it are deleted. */
export function retentionCutoffDay(today: string = istDay()): string {
  const [y, m] = today.split("-") as [string, string];
  return `${Number(y) - RETENTION_YEARS}-${m}-01`;
}

const dayFmt = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const monthFmt = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
const shortMonthFmt = new Intl.DateTimeFormat("en-IN", { month: "short", timeZone: "UTC" });

export const dayLabel = (day: string) => dayFmt.format(new Date(`${day}T00:00:00Z`));
export const monthLabel = (month: string) => monthFmt.format(new Date(`${month}-01T00:00:00Z`));
export const shortMonthLabel = (month: string) => shortMonthFmt.format(new Date(`${month}-01T00:00:00Z`));

export const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

// ---------------------------------------------------------------------------
// Visit types ("Appointment for"): names only, set per practice.
// ---------------------------------------------------------------------------

export interface VisitType {
  name: string;
  /** Usual fee, filled in when the type is picked (can be changed per visit). */
  fee?: number;
}

const t = (...names: string[]): VisitType[] => names.map((name) => ({ name }));

/**
 * Starting lists by specialty or clinic type. Plain service names only: the
 * owner can add, rename or delete them in Settings.
 */
export const DEFAULT_VISIT_TYPES: Record<string, VisitType[]> = {
  general: t("Consultation", "Follow-up", "BP check", "Dressing", "Nebulisation", "Injection"),
  gynaecology: t("Consultation", "Follow-up", "Scan", "Check-up", "Injection"),
  paediatrics: t("Consultation", "Follow-up", "Vaccination", "Nebulisation", "Growth check"),
  dental: t("Consultation", "Follow-up", "Cleaning", "Filling", "Check-up"),
  skin: t("Consultation", "Follow-up", "Procedure", "Review"),
  eye: t("Consultation", "Follow-up", "Eye test", "Review"),
  ent: t("Consultation", "Follow-up", "Check-up", "Procedure"),
  orthopaedics: t("Consultation", "Follow-up", "Dressing", "Plaster check", "Physiotherapy"),
  cardiology: t("Consultation", "Follow-up", "BP check", "ECG"),
  physiotherapy: t("Assessment", "Session", "Follow-up"),
  ayurveda: t("Consultation", "Follow-up", "Therapy session"),
  homeopathy: t("Consultation", "Follow-up", "Repeat visit"),
  diagnostic: t("Test", "Report collection", "Home collection"),
  hospital: t("OPD consultation", "Follow-up", "Dressing", "Injection", "Nebulisation", "Admission"),
};

/** Which starting list a specialty or clinic category gets (slug keywords, first match wins). */
const KEYWORDS: [RegExp, keyof typeof DEFAULT_VISIT_TYPES][] = [
  [/gynae|obstet|infertil|maternity/, "gynaecology"],
  [/paediatric-dent|dent|orthodont|endodont|periodont|prosthodont|maxillofacial/, "dental"],
  [/paediatr|neonat|child/, "paediatrics"],
  [/derma|skin|plastic/, "skin"],
  [/ophthal|eye/, "eye"],
  [/ent/, "ent"],
  [/ortho|spine|sports/, "orthopaedics"],
  [/cardio/, "cardiology"],
  [/physio/, "physiotherapy"],
  [/ayur/, "ayurveda"],
  [/homo?eo/, "homeopathy"],
  [/diagnostic|radiolog|patholog/, "diagnostic"],
];

export function defaultVisitTypes(opts: { slug?: string | null; hospital?: boolean }): VisitType[] {
  const slug = opts.slug ?? "";
  // "ent" must be a whole word in a slug ("ent-specialist", "ent-hospital"), not "dentist" or "patient".
  const hit = KEYWORDS.find(([re, key]) => (key === "ent" ? /(^|-)ent(-|$)/.test(slug) : re.test(slug)));
  if (hit) return DEFAULT_VISIT_TYPES[hit[1]]!.map((v) => ({ ...v }));
  return (opts.hospital ? DEFAULT_VISIT_TYPES.hospital! : DEFAULT_VISIT_TYPES.general!).map((v) => ({ ...v }));
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

const blankToUndef = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);

export const mobileSchema = z
  .string()
  .trim()
  .transform((s) => s.replace(/[\s-]/g, "").replace(/^(\+?91|0)(?=\d{10}$)/, ""))
  .refine((s) => /^[6-9]\d{9}$/.test(s), "Enter a 10-digit mobile number.");

export const patientSchema = z.object({
  name: z.string().trim().min(2, "Enter the patient's name.").max(LIMITS.nameMax),
  age: z.preprocess(
    blankToUndef,
    z.coerce.number({ invalid_type_error: "Age in years." }).int("Age in whole years.").min(0, "Age in years.").max(LIMITS.ageMax, "Age in years.").optional(),
  ),
  gender: z.preprocess(blankToUndef, z.enum(PATIENT_GENDERS).optional()),
  address: z.preprocess(blankToUndef, z.string().trim().max(LIMITS.addressMax, `Keep the address short (${LIMITS.addressMax} characters).`).optional()),
  phone: z.preprocess(blankToUndef, mobileSchema.optional()),
});
export type PatientInput = z.output<typeof patientSchema>;

export const feeSchema = z.preprocess(blankToUndef, z.coerce.number({ invalid_type_error: "Enter an amount in rupees." }).int("Whole rupees only.").min(0).max(LIMITS.feeMax).optional());

export const visitTypeSchema = z.object({
  name: z.string().trim().min(2, "Name the type.").max(LIMITS.visitTypeName),
  fee: feeSchema,
});

export const visitTypesSchema = z
  .array(visitTypeSchema)
  .min(1, "Keep at least one type.")
  .max(LIMITS.visitTypes, `Up to ${LIMITS.visitTypes} types.`)
  .refine((list) => new Set(list.map((v) => v.name.toLowerCase())).size === list.length, "Each type needs a different name.");

export const passwordSchema = z
  .string()
  .min(LIMITS.passwordMin, `Use at least ${LIMITS.passwordMin} characters.`)
  .max(LIMITS.passwordMax, `Use at most ${LIMITS.passwordMax} characters.`)
  .refine((s) => /[A-Za-z]/.test(s) && /\d/.test(s), "Use letters and at least one number.");

/** Receptionist login names: unique across MediReach, case-insensitive. */
export const LOGIN_NAME_RE = /^[a-z0-9][a-z0-9._-]{2,30}[a-z0-9]$/;
export const loginNameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .refine((s) => LOGIN_NAME_RE.test(s), "4–32 characters: letters, numbers, dot, dash or underscore.");
