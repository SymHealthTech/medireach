/**
 * Shared enums for the MediReach portfolio product. Each list is the single
 * source of truth for both the Mongoose `enum` and the zod schemas, so the two
 * can never drift.
 */

// --- Roles ---
/**
 * Dashboard roles: the super admin (everything) and sales executives (their own
 * doctors, clinics and hospitals up to review). The old middle "admin" role is
 * gone: such accounts are read as super admins (see `normalizeAdminRole`).
 */
export const ADMIN_ROLES = ["superadmin", "sales"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

/** Roles as stored, including the retired "admin" (read as superadmin). */
export const STORED_ADMIN_ROLES = [...ADMIN_ROLES, "admin"] as const;
export const normalizeAdminRole = (role: string | undefined): AdminRole | null =>
  role === "admin" ? "superadmin" : (ADMIN_ROLES as readonly string[]).includes(role ?? "") ? (role as AdminRole) : null;

/** Sales executives' login IDs: "MRS-1001", "MRS-1002"… */
export const STAFF_ID_PREFIX = "MRS";
export const STAFF_ID_RE = /^MRS-\d{4,}$/;

/**
 * "owner" = a clinic or hospital owner using /account (self-edit login);
 * "reception" = a receptionist login made by a doctor or owner (appointment desk only, lib/auth/desk.ts).
 */
export const ROLES = [...ADMIN_ROLES, "doctor", "owner", "reception"] as const;
export type Role = (typeof ROLES)[number];

// --- DoctorProfile ---
export const DOCTOR_STATUSES = ["draft", "review", "published", "suspended"] as const;
export type DoctorStatus = (typeof DOCTOR_STATUSES)[number];

export const GENDERS = ["male", "female", "other", "prefer_not"] as const;

export const SYSTEMS_OF_MEDICINE = [
  "allopathy",
  "ayurveda",
  "homeopathy",
  "unani",
  "siddha",
  "dental",
  "other",
] as const;
export type SystemOfMedicine = (typeof SYSTEMS_OF_MEDICINE)[number];

/** Display only; pricing no longer depends on it. */
export const PRACTITIONER_TYPES = ["gp", "consultant"] as const;

export const CLINIC_TYPES = ["own_clinic", "hospital_visiting", "other"] as const;

/** @deprecated v1 doctor plans; replaced by DOCTOR_PLANS in step 3 (migrate:v2 maps the data). */
export const PLANS = ["gp", "consultant", "hospital"] as const;
/** @deprecated see PLANS. */
export type Plan = (typeof PLANS)[number];

/** v2: `doctor_addon` = portfolio bought with a clinic/hospital bundle. */
export const DOCTOR_PLANS = ["doctor", "doctor_addon"] as const;
export type DoctorPlan = (typeof DOCTOR_PLANS)[number];

export const DOMAIN_STATUSES = ["requested", "active", "expired"] as const;

export const DOCTOR_SOURCES = ["field", "referral", "hospital", "inbound"] as const;

export const APPROVAL_CHANNELS = ["whatsapp", "email", "in_person"] as const;

// --- Products / establishments / renewals ---
/** The three products; every one includes a digital visiting card. */
export const PRODUCTS = ["doctor", "clinic", "hospital"] as const;
export type Product = (typeof PRODUCTS)[number];

export const ESTABLISHMENT_KINDS = ["clinic", "hospital"] as const;
export type EstablishmentKind = (typeof ESTABLISHMENT_KINDS)[number];
/** Same lifecycle and sources as doctor pages. */
export const ESTABLISHMENT_STATUSES = DOCTOR_STATUSES;
export const ESTABLISHMENT_PLANS = ESTABLISHMENT_KINDS;
export const ESTABLISHMENT_SOURCES = DOCTOR_SOURCES;

export const RENEWAL_STATUSES = ["active", "due", "overdue", "grace", "lapsed"] as const;
export type RenewalStatus = (typeof RENEWAL_STATUSES)[number];
/** Reminder emails go out this many days before the due date. */
export const RENEWAL_REMINDER_DAYS = [30, 7, 0] as const;
export const RENEWAL_DUE_SOON_DAYS = 30;
export const DEFAULT_RENEWAL_GRACE_DAYS = 30;

/** v2 price defaults (₹). The live values are in Settings; these only seed it. */
export const DEFAULT_PRICES = {
  doctorSetup: 1999,
  clinicSetup: 2999,
  hospitalSetup: 4999,
  doctorAddon: 1499,
  renewalDoctor: 999,
  renewalClinic: 999,
  renewalHospital: 1499,
  foundingRenewal: 499,
  foundingRenewalHospital: 999,
  updatePrice: 299,
} as const;
export type PriceKey = keyof typeof DEFAULT_PRICES;
export const PRICE_KEYS = Object.keys(DEFAULT_PRICES) as PriceKey[];

// --- Payments / requests / leads ---
export const PAYMENT_MODES = ["upi", "cash", "bank", "card"] as const;
/** @deprecated v1 purposes; replaced by PAYMENT_PURPOSES_V2 in step 5 (hospital_bulk → doctor_addon). */
export const PAYMENT_PURPOSES = ["setup", "update", "domain", "renewal", "hospital_bulk"] as const;
export const PAYMENT_PURPOSES_V2 = ["setup", "renewal", "update", "domain", "doctor_addon"] as const;
export type PaymentPurpose = (typeof PAYMENT_PURPOSES_V2)[number];

export const UPDATE_REQUEST_STATUSES = ["new", "in_progress", "done"] as const;
export const DEFAULT_UPDATE_PRICE = 299;

export const LEAD_SOURCES = ["homepage_form", "whatsapp_click", "pricing", "doctors", "clinics", "hospitals", "appointment_app"] as const;
export const LEAD_STATUSES = ["new", "contacted", "won", "lost"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

// --- Website forms (self-filled from "Get started") ---
/** Who the website is for. */
export const INTAKE_KINDS = PRODUCTS;
export type IntakeKind = Product;
/** draft = saved but not sent; submitted = sent for review; in_review = website draft made; done = website published. */
export const INTAKE_STATUSES = ["draft", "submitted", "in_review", "done", "archived"] as const;
export type IntakeStatus = (typeof INTAKE_STATUSES)[number];
/** The applicant can keep editing until the team marks the form done or archived. */
export const INTAKE_EDITABLE_STATUSES: readonly IntakeStatus[] = ["draft", "submitted", "in_review"];

// --- Templates ---
/**
 * v2 slot types, 5 slots each (DESIGN_BRIEF.md §11). No "card" type: the
 * visiting card follows the website design (templates/registry.ts), so card
 * slots were retired (`npm run sync:templates` removes old ones).
 */
export const SITE_TEMPLATE_TYPES = ["portfolio", "clinic", "hospital"] as const;
export type SiteTemplateType = (typeof SITE_TEMPLATE_TYPES)[number];

/** The 5 layout slots every type has (doctor portfolio, clinic site, hospital site). */
export const BASE_TEMPLATE_KEYS = ["classic", "t2", "t3", "t4", "t5"] as const;
export type BaseTemplateKey = (typeof BASE_TEMPLATE_KEYS)[number];
/**
 * Extra clinic slots for specialty clinic designs (skin, dental, eye…), one
 * per design: add the next key here when a new specialty design is built.
 */
export const CLINIC_EXTRA_TEMPLATE_KEYS = ["t6", "t7", "t8", "t9", "t10", "t11", "t12", "t13", "t14", "t15", "t16"] as const;
/** The clinic's slots: the base slots and the clinic extras. */
export const CLINIC_TEMPLATE_KEYS = [...BASE_TEMPLATE_KEYS, ...CLINIC_EXTRA_TEMPLATE_KEYS] as const;
export type ClinicTemplateKey = (typeof CLINIC_TEMPLATE_KEYS)[number];
/**
 * Doctor slots past the clinic's last one (doctors have more specialty
 * designs than clinics). Add the next doctor key here once the doctor slots
 * pass CLINIC_EXTRA_TEMPLATE_KEYS.
 */
export const DOCTOR_ONLY_TEMPLATE_KEYS = ["t17"] as const;
/** Every slot key of any type (stored as portfolioTemplateId / siteTemplateId). */
export const TEMPLATE_KEYS = [...CLINIC_TEMPLATE_KEYS, ...DOCTOR_ONLY_TEMPLATE_KEYS] as const;
export type TemplateKey = (typeof TEMPLATE_KEYS)[number];
/**
 * Doctor portfolio slots: the 5 base slots (general physician / consultant
 * designs) plus one per specialty design (skin…), the same keys as the clinic
 * extras but separate slots. Add the next key here when a new doctor specialty
 * design is built.
 */
export const DOCTOR_TEMPLATE_KEYS = [...BASE_TEMPLATE_KEYS, "t6", "t7", "t8", "t9", "t10", "t11", "t12", "t13", "t14", "t15", "t16", "t17"] as const;
export type DoctorTemplateKey = (typeof DOCTOR_TEMPLATE_KEYS)[number];
/** A slot's position (classic, t2 … t17), for sorting: the keys don't sort as text ("t10" < "t2"). */
export const slotIndex = (key: string): number => {
  const i = (TEMPLATE_KEYS as readonly string[]).indexOf(key);
  return i < 0 ? TEMPLATE_KEYS.length : i;
};
/** Sorts template slots by type, then slot position. */
export const bySlot = <T extends { type?: string; key: string }>(a: T, b: T): number => (a.type ?? "").localeCompare(b.type ?? "") || slotIndex(a.key) - slotIndex(b.key);
/** The slots each type has: clinics and doctors have extra specialty slots too. */
export const SLOT_KEYS: Record<SiteTemplateType, readonly TemplateKey[]> = {
  portfolio: DOCTOR_TEMPLATE_KEYS,
  clinic: CLINIC_TEMPLATE_KEYS,
  hospital: BASE_TEMPLATE_KEYS,
};
export const DEFAULT_TEMPLATE_KEY: TemplateKey = "classic";

export const TEMPLATE_STATUSES = ["coming_soon", "in_design", "ready"] as const;
export type TemplateStatus = (typeof TEMPLATE_STATUSES)[number];

// --- Settings ---
export const GST_MODES = ["inclusive", "exclusive", "none"] as const;

// --- Limits ---
export const LIMITS = {
  shortBio: 160,
  /** "Beyond medicine" story body (plain text). */
  storyBody: 6000,
  galleryMax: 5,
  clinicGalleryMax: 8,
  hospitalGalleryMax: 12,
  hospitalBedsMax: 10,
  /** Website form: doctors a clinic or hospital can list, departments a hospital can list, doctors per department. */
  clinicDoctorsMax: 30,
  hospitalDoctorsMax: 30,
  hospitalDepartmentsMax: 30,
  departmentDoctorsMax: 20,
  subdomainMin: 3,
  subdomainMax: 40,
} as const;

/**
 * The general hospital category ("Hospital"): new hospitals start on it,
 * website forms without a known type fall back to it, and it has no type hub
 * of its own (that is /[city]/hospitals).
 */
export const DEFAULT_HOSPITAL_CATEGORY = "small-hospital";

/**
 * Publish asks the super admin to confirm when no payment is recorded yet:
 * the action fails with this field error, and the dashboard asks
 * "publish anyway?" and retries with `allowUnpaid`.
 */
export const UNPAID_FIELD = "_unpaid";

// --- Field visits (sales executives' daily work list) ---
export const VISIT_OUTCOMES = ["positive", "will_fill_form", "follow_up", "not_interested", "not_available"] as const;
export type VisitOutcome = (typeof VISIT_OUTCOMES)[number];
export const VISIT_OUTCOME_LABEL: Record<VisitOutcome, string> = {
  positive: "Positive / interested",
  will_fill_form: "Will fill the form later",
  follow_up: "Follow up / call back",
  not_interested: "Not interested",
  not_available: "Not available / closed",
};
