import { slugify } from "@/lib/slug";
import { photoGroupForSlug, type PhotoGroup } from "@/templates/shared/specialty-photos";

/**
 * Doctor website designs are grouped by the doctor's category (specialty),
 * like clinic designs by clinic type: the pickers (Get started, the team's
 * editor, the doctor's own dashboard) show the category first, then its
 * designs. The first five designs are for general physicians and
 * consultants; the specialty categories show "coming soon" until their own
 * designs are built.
 *
 * To add a design for a category: build it, then list the category's value in
 * its `categories` in lib/sample-designs.ts. Plain data, safe on the server
 * and in the browser (icons: DOCTOR_CATEGORY_ICONS in themes/icons.ts).
 */

export type DoctorCategoryIcon =
  | "stethoscope"
  | "flower"
  | "baby"
  | "sparkles"
  | "smile"
  | "bone"
  | "heart"
  | "ear"
  | "eye"
  | "leaf"
  | "droplets"
  | "mind"
  | "brain"
  | "gut"
  | "kidney"
  | "lungs"
  | "syringe"
  | "ribbon"
  | "scissors";

export interface DoctorCategory {
  /** Stored as the form's `designCategory`; also the key in a design's `categories`. */
  value: string;
  /** Chip label in the pickers. */
  label: string;
  /** Who its designs are for, beside the design number ("Gynaecologist · Design 1"). */
  audience: string;
  /** The area in a patient's words, for the specialty chooser of the general designs ("Women's health"). */
  area: string;
  icon: DoctorCategoryIcon;
  /** Specialties doctors in this category usually have (quick picks in the form; the first fills an empty specialty when a design is picked). */
  specialties: readonly string[];
  /** System of medicine its doctors practise (filled in when empty). */
  system?: "allopathy" | "dental" | "ayurveda" | "homeopathy";
  /** Specialty photo sets that put a doctor in this category (see specialty-photos.ts). */
  groups?: readonly PhotoGroup[];
  /** Its photo set, when not the first of `groups` (Ayurveda and homoeopathy have no specialty groups of their own). */
  photos?: PhotoGroup;
}

/**
 * Photos: in the general designs the stock photos follow the doctor's own
 * specialty (then the others, then the system of medicine). A design made
 * for a category always keeps that category's photos: extra specialties
 * added there don't change them.
 */
export const categoryPhotoGroup = (c: DoctorCategory | undefined): PhotoGroup | undefined => (c ? (c.photos ?? c.groups?.[0]) : undefined);

/** The category with the first five designs, and the fallback for any specialty not listed. */
export const GENERAL_DOCTOR_CATEGORY = "general";

/** Picker order: general first, then the specialties most doctors ask for. */
export const DOCTOR_CATEGORIES: readonly DoctorCategory[] = [
  {
    value: GENERAL_DOCTOR_CATEGORY,
    label: "General physician / Consultant",
    audience: "General physician / Consultant",
    area: "General medicine",
    icon: "stethoscope",
    specialties: ["General Physician", "Family Physician", "Consultant Physician", "Geriatrician", "Critical Care Specialist", "Haematologist"],
  },
  { value: "gynaecologist", label: "Gynaecologist", audience: "Gynaecologist", area: "Women's health", icon: "flower", specialties: ["Gynaecologist", "Obstetrician", "Infertility Specialist"], groups: ["women"] },
  { value: "paediatrician", label: "Paediatrician", audience: "Paediatrician", area: "Children", icon: "baby", specialties: ["Paediatrician", "Neonatologist", "Paediatric Surgeon"], groups: ["kids"] },
  { value: "dermatologist", label: "Dermatologist", audience: "Dermatologist", area: "Skin and hair", icon: "sparkles", specialties: ["Dermatologist", "Cosmetologist", "Trichologist", "Plastic Surgeon"], groups: ["skin"] },
  {
    value: "dentist",
    label: "Dentist",
    audience: "Dentist", area: "Teeth",
    icon: "smile",
    specialties: ["Dentist", "Orthodontist", "Endodontist", "Periodontist", "Prosthodontist", "Paediatric Dentist", "Oral and Maxillofacial Surgeon"],
    system: "dental",
    groups: ["dental"],
  },
  {
    value: "orthopaedic",
    label: "Orthopaedic surgeon",
    audience: "Orthopaedic surgeon", area: "Bones and joints",
    icon: "bone",
    specialties: ["Orthopaedic Surgeon", "Spine Surgeon", "Sports Medicine Specialist", "Rheumatologist", "Pain Management Specialist"],
    groups: ["ortho"],
  },
  {
    value: "cardiologist",
    label: "Cardiologist",
    audience: "Cardiologist", area: "Heart",
    icon: "heart",
    specialties: ["Cardiologist", "Interventional Cardiologist", "Cardiothoracic Surgeon", "Vascular Surgeon"],
    groups: ["heart"],
  },
  { value: "ent", label: "ENT specialist", audience: "ENT specialist", area: "Ear, nose and throat", icon: "ear", specialties: ["ENT Specialist"], groups: ["ent"] },
  { value: "eye", label: "Eye specialist", audience: "Eye specialist", area: "Eyes", icon: "eye", specialties: ["Ophthalmologist"], groups: ["eye"] },
  { value: "ayurveda", label: "Ayurveda consultant", audience: "Ayurveda consultant", area: "Ayurveda", icon: "leaf", specialties: ["Ayurvedic Doctor"], system: "ayurveda", photos: "ayurveda" },
  { value: "homeopathy", label: "Homoeopathic doctor", audience: "Homoeopathic doctor", area: "Homoeopathy", icon: "droplets", specialties: ["Homoeopathic Doctor"], system: "homeopathy", photos: "homeo" },
  { value: "psychiatrist", label: "Psychiatrist", audience: "Psychiatrist", area: "Mental health", icon: "mind", specialties: ["Psychiatrist"], groups: ["mind"] },
  { value: "neurologist", label: "Neurologist", audience: "Neurologist", area: "Brain and nerves", icon: "brain", specialties: ["Neurologist", "Neurosurgeon"], groups: ["neuro"] },
  { value: "gastroenterologist", label: "Gastroenterologist", audience: "Gastroenterologist", area: "Stomach and liver", icon: "gut", specialties: ["Gastroenterologist", "Hepatologist"], groups: ["gastro"] },
  { value: "urologist", label: "Urologist / Nephrologist", audience: "Urologist / Nephrologist", area: "Kidney and urology", icon: "kidney", specialties: ["Urologist", "Nephrologist"], groups: ["uro"] },
  { value: "pulmonologist", label: "Pulmonologist", audience: "Pulmonologist", area: "Lungs and chest", icon: "lungs", specialties: ["Pulmonologist"], groups: ["pulmo"] },
  {
    value: "diabetologist",
    label: "Diabetologist / Endocrinologist",
    audience: "Diabetologist / Endocrinologist", area: "Diabetes and hormones",
    icon: "syringe",
    specialties: ["Diabetologist", "Endocrinologist"],
    groups: ["endo"],
  },
  {
    value: "oncologist",
    label: "Oncologist",
    audience: "Oncologist", area: "Cancer care",
    icon: "ribbon",
    specialties: ["Medical Oncologist", "Surgical Oncologist", "Radiation Oncologist"],
    groups: ["oncology"],
  },
  { value: "surgeon", label: "General surgeon", audience: "General surgeon", area: "Surgery", icon: "scissors", specialties: ["General Surgeon", "Laparoscopic Surgeon", "Bariatric Surgeon"], groups: ["surgery"] },
];

/** A category by its value. */
export const doctorCategory = (value: unknown): DoctorCategory | undefined => DOCTOR_CATEGORIES.find((c) => c.value === value);

/** One specialty (a slug, or a name as typed in Get started) → its category, or undefined when it isn't one of the specialty categories. */
function categoryForSpecialty(specialty: string): string | undefined {
  const slug = slugify(specialty);
  if (!slug) return undefined;
  // The quick-pick names first (exact), then by words, as the photos are chosen.
  const named = DOCTOR_CATEGORIES.find((c) => c.specialties.some((s) => slugify(s) === slug));
  if (named) return named.value;
  if (/homoeo|homeo/.test(slug)) return "homeopathy";
  if (/ayurved|panchakarma/.test(slug)) return "ayurveda";
  const group = photoGroupForSlug(slug);
  return group ? DOCTOR_CATEGORIES.find((c) => c.groups?.includes(group))?.value : undefined;
}

/**
 * The category a doctor's designs open on: from the main specialty (slug or
 * name), else the system of medicine (Ayurveda, homoeopathy, dental), else
 * general physician / consultant.
 */
export function doctorCategoryFor(specialty: string | undefined, systemOfMedicine?: string): string {
  const own = specialty ? categoryForSpecialty(specialty) : undefined;
  if (own) return own;
  const system = DOCTOR_CATEGORIES.find((c) => c.system && c.system !== "allopathy" && c.system === systemOfMedicine);
  return system?.value ?? GENERAL_DOCTOR_CATEGORY;
}
