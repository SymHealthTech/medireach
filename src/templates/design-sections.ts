import type { DoctorTemplateKey, TemplateKey } from "@/lib/constants";
import { siteDesignByValue } from "@/templates/site-designs";

/**
 * The sections of each website design, in page order, for "Sections to show"
 * in every form (Get started, the team's editors, the owner's dashboard).
 * `id` is the section's id on the page (its menu link is `#id`). Locked
 * sections (the top of the page, contact, timings, safety notes) always show.
 *
 * Hidden sections are stored per design, like own photos (`"<design>:<id>"`
 * in `hiddenSections`), because each design has its own sections; switching
 * back to a design brings its choices back. The templates leave a hidden
 * section (and its menu link) out of the page altogether.
 */
export type SectionKind = "doctor" | "clinic" | "hospital";

export interface DesignSection {
  id: string;
  label: string;
  /** What it shows, in a few words. */
  hint?: string;
  /** Always on the page. */
  locked?: boolean;
  /** Only on the page when this is filled in (said in the form). */
  needs?: string;
}

type Def = string | [id: string, label: string, hint?: string];

const COMMON: Record<string, Omit<DesignSection, "id">> = {
  // Doctors
  top: { label: "Top of the page", hint: "Name, photo, degrees and the call buttons", locked: true },
  about: { label: "About", hint: "Your story and introduction" },
  services: { label: "Services", hint: "Your services list", needs: "services" },
  conditions: { label: "Conditions treated", hint: "The conditions patients come for", needs: "conditions treated" },
  concerns: { label: "Concerns", hint: "What patients come in for, grouped by area" },
  treatments: { label: "Treatments", hint: "Your treatments with short explanations", needs: "services" },
  education: { label: "Education and training", hint: "Degrees and where you trained" },
  credentials: { label: "Credentials", hint: "Degrees, registration, memberships and awards" },
  recognition: { label: "Awards and memberships", needs: "awards or memberships" },
  clinics: { label: "Clinics and timings", hint: "Addresses, days and hours", locked: true },
  appointment: { label: "Appointment and contact", hint: "Call, WhatsApp and directions", locked: true },
  beyond: { label: "Beyond medicine", hint: "Your interests and story", needs: "interests or your story" },
  "health-tips": { label: "Health tips", hint: "Two short, general articles for your specialty" },
  gallery: { label: "Photo gallery", needs: "gallery photos" },
  faq: { label: "Questions and answers", hint: "Common questions patients ask" },
  // Clinics and hospitals
  hero: { label: "Top of the page", hint: "Name, photos and the call buttons", locked: true },
  doctors: { label: "Doctors", hint: "The doctors who see patients here", needs: "doctors" },
  timings: { label: "Timings", hint: "Days and hours", locked: true },
  facilities: { label: "Facilities", hint: "Facilities and equipment", needs: "facilities or equipment" },
  guides: { label: "Treatment guides", hint: "Short guides to common treatments" },
  journal: { label: "Treatment notes", hint: "Short notes on common treatments" },
  contact: { label: "Location", hint: "Map, address and directions", locked: true },
  "quick-facts": { label: "Quick facts", hint: "A short summary near the end of the page" },
  consultation: { label: "Your first visit", hint: "What happens at the first consultation" },
  homoeopathy: { label: "Understanding homoeopathy", hint: "A short introduction for patients" },
  ayurveda: { label: "Understanding Ayurveda", hint: "A short introduction for patients" },
  panchakarma: { label: "Panchakarma", hint: "The five actions, explained" },
  departments: { label: "Departments", needs: "departments" },
  insurance: { label: "Insurance and awards", needs: "insurance or awards" },
};

const SAFETY = "Safety information for patients: always shown";

const build = (defs: Def[]): DesignSection[] =>
  defs.map((d) => {
    if (typeof d === "string") {
      const c = COMMON[d];
      if (!c) throw new Error(`design-sections: no label for "${d}"`);
      return { id: d, ...c };
    }
    const [id, label, hint] = d;
    // A design's own name for a common section keeps its "needs"; its own hint replaces the common one.
    return { ...COMMON[id], id, label, hint };
  });

/** Safety notes in specialty designs: always shown. */
const ALWAYS = new Set(["safety", "alongside"]);

/** Doctor designs, by template slot. */
const DOCTOR: Record<DoctorTemplateKey, Def[]> = {
  classic: ["top", "about", "services", "conditions", "education", "clinics", "appointment", "recognition", "beyond", "health-tips", "gallery", "faq"],
  t2: ["top", "about", "services", "education", "clinics", "appointment", "recognition", "beyond", "health-tips", "gallery", "faq"],
  t3: ["top", "about", "services", "conditions", "education", "clinics", "appointment", "recognition", "beyond", "health-tips", "gallery", "faq"],
  t4: ["top", "about", "services", "conditions", "education", "clinics", "appointment", "recognition", "beyond", "health-tips", "gallery", "faq"],
  t5: ["top", "about", "services", "conditions", "credentials", "clinics", "appointment", "beyond", "health-tips", "gallery", "faq"],
  // Dermatology
  t6: ["top", "about", "concerns", "treatments", "credentials", "clinics", "appointment", "beyond", "health-tips", "gallery", "faq"],
  t7: ["top", "about", "concerns", "treatments", "credentials", "clinics", "appointment", "beyond", "health-tips", "gallery", "faq"],
  t8: ["top", "about", "concerns", "treatments", "credentials", "clinics", "appointment", "beyond", "health-tips", "gallery", "faq"],
  // Dental
  t9: ["top", "about", ["teeth", "Tooth map", "An interactive chart of adult and children's teeth"], "concerns", "treatments", ["care", "Daily care", "Brushing guide with a two-minute timer"], "credentials", "clinics", "appointment", "beyond", "health-tips", "gallery", "faq"],
  t10: ["top", "about", ["ages", "Care at every age", "Dental care from children to seniors"], "concerns", "treatments", ["first-aid", "Dental first aid", "What to do in a dental emergency"], "credentials", "clinics", "appointment", "beyond", "health-tips", "gallery", "faq"],
  t11: ["top", "about", ["first-visit", "Your first visit", "Step by step"], "concerns", "treatments", ["myths", "Myth or fact", "Flip cards on common beliefs"], "credentials", "clinics", "appointment", "beyond", "health-tips", "gallery", "faq"],
  // Ayurveda
  t12: ["top", "about", "ayurveda", ["consultation", "Your first consultation", "What happens at the first visit"], "treatments", "conditions", ["rhythm", "Daily and seasonal routine", "Dinacharya and Ritucharya"], ["safety", "Taking medicines safely", SAFETY], "credentials", "clinics", "appointment", "beyond", "health-tips", "gallery", "faq"],
  t13: ["top", "about", ["prakriti", "Constitution check", "A short Prakriti questionnaire"], ["consultation", "Your first consultation", "What happens at the first visit"], "treatments", "panchakarma", "conditions", ["food", "Food and the seasons", "The six tastes and the season now"], ["safety", "Taking medicines safely", SAFETY], "credentials", "clinics", "appointment", "beyond", "health-tips", "gallery", "faq"],
  t14: ["top", "about", ["approach", "The approach", "A plan in four parts"], ["doshas", "The three doshas", "Vata, pitta and kapha"], ["body", "Seven tissues", "The dhatus and agni"], ["consultation", "Your first consultation", "What happens at the first visit"], "treatments", "panchakarma", "conditions", ["seasons", "The seasons", "Ritucharya through the year"], ["safety", "Taking medicines safely", SAFETY], "credentials", "clinics", "appointment", "beyond", "health-tips", "gallery", "faq"],
  // Homoeopathy
  t15: ["top", "about", ["case", "Your case history", "The parts of a first consultation"], ["course", "The course of care", "Recent and long-standing illness"], ["medicines", "Your medicine", "Potencies and forms, explained"], ["care", "Care offered", "Your services"], "conditions", ["taking", "Before each dose", "The usual advice for taking the medicine"], ["alongside", "Alongside your other care", SAFETY], "credentials", "clinics", "appointment", "beyond", "health-tips", "gallery", "faq"],
  t16: ["top", "about", ["case", "Your case history", "The parts of a first consultation"], ["course", "The course of care", "Recent and long-standing illness"], ["medicines", "Your medicine", "Potencies and forms, explained"], ["care", "Care offered", "Your services"], "conditions", ["taking", "Before each dose", "The usual advice for taking the medicine"], ["alongside", "Alongside your other care", SAFETY], "credentials", "clinics", "appointment", "beyond", "health-tips", "gallery", "faq"],
  t17: ["top", "about", ["case", "Your case history", "The parts of a first consultation"], ["course", "The course of care", "Recent and long-standing illness"], ["medicines", "Reading the label", "An example medicine label to explore"], ["care", "Care offered", "Your services"], "conditions", ["taking", "Before each dose", "The usual advice for taking the medicine"], ["alongside", "Alongside your other care", SAFETY], "credentials", "clinics", "appointment", "beyond", "health-tips", "gallery", "faq"],
};

const CLINIC_TAIL: Def[] = ["gallery", "appointment", "contact", "quick-facts"];

/** Clinic designs, by layout slot (see SITE_DESIGNS for the design names). */
const CLINIC: Partial<Record<TemplateKey, Def[]>> = {
  // General: Bright Care (t2), Fresh Wellness (t3), Emerald Care (t4)
  t2: ["hero", "about", "services", "doctors", "timings", "facilities", ...CLINIC_TAIL],
  t3: ["hero", "about", "services", "doctors", "timings", "facilities", ...CLINIC_TAIL],
  t4: ["hero", "about", "services", "doctors", "timings", "facilities", ...CLINIC_TAIL],
  // Skin: Radiance, Velvet, Aura
  t5: ["hero", "about", ["treatments", "Treatments", "What the clinic treats"], "journal", "doctors", "timings", "facilities", ...CLINIC_TAIL],
  t6: ["hero", "about", ["treatments", "Treatments", "What the clinic treats"], "journal", "doctors", "timings", "facilities", ...CLINIC_TAIL],
  t7: ["hero", "about", ["treatments", "Treatments", "What the clinic treats"], "journal", "doctors", "timings", "facilities", ...CLINIC_TAIL],
  // Dental: Pearl, Frost, Sorbet
  t8: ["hero", "about", ["treatments", "Treatments", "What the clinic treats"], "guides", "doctors", "facilities", "timings", ...CLINIC_TAIL],
  t9: ["hero", "about", ["treatments", "Treatments", "What the clinic treats"], "guides", "doctors", "facilities", "timings", ...CLINIC_TAIL],
  t10: ["hero", "about", ["treatments", "Treatments", "What the clinic treats"], "guides", "doctors", "facilities", "timings", ...CLINIC_TAIL],
  // Homoeopathy: Arnica, Pulsatilla, Calendula
  t11: ["hero", "about", "homoeopathy", ["treatments", "What we help with", "Conditions and services"], "consultation", ["guides", "Clinic notes", "Short notes from the clinic"], "doctors", "facilities", "timings", ...CLINIC_TAIL],
  t12: ["hero", "about", "homoeopathy", ["treatments", "What we help with", "Conditions and services"], "consultation", ["guides", "Clinic notes", "Short notes from the clinic"], "doctors", "facilities", "timings", ...CLINIC_TAIL],
  t13: ["hero", "about", "consultation", "homoeopathy", ["treatments", "What we help with", "Conditions and services"], ["journey", "After the first visit", "Follow-up visits, step by step"], ["guides", "Clinic notes", "Short notes from the clinic"], "doctors", "facilities", "timings", ...CLINIC_TAIL],
  // Ayurveda: Tulsi, Kesar, Kamal
  t14: ["hero", "about", "ayurveda", ["treatments", "Treatments and therapies"], "consultation", "panchakarma", ["rhythm", "Daily and seasonal routine", "Dinacharya and ritucharya"], ["guides", "Clinic notes", "Short notes from the clinic"], ["doctors", "Physicians", "The physicians who see patients here"], "facilities", "timings", ...CLINIC_TAIL],
  t15: ["hero", "about", "ayurveda", ["tastes", "Food as care", "The six tastes"], ["treatments", "Treatments and therapies"], "consultation", "panchakarma", ["rhythm", "Daily routine", "Dinacharya"], ["guides", "Clinic notes", "Short notes from the clinic"], ["doctors", "Physicians", "The physicians who see patients here"], "faq", "facilities", "timings", ...CLINIC_TAIL],
  t16: ["hero", "about", "ayurveda", ["nature", "Your nature", "Prakriti, explained"], ["treatments", "Treatments and therapies"], ["therapies", "Kerala therapies", "Keraleeya chikitsa"], "consultation", ["seasons", "The seasons", "Ritucharya through the year"], ["guides", "Clinic notes", "Short notes from the clinic"], ["doctors", "Physicians", "The physicians who see patients here"], "facilities", "timings", ...CLINIC_TAIL],
};

/** Hospital designs, by layout slot: Prime Care (t2), Grace Care (t3), Serene Care (t4). */
const HOSPITAL: Partial<Record<TemplateKey, Def[]>> = {
  t2: ["hero", "about", "departments", ["treatments", "Treatments and procedures", "Procedures with photos and descriptions"], ["services", "Services", "Your services list"], "doctors", ["hours", "Beds and hours", "Beds, OPD and visiting hours"], "facilities", "insurance", "gallery", "appointment", "contact", "quick-facts"],
  t3: ["hero", "about", ["specialities", "Specialities", "Your departments"], ["treatments", "Treatments and procedures", "Procedures with photos and descriptions"], ["services", "Services", "Your services list"], "doctors", ["patient-info", "Patient and visitor information", "Beds, OPD and visiting hours"], "facilities", "gallery", "appointment", "contact"],
  t4: ["hero", "about", "departments", ["treatments", "Treatments and procedures", "Procedures with photos and descriptions"], ["services", "Services", "Your services list"], "doctors", ["hours", "Hours and beds", "Beds, OPD and visiting hours"], "facilities", "insurance", "gallery", "appointment", "contact", "quick-facts"],
};

const cache = new Map<string, DesignSection[]>();
function sectionsOf(table: Partial<Record<string, Def[]>>, slot: string, cacheKey: string): DesignSection[] {
  const hit = cache.get(cacheKey);
  if (hit) return hit;
  const defs = table[slot];
  if (!defs) return [];
  const list = build(defs).map((s) => (ALWAYS.has(s.id) ? { ...s, locked: true } : s));
  cache.set(cacheKey, list);
  return list;
}

/** The layout slot behind a design value ("bright-care" → "t2"; doctors' values are their slots). */
export function sectionSlot(kind: SectionKind, design: string): string | undefined {
  if (kind === "doctor") return design in DOCTOR ? design : undefined;
  return siteDesignByValue(kind, design)?.key;
}

/** A design's sections in page order (empty for a design without its own layout). */
export function designSections(kind: SectionKind, design: string): DesignSection[] {
  const slot = sectionSlot(kind, design);
  if (!slot) return [];
  return sectionsOf(kind === "doctor" ? DOCTOR : kind === "clinic" ? CLINIC : HOSPITAL, slot, `${kind}:${slot}`);
}

/** Sections that may be hidden (not locked). */
export const hideableSections = (kind: SectionKind, design: string) => designSections(kind, design).filter((s) => !s.locked);

/** Doctors: Health tips have their own switch (showHealthTips / the form's "healthTips"). */
export const TIPS_SECTION = "health-tips";

/** The stored form of a hidden section: one string per design and section. */
export const hiddenKey = (design: string, id: string) => `${design}:${id}`;

/** Ids hidden in this design, from the stored list. */
export function hiddenFor(list: readonly string[] | undefined, design: string): string[] {
  if (!list?.length || !design) return [];
  const pre = `${design}:`;
  return list.filter((k) => k.startsWith(pre)).map((k) => k.slice(pre.length));
}

/** Hide or show one section of a design. */
export function setSectionHidden(list: readonly string[], design: string, id: string, hidden: boolean): string[] {
  const key = hiddenKey(design, id);
  const rest = list.filter((k) => k !== key);
  return hidden ? [...rest, key] : rest;
}

/** Show every section of a design again. */
export const showAllSections = (list: readonly string[], design: string) => list.filter((k) => !k.startsWith(`${design}:`));

/** Only real, hideable sections survive a save (old or made-up keys are dropped), once each. */
export function cleanHiddenSections(kinds: SectionKind | readonly SectionKind[], list: readonly unknown[] | undefined): string[] {
  const all = typeof kinds === "string" ? [kinds] : kinds;
  const out: string[] = [];
  for (const raw of list ?? []) {
    if (typeof raw !== "string") continue;
    const at = raw.indexOf(":");
    if (at < 1) continue;
    const design = raw.slice(0, at);
    const id = raw.slice(at + 1);
    // Doctors' health tips have their own switch.
    const ok = all.some((kind) => !(kind === "doctor" && id === TIPS_SECTION) && hideableSections(kind, design).some((s) => s.id === id));
    if (!ok) continue;
    if (!out.includes(raw)) out.push(raw);
  }
  return out;
}

/** Most hidden sections one record can keep (every design together). */
export const HIDDEN_SECTIONS_MAX = 400;

/** For templates: is this section on the page? */
export const sectionShown =
  (hidden: readonly string[] | undefined) =>
  (id: string): boolean =>
    !hidden?.includes(id);

/** For templates: menu links without the hidden sections' links. */
export function visibleLinks<T extends { href: string }>(hidden: readonly string[] | undefined, links: T[]): T[] {
  if (!hidden?.length) return links;
  return links.filter((l) => !(l.href.startsWith("#") && hidden.includes(l.href.slice(1))));
}

/** Every slot with sections, for tests. */
export const SECTION_TABLES = { doctor: DOCTOR, clinic: CLINIC, hospital: HOSPITAL } as const;
