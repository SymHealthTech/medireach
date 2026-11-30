/**
 * Seed data for master lists (`npm run seed:masters`). The seed is idempotent:
 * it upserts by slug, so re-running it adds new entries without duplicating or
 * overwriting edits made in the dashboard.
 *
 * Slugs are derived with `slugify()` unless given explicitly.
 */
import type { ThemeIconKey, ThemeKey } from "@/themes/specialty";

export const SEED_CITIES = [{ name: "Pune", state: "Maharashtra" }] as const;

export const PUNE_AREAS: readonly string[] = [
  "Kothrud",
  "Karve Nagar",
  "Warje",
  "Erandwane",
  "Deccan",
  "Shivajinagar",
  "Sadashiv Peth",
  "Narayan Peth",
  "Swargate",
  "Bibwewadi",
  "Katraj",
  "Kondhwa",
  "NIBM",
  "Undri",
  "Hadapsar",
  "Magarpatta",
  "Kharadi",
  "Viman Nagar",
  "Koregaon Park",
  "Camp",
  "Yerawada",
  "Vishrantwadi",
  "Dhanori",
  "Wagholi",
  "Aundh",
  "Baner",
  "Balewadi",
  "Pashan",
  "Bavdhan",
  "Sus",
  "Hinjewadi",
  "Wakad",
  "Pimple Saudagar",
  "Pimple Nilakh",
  "Ravet",
  "Pimpri",
  "Chinchwad",
  "Nigdi",
  "Akurdi",
  "Bhosari",
  "Moshi",
  "Sinhagad Road",
  "Dhayari",
  "Sahakar Nagar",
  "Parvati",
  "Kalyani Nagar",
  "Wanowrie",
  "Fatima Nagar",
  "Model Colony",
  "Chandan Nagar",
];

/** Singular name (used in titles) + plural (used in hub headings). */
export const SEED_SPECIALTIES: readonly { name: string; plural: string; slug?: string }[] = [
  { name: "General Physician", plural: "General Physicians" },
  { name: "Family Physician", plural: "Family Physicians" },
  { name: "Consultant Physician", plural: "Consultant Physicians" },
  { name: "Paediatrician", plural: "Paediatricians" },
  { name: "Neonatologist", plural: "Neonatologists" },
  { name: "Gynaecologist", plural: "Gynaecologists" },
  { name: "Obstetrician", plural: "Obstetricians" },
  { name: "Infertility Specialist", plural: "Infertility Specialists" },
  { name: "Dermatologist", plural: "Dermatologists" },
  { name: "Cardiologist", plural: "Cardiologists" },
  { name: "Interventional Cardiologist", plural: "Interventional Cardiologists" },
  { name: "Cardiothoracic Surgeon", plural: "Cardiothoracic Surgeons" },
  { name: "Orthopaedic Surgeon", plural: "Orthopaedic Surgeons" },
  { name: "Spine Surgeon", plural: "Spine Surgeons" },
  { name: "ENT Specialist", plural: "ENT Specialists" },
  { name: "Ophthalmologist", plural: "Ophthalmologists" },
  { name: "Psychiatrist", plural: "Psychiatrists" },
  { name: "Neurologist", plural: "Neurologists" },
  { name: "Neurosurgeon", plural: "Neurosurgeons" },
  { name: "Gastroenterologist", plural: "Gastroenterologists" },
  { name: "Hepatologist", plural: "Hepatologists" },
  { name: "Nephrologist", plural: "Nephrologists" },
  { name: "Urologist", plural: "Urologists" },
  { name: "Pulmonologist", plural: "Pulmonologists" },
  { name: "Endocrinologist", plural: "Endocrinologists" },
  { name: "Diabetologist", plural: "Diabetologists" },
  { name: "Rheumatologist", plural: "Rheumatologists" },
  { name: "Haematologist", plural: "Haematologists" },
  { name: "Medical Oncologist", plural: "Medical Oncologists" },
  { name: "Surgical Oncologist", plural: "Surgical Oncologists" },
  { name: "Radiation Oncologist", plural: "Radiation Oncologists" },
  { name: "General Surgeon", plural: "General Surgeons" },
  { name: "Laparoscopic Surgeon", plural: "Laparoscopic Surgeons" },
  { name: "Bariatric Surgeon", plural: "Bariatric Surgeons" },
  { name: "Plastic Surgeon", plural: "Plastic Surgeons" },
  { name: "Vascular Surgeon", plural: "Vascular Surgeons" },
  { name: "Paediatric Surgeon", plural: "Paediatric Surgeons" },
  { name: "Anaesthesiologist", plural: "Anaesthesiologists" },
  { name: "Pain Management Specialist", plural: "Pain Management Specialists" },
  { name: "Critical Care Specialist", plural: "Critical Care Specialists" },
  { name: "Radiologist", plural: "Radiologists" },
  { name: "Pathologist", plural: "Pathologists" },
  { name: "Geriatrician", plural: "Geriatricians" },
  { name: "Sports Medicine Specialist", plural: "Sports Medicine Specialists" },
  { name: "Dentist", plural: "Dentists" },
  { name: "Orthodontist", plural: "Orthodontists" },
  { name: "Endodontist", plural: "Endodontists" },
  { name: "Periodontist", plural: "Periodontists" },
  { name: "Prosthodontist", plural: "Prosthodontists" },
  { name: "Paediatric Dentist", plural: "Paediatric Dentists" },
  { name: "Oral and Maxillofacial Surgeon", plural: "Oral and Maxillofacial Surgeons" },
  { name: "Ayurvedic Doctor", plural: "Ayurvedic Doctors" },
  { name: "Homoeopathic Doctor", plural: "Homoeopathic Doctors" },
  { name: "Unani Doctor", plural: "Unani Doctors" },
  { name: "Siddha Doctor", plural: "Siddha Doctors" },
];

export const SEED_DEGREES: readonly { name: string; slug?: string }[] = [
  { name: "MBBS" },
  { name: "MD" },
  { name: "MS" },
  { name: "DNB" },
  { name: "DrNB" },
  { name: "DM" },
  { name: "MCh" },
  { name: "DGO" },
  { name: "DCH" },
  { name: "DA" },
  { name: "D.Ortho", slug: "d-ortho" },
  { name: "DLO" },
  { name: "DDVL" },
  { name: "DPM" },
  { name: "DMRD" },
  { name: "DOMS" },
  { name: "DCP" },
  { name: "DTCD" },
  { name: "DPH" },
  { name: "FCPS" },
  { name: "MRCP" },
  { name: "FRCS" },
  { name: "MRCOG" },
  { name: "MRCPCH" },
  { name: "Fellowship (FNB)", slug: "fnb" },
  { name: "PhD" },
  { name: "BDS" },
  { name: "MDS" },
  { name: "BAMS" },
  { name: "MD (Ayurveda)" },
  { name: "MS (Ayurveda)" },
  { name: "BHMS" },
  { name: "MD (Homoeopathy)" },
  { name: "BUMS" },
  { name: "MD (Unani)" },
  { name: "BSMS" },
];

/**
 * Registration bodies: national commissions, every state medical council, and
 * the main dental and AYUSH registration boards. More can be added from the
 * dashboard's Master lists.
 */
export const SEED_COUNCILS: readonly { name: string; state?: string; slug?: string }[] = [
  // National
  { name: "National Medical Commission (NMR)", slug: "nmc" },
  { name: "Dental Council of India", slug: "dci" },
  { name: "National Commission for Indian System of Medicine", slug: "ncism" },
  { name: "National Commission for Homoeopathy", slug: "nch" },

  // State medical councils (modern medicine)
  { name: "Andhra Pradesh Medical Council", state: "Andhra Pradesh" },
  { name: "Arunachal Pradesh Medical Council", state: "Arunachal Pradesh" },
  { name: "Assam Medical Council", state: "Assam" },
  { name: "Bihar Medical Council", state: "Bihar" },
  { name: "Chhattisgarh Medical Council", state: "Chhattisgarh" },
  { name: "Delhi Medical Council", state: "Delhi" },
  { name: "Goa Medical Council", state: "Goa" },
  { name: "Gujarat Medical Council", state: "Gujarat" },
  { name: "Haryana Medical Council", state: "Haryana" },
  { name: "Himachal Pradesh Medical Council", state: "Himachal Pradesh" },
  { name: "Jammu and Kashmir Medical Council", state: "Jammu and Kashmir" },
  { name: "Jharkhand Medical Council", state: "Jharkhand" },
  { name: "Karnataka Medical Council", state: "Karnataka" },
  { name: "Travancore-Cochin Medical Council (Kerala)", state: "Kerala", slug: "travancore-cochin-medical-council" },
  { name: "Madhya Pradesh Medical Council", state: "Madhya Pradesh" },
  { name: "Maharashtra Medical Council", state: "Maharashtra" },
  { name: "Manipur Medical Council", state: "Manipur" },
  { name: "Meghalaya Medical Council", state: "Meghalaya" },
  { name: "Mizoram Medical Council", state: "Mizoram" },
  { name: "Nagaland Medical Council", state: "Nagaland" },
  { name: "Odisha Council of Medical Registration", state: "Odisha" },
  { name: "Punjab Medical Council", state: "Punjab" },
  { name: "Rajasthan Medical Council", state: "Rajasthan" },
  { name: "Sikkim Medical Council", state: "Sikkim" },
  { name: "Tamil Nadu Medical Council", state: "Tamil Nadu" },
  { name: "Telangana State Medical Council", state: "Telangana" },
  { name: "Tripura State Medical Council", state: "Tripura" },
  { name: "Uttar Pradesh Medical Council", state: "Uttar Pradesh" },
  { name: "Uttarakhand Medical Council", state: "Uttarakhand" },
  { name: "West Bengal Medical Council", state: "West Bengal" },

  // Dental
  { name: "Maharashtra State Dental Council", state: "Maharashtra" },

  // AYUSH
  { name: "Maharashtra Council of Indian Medicine", state: "Maharashtra" },
  { name: "Maharashtra Council of Homoeopathy", state: "Maharashtra" },
  { name: "Delhi Bharatiya Chikitsa Parishad", state: "Delhi" },
  { name: "Delhi Homoeopathic Medicine Board", state: "Delhi" },
  { name: "Gujarat Board of Ayurvedic and Unani Systems of Medicine", state: "Gujarat" },
  { name: "Gujarat Council of Homoeopathic Medicine", state: "Gujarat" },
  { name: "Karnataka Ayurvedic and Unani Practitioners Board", state: "Karnataka" },
  { name: "Karnataka Homoeopathic Board", state: "Karnataka" },
  { name: "Madhya Pradesh Ayurveda, Unani and Naturopathy Board", state: "Madhya Pradesh" },
  { name: "Madhya Pradesh Homoeopathy Council", state: "Madhya Pradesh" },
  { name: "Board of Indian Medicine, Uttar Pradesh", state: "Uttar Pradesh" },
  { name: "Uttar Pradesh Homoeopathic Medicine Board", state: "Uttar Pradesh" },
  { name: "Rajasthan Ayurvedic, Unani, Siddha and Naturopathy Board", state: "Rajasthan" },
  { name: "Rajasthan Homoeopathic Medicine Board", state: "Rajasthan" },
  { name: "Tamil Nadu Board of Indian Medicine", state: "Tamil Nadu" },
  { name: "Tamil Nadu Homoeopathy Medical Council", state: "Tamil Nadu" },
  { name: "Travancore-Cochin Council for Indian Medicine (Kerala)", state: "Kerala", slug: "travancore-cochin-council-for-indian-medicine" },
  { name: "Telangana State Board of Ayurveda, Homoeopathy and Unani", state: "Telangana" },
  { name: "Andhra Pradesh Board of Ayurvedic, Homoeopathy and Unani Medicine", state: "Andhra Pradesh" },
  { name: "West Bengal State Council of Ayurvedic Medicine", state: "West Bengal" },
  { name: "West Bengal Council of Homoeopathic Medicine", state: "West Bengal" },
  { name: "Bihar State Ayurvedic and Unani Medical Council", state: "Bihar" },
  { name: "Punjab Board of Ayurvedic and Unani Systems of Medicine", state: "Punjab" },
  { name: "Haryana Board of Ayurvedic and Unani Systems of Medicine", state: "Haryana" },
];

/**
 * Template slot names from DESIGN_BRIEF.md §7. Only `classic` is built; the
 * rest are reserved and shown as "Coming soon".
 */
export const SEED_TEMPLATE_SLOTS = {
  portfolio: ["Serene Care", "Clinic Modern", "Modern Edge", "Warm Heritage", "Specialist Pro"],
  // Clinic designs with their own colours: slot 3 Fresh Wellness, slot 2 Bright Care, slot 4 Emerald Care (pickers: Design 1, 2, 3).
  clinic: ["Classic", "Bright Care", "Fresh Wellness", "Emerald Care", "Multi-doctor Grid"],
  // DESIGN_BRIEF.md §11: hospital slots 2–5 are reserved without names yet.
  // Hospital slot 2 is hospital design 1 (Prime Care), slot 3 design 2 (Grace Care), slot 4 design 3 (Serene Care).
  hospital: ["Classic", "Prime Care", "Grace Care", "Serene Care", "Hospital Design 5"],
} as const;

/**
 * Clinic categories (MEDIREACH_BUILD_PROMPT.md Phase 1 seeds). `name` is the
 * singular used in titles, `plural` in hub headings; `slug` is the
 * /[city]/clinics/[category] segment and matches the theme key where one exists.
 */
export const SEED_CLINIC_CATEGORIES: readonly {
  name: string;
  plural: string;
  slug: string;
  kind: "clinic" | "hospital";
  defaultThemeKey: ThemeKey;
  icon: ThemeIconKey;
}[] = [
  { name: "General Clinic", plural: "General Clinics", slug: "general-opd", kind: "clinic", defaultThemeKey: "general-opd", icon: "stethoscope" },
  { name: "Skin Clinic", plural: "Skin Clinics", slug: "skin", kind: "clinic", defaultThemeKey: "skin", icon: "sparkles" },
  { name: "Dental Clinic", plural: "Dental Clinics", slug: "dental", kind: "clinic", defaultThemeKey: "dental", icon: "smile" },
  { name: "Eye Clinic", plural: "Eye Clinics", slug: "eye", kind: "clinic", defaultThemeKey: "eye", icon: "eye" },
  { name: "ENT Clinic", plural: "ENT Clinics", slug: "ent", kind: "clinic", defaultThemeKey: "ent", icon: "ear" },
  { name: "Cardiology Clinic", plural: "Cardiology Clinics", slug: "cardiology", kind: "clinic", defaultThemeKey: "cardiology", icon: "heart-pulse" },
  { name: "Ayurveda Clinic", plural: "Ayurveda Clinics", slug: "ayurveda", kind: "clinic", defaultThemeKey: "ayurveda", icon: "leaf" },
  { name: "Homeopathy Clinic", plural: "Homeopathy Clinics", slug: "homeopathy", kind: "clinic", defaultThemeKey: "homeopathy", icon: "droplets" },
  { name: "Physiotherapy Clinic", plural: "Physiotherapy Clinics", slug: "physiotherapy", kind: "clinic", defaultThemeKey: "physiotherapy", icon: "activity" },
  { name: "Children's Clinic", plural: "Children's Clinics", slug: "paediatrics", kind: "clinic", defaultThemeKey: "paediatrics", icon: "baby" },
  { name: "Gynaecology Clinic", plural: "Gynaecology Clinics", slug: "gynaecology", kind: "clinic", defaultThemeKey: "gynaecology", icon: "flower-2" },
  { name: "Orthopaedic Clinic", plural: "Orthopaedic Clinics", slug: "orthopaedics", kind: "clinic", defaultThemeKey: "orthopaedics", icon: "bone" },
  { name: "Multispecialty Clinic", plural: "Multispecialty Clinics", slug: "multispecialty", kind: "clinic", defaultThemeKey: "general-opd", icon: "stethoscope" },
  { name: "Diagnostic Centre", plural: "Diagnostic Centres", slug: "diagnostic-centre", kind: "clinic", defaultThemeKey: "general-opd", icon: "activity" },
  { name: "Hospital", plural: "Hospitals", slug: "small-hospital", kind: "hospital", defaultThemeKey: "small-hospital", icon: "hospital" },
  // Hospital types (the same list as "Type of hospital" on the website form). All start on the hospital design.
  { name: "Multi-speciality Hospital", plural: "Multi-speciality Hospitals", slug: "multispecialty-hospital", kind: "hospital", defaultThemeKey: "small-hospital", icon: "hospital" },
  { name: "General Hospital", plural: "General Hospitals", slug: "general-hospital", kind: "hospital", defaultThemeKey: "small-hospital", icon: "hospital" },
  { name: "Maternity Hospital", plural: "Maternity Hospitals", slug: "maternity-hospital", kind: "hospital", defaultThemeKey: "small-hospital", icon: "flower-2" },
  { name: "Children's Hospital", plural: "Children's Hospitals", slug: "childrens-hospital", kind: "hospital", defaultThemeKey: "small-hospital", icon: "baby" },
  { name: "Orthopaedic Hospital", plural: "Orthopaedic Hospitals", slug: "orthopaedic-hospital", kind: "hospital", defaultThemeKey: "small-hospital", icon: "bone" },
  { name: "Surgical Hospital", plural: "Surgical Hospitals", slug: "surgical-hospital", kind: "hospital", defaultThemeKey: "small-hospital", icon: "activity" },
  { name: "Eye Hospital", plural: "Eye Hospitals", slug: "eye-hospital", kind: "hospital", defaultThemeKey: "small-hospital", icon: "eye" },
  { name: "ENT Hospital", plural: "ENT Hospitals", slug: "ent-hospital", kind: "hospital", defaultThemeKey: "small-hospital", icon: "ear" },
];

export { DEFAULT_HOSPITAL_CATEGORY } from "@/lib/constants";
