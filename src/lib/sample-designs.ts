import type { TemplateKey } from "@/lib/constants";
import { GENERAL_DOCTOR_CATEGORY, categoryPhotoGroup, doctorCategory, type DoctorCategory } from "@/templates/doctor-categories";
import type { PhotoGroup } from "@/templates/shared/specialty-photos";

/** The first five designs: general physicians and consultants. */
const GENERAL = [GENERAL_DOCTOR_CATEGORY] as const;

/**
 * The portfolio designs shown on sample pages: five general ones, then the
 * specialty designs (each made for one doctor category). Flip `ready` as each one is
 * built. `sample` is the example doctor the design gallery opens it with
 * (/sample/{sample}?design={key}); demo doctors live in fixtures/demo-doctors.
 * `colours` / `swatches` describe the design (its visiting card has the same).
 */
export interface SampleDesign {
  key: TemplateKey;
  name: string;
  ready: boolean;
  sample: string;
  colours: string;
  swatches: [string, string, string];
  /** Doctor categories whose picker offers it (templates/doctor-categories.ts), in this list's order. */
  categories: readonly string[];
}

export const SAMPLE_DESIGNS: SampleDesign[] = [
  { key: "classic", name: "Serene Care", ready: true, sample: "rhea-sardesai", colours: "Plum with soft rose", swatches: ["#55275A", "#F6A8BC", "#F5E8F3"], categories: GENERAL },
  { key: "t2", name: "Clinic Modern", ready: true, sample: "arnav-deshpande", colours: "Navy with teal", swatches: ["#0B2545", "#0D9488", "#F3F8FD"], categories: GENERAL },
  { key: "t3", name: "Modern Edge", ready: true, sample: "siddharth-rane", colours: "Ink, cobalt and signal orange", swatches: ["#0D1422", "#2445E0", "#E8591F"], categories: GENERAL },
  { key: "t4", name: "Warm Heritage", ready: true, sample: "prachi-bhave", colours: "Forest green, terracotta and saffron", swatches: ["#1F4A3A", "#B4522C", "#E0A33A"], categories: GENERAL },
  { key: "t5", name: "Specialist Pro", ready: true, sample: "kunal-bhatia", colours: "Slate with crimson", swatches: ["#0F1B2D", "#C21E3A", "#F3F6FA"], categories: GENERAL },
  { key: "t6", name: "Lumen", ready: true, sample: "neel-khandekar", colours: "Deep indigo, iris and peach", swatches: ["#231C47", "#5B3FD0", "#F7A58B"], categories: ["dermatologist"] },
  { key: "t7", name: "Blush", ready: true, sample: "mahika-rajwade", colours: "Deep wine, rose and blush with gold", swatches: ["#3F1020", "#C2334D", "#F8E3DF"], categories: ["dermatologist"] },
  { key: "t8", name: "Terra", ready: true, sample: "rutvik-mandke", colours: "Charcoal, terracotta and sand with sage", swatches: ["#1E1B18", "#B4573A", "#EFE5D7"], categories: ["dermatologist"] },
  { key: "t9", name: "Zest", ready: true, sample: "kabir-sequeira", colours: "Near-black, lime and chalk white", swatches: ["#111511", "#C8F04A", "#F6F7F2"], categories: ["dentist"] },
  { key: "t10", name: "Coral", ready: true, sample: "tanvi-kamat", colours: "Deep sea blue, coral and shell white", swatches: ["#0F2F44", "#F2684F", "#FBF7F2"], categories: ["dentist"] },
  { key: "t11", name: "Mint", ready: true, sample: "rohan-mehendale", colours: "Bottle green, fresh mint and white", swatches: ["#0C3326", "#6EE7B7", "#F2F9F5"], categories: ["dentist"] },
  { key: "t12", name: "Neem", ready: true, sample: "ketan-abhyankar", colours: "Deep forest green, antique gold and ivory", swatches: ["#0F2A1D", "#C9A45C", "#F6F3EA"], categories: ["ayurveda"] },
  { key: "t13", name: "Chandan", ready: true, sample: "mrunal-gadgil", colours: "Olive green, turmeric and sandalwood cream", swatches: ["#232B17", "#E2A82B", "#F5EDDF"], categories: ["ayurveda"] },
  { key: "t14", name: "Tamra", ready: true, sample: "nikhil-panicker", colours: "Madder maroon, copper and kasavu gold on cream", swatches: ["#5E1B22", "#C47A3F", "#F8F1E4"], categories: ["ayurveda"] },
  { key: "t15", name: "Cobalt", ready: true, sample: "anirudh-bapat", colours: "Cobalt and navy, white globules and arnica yellow", swatches: ["#1D3561", "#2A55A0", "#F2B632"], categories: ["homeopathy"] },
  { key: "t16", name: "Iris", ready: true, sample: "sharmila-phadnis", colours: "Aubergine and iris violet on lilac, with calendula orange", swatches: ["#24122F", "#5B3D9A", "#EF8A2C"], categories: ["homeopathy"] },
  { key: "t17", name: "Sepia", ready: true, sample: "pranav-shenoy", colours: "Sepia-ink browns on parchment, with sea teal", swatches: ["#2A1D15", "#8A5634", "#1B6163"], categories: ["homeopathy"] },
];

/** The designs made for the same doctor category as `d` (its picker group), in list order. */
export const doctorDesignPeers = (d: SampleDesign): SampleDesign[] => SAMPLE_DESIGNS.filter((x) => x.categories[0] === d.categories[0]);

/** A doctor design's number within its category ("Design 1" of the dermatologist designs). */
export const doctorDesignNumber = (d: SampleDesign): number => doctorDesignPeers(d).indexOf(d) + 1;

/** Who a specialty design is for ("Dermatologist"); none for the general designs. */
export function doctorDesignAudience(d: SampleDesign): string | undefined {
  const c = doctorCategory(d.categories[0]);
  return c && c.value !== GENERAL_DOCTOR_CATEGORY ? c.audience : undefined;
}

/** The category a doctor design is made for (general physician / consultant for the first five and any unknown key). */
export function doctorDesignCategory(design: string | undefined): DoctorCategory {
  const d = SAMPLE_DESIGNS.find((x) => x.key === design);
  return doctorCategory(d?.categories[0]) ?? doctorCategory(GENERAL_DOCTOR_CATEGORY)!;
}

/** The photo set a doctor design shows: its category's own, else (general designs) the one from the doctor's specialties. */
export function doctorDesignPhotoGroup(design: string | undefined, fromSpecialty: PhotoGroup | undefined): PhotoGroup | undefined {
  const c = doctorDesignCategory(design);
  return c.value === GENERAL_DOCTOR_CATEGORY ? fromSpecialty : (categoryPhotoGroup(c) ?? fromSpecialty);
}
