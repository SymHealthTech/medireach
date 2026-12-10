import { CLINIC_DESIGNS, siteDesignByValue } from "@/templates/site-designs";
import { PHOTO_GROUP_LABEL, PHOTO_SETS, photoGroupFor, type PhotoGroup, type SpecialtyPhotos, type StockPhoto } from "@/templates/shared/specialty-photos";

/**
 * The stock photos each website design ships with, and what a doctor, clinic
 * or hospital can change about a design.
 *
 * Every design shows a few stock photos (the hero slideshow, an about photo, a
 * wide photo band). The forms show them right after the design is chosen, so
 * the customer can keep each one or replace it with their own photo. Their own
 * photos are stored per design (`DesignPhoto.design`), so switching back to a
 * design brings its photos back. Templates read their defaults from here, so
 * the forms always show exactly what the website shows.
 *
 * Pure module: used by templates (server), forms (browser) and the importer.
 */

export type DesignKind = "doctor" | "clinic" | "hospital";

/** One replaced stock photo, as stored on a doctor or a site. */
export interface DesignPhoto {
  /** Doctor: the portfolio design key ("t3"); clinic/hospital: the picker value ("bright-care"); health tips: "tips". */
  design: string;
  /** "hero-1", "about", "band", "tip-<slug>"… */
  slot: string;
  publicId: string;
  url: string;
}

/** Health tip covers belong to the articles, not to a design: they stay when the design changes. */
export const TIPS_DESIGN = "tips";
export const tipSlot = (slug: string) => `tip-${slug}`;

/** Slot → photo URL for one design (what templates read). */
export type DesignPhotoMap = Record<string, string>;

export const designPhotoMap = (list: readonly Pick<DesignPhoto, "design" | "slot" | "url">[] | undefined, design: string): DesignPhotoMap =>
  Object.fromEntries((list ?? []).filter((p) => p.design === design && p.url).map((p) => [p.slot, p.url]));

/** A stock photo as the forms show it: where it appears on the website and its default image. */
export interface DesignPhotoSlot {
  key: string;
  label: string;
  /** Where it appears ("Top slideshow"), for grouping. */
  group: string;
  src: string;
  alt: string;
  /** Width / height of how the website shows it (for the preview box). */
  aspect: number;
  /** Extra line in the form ("Shown until you add clinic photos"). */
  note?: string;
}

// ---------------------------------------------------------------------------
// Doctor designs: photos come from the specialty library (specialty-photos.ts)
// ---------------------------------------------------------------------------

/** Design 1 (Serene Care) has its own general photos for doctors without a specialty set. */
const SERENE = "/templates/serene-care";
export const SERENE_CARE_PHOTOS: SpecialtyPhotos = {
  key: "general",
  hero: [
    { src: `${SERENE}/hero-1.jpg`, alt: "A doctor checking a patient in a bright clinic" },
    { src: `${SERENE}/hero-2.jpg`, alt: "A doctor talking with a patient" },
    { src: `${SERENE}/hero-3.jpg`, alt: "A doctor writing a prescription at her desk" },
    { src: `${SERENE}/hero-4.jpg`, alt: "A blood pressure check in the clinic" },
  ],
  band: { src: `${SERENE}/band.jpg`, alt: "A doctor listening to a patient's chest" },
  side: { src: `${SERENE}/side.jpg`, alt: "A doctor listening to a patient and taking notes" },
  feature: { src: `${SERENE}/feature.jpg`, alt: "A doctor in consultation with patients" },
};

type DoctorSlot = "band" | "side" | "feature";
/** Which photos of the set each doctor design shows, and what it calls them. */
const DOCTOR_PHOTO_USE: Record<string, { fallback?: SpecialtyPhotos; extra: Partial<Record<DoctorSlot, string>> }> = {
  classic: { fallback: SERENE_CARE_PHOTOS, extra: { band: "Wide photo band", side: "Appointments photo", feature: "Services photo" } },
  t2: { extra: { band: "Wide photo band", side: "About section photo", feature: "Services photo" } },
  t3: { extra: { band: "Wide photo band", side: "About section photo", feature: "Services photo" } },
  t4: { extra: { band: "Wide photo band", side: "Side photo", feature: "About section photo" } },
  t5: { extra: { band: "Wide photo band", side: "Side photo" } },
  // Lumen (dermatologists): always the skin set (its category's photos).
  t6: { extra: { band: "Your visit photo", side: "Conditions photo", feature: "Services photo" } },
  // Blush (dermatologists): the skin set too.
  t7: { extra: { band: "Treatments photo", side: "Conditions photo", feature: "About section photo" } },
  // Terra (dermatologists): the skin set too; the hero photos make the strip under the hero.
  t8: { extra: { band: "Your visit photo", side: "Concerns photo", feature: "About section photo" } },
  // Zest (dentists): the dental set; the hero photos make the stack beside the portrait.
  t9: { extra: { band: "Your visit photo", side: "Daily care photo", feature: "About section photo" } },
  // Coral (dentists): the dental set; the first hero photo is the small round one beside the mirror.
  t10: { extra: { band: "Wide photo band", side: "Concerns photo", feature: "About section photo" } },
  // Mint (dentists): the dental set; the hero photos fade in the two capsules beside the portrait.
  t11: { extra: { band: "Wide photo band", side: "Concerns photo", feature: "About section photo" } },
  // Neem (Ayurveda doctors): the Ayurveda set; the hero photos fill the full-width slideshow behind the name.
  t12: { extra: { band: "Wide photo band", side: "Conditions photo", feature: "About section photo" } },
  // Chandan (Ayurveda doctors): the Ayurveda set; the hero photos wipe one into the next in the tall panel beside the name.
  t13: { extra: { band: "Medicines photo", side: "Conditions photo", feature: "About section photo" } },
  // Tamra (Ayurveda doctors): the Ayurveda set; the hero photos open one over the next across the full width, behind the name.
  t14: { extra: { band: "Medicines safety backdrop", side: "Conditions photo", feature: "About section photo" } },
  // Cobalt (homoeopathic doctors): the homoeopathy set; each hero photo spreads over the last from a drop, behind the name.
  t15: { extra: { band: "Safety backdrop", side: "Conditions photo", feature: "About section photo" } },
  // Iris (homoeopathic doctors): the homoeopathy set; the hero photos glide past the portrait arch.
  t16: { extra: { band: "Taking your medicine photo", side: "Conditions photo", feature: "About section photo" } },
  // Sepia (homoeopathic doctors): the homoeopathy set; the hero photos take turns in the two prints beside the portrait, developing from sepia.
  t17: { extra: { band: "Before each dose photo", side: "Conditions photo", feature: "About section photo" } },
};

const ASPECT = { hero: 16 / 10, band: 16 / 7, side: 4 / 5, feature: 4 / 3, about: 4 / 3, inset: 1 } as const;

/** The photo set a doctor design starts from: their specialty's, else the design's own, else general clinic photos. */
export function doctorBasePhotos(design: string, group: PhotoGroup | undefined): SpecialtyPhotos {
  return group ? PHOTO_SETS[group] : (DOCTOR_PHOTO_USE[design]?.fallback ?? PHOTO_SETS.general);
}

/** A doctor design's photos with the doctor's own photos in place of the stock ones they replaced. */
export function withDesignPhotos(photos: SpecialtyPhotos, own: DesignPhotoMap | undefined): SpecialtyPhotos {
  if (!own || !Object.keys(own).length) return photos;
  const swap = (p: StockPhoto, slot: string): StockPhoto => (own[slot] ? { ...p, src: own[slot]! } : p);
  return {
    ...photos,
    hero: photos.hero.map((p, i) => swap(p, `hero-${i + 1}`)),
    band: swap(photos.band, "band"),
    side: swap(photos.side, "side"),
    feature: swap(photos.feature, "feature"),
  };
}

/** The specialty photo set for specialty slugs (primary first) and a system of medicine, as the website picks it. */
export function photoGroupFromSlugs(slugs: readonly string[], system?: string): PhotoGroup | undefined {
  const named = (slug: string) => ({ slug, name: slug, plural: slug });
  return photoGroupFor({ primarySpecialty: slugs[0] ? named(slugs[0]) : undefined, secondarySpecialties: slugs.slice(1).map(named), systemOfMedicine: system ?? "" });
}

function doctorSlots(design: string, group: PhotoGroup | undefined): DesignPhotoSlot[] {
  const use = DOCTOR_PHOTO_USE[design] ?? DOCTOR_PHOTO_USE.classic!;
  const set = doctorBasePhotos(design, group);
  return [
    ...set.hero.map((p, i) => ({ key: `hero-${i + 1}`, label: `Slideshow photo ${i + 1}`, group: "Top slideshow", src: p.src, alt: p.alt, aspect: ASPECT.hero })),
    ...(Object.entries(use.extra) as [DoctorSlot, string][]).map(([slot, label]) => ({ key: slot, label, group: "Other photos", src: set[slot].src, alt: set[slot].alt, aspect: ASPECT[slot] })),
  ];
}

// ---------------------------------------------------------------------------
// Clinic and hospital designs: each has its own stock photos (public/templates/<design>)
// ---------------------------------------------------------------------------

export interface SiteStock {
  hero: StockPhoto[];
  /** About section: shown when the site's own first photo isn't there (or replaces it when set). */
  about?: StockPhoto;
  /** Bright Care's small about photo. */
  aboutInset?: StockPhoto;
  /** A wide photo band further down the page. */
  band?: StockPhoto;
}

const stock = (dir: string, hero: [string, string][], about?: string, band?: string, extra: Partial<SiteStock> = {}): SiteStock => ({
  hero: hero.map(([file, alt]) => ({ src: `/templates/${dir}/${file}.jpg`, alt })),
  ...(about ? { about: { src: `/templates/${dir}/${about.split("|")[0]}.jpg`, alt: about.split("|")[1] ?? "" } } : {}),
  ...(band ? { band: { src: `/templates/${dir}/${band.split("|")[0]}.jpg`, alt: band.split("|")[1] ?? "" } } : {}),
  ...extra,
});

/** By picker value (site-designs.ts). Keep in step with each design's template, which reads its photos from here. */
export const SITE_STOCK: Record<string, SiteStock> = {
  "fresh-wellness": stock(
    "fresh-wellness",
    [
      ["hero-1", "Doctor checking an elderly patient with a stethoscope"],
      ["hero-2", "Doctor talking with a patient at the clinic desk"],
      ["hero-3", "Clean, bright consultation room"],
      ["hero-4", "Doctor checking a patient's blood pressure"],
    ],
    "family|A family at home",
    "band|Grandparents laughing with their grandchild in the garden",
  ),
  "bright-care": stock(
    "bright-care",
    [
      ["hero-1", "Bright, clean clinic waiting area"],
      ["hero-2", "Doctor talking with a patient during a consultation"],
      ["hero-3", "Clinic reception desk"],
      ["hero-4", "Doctor with a mother and child at the clinic"],
      ["hero-5", "Blood pressure being measured at the clinic"],
    ],
    "consult|Doctor consulting a patient",
    "family|A family together at home",
    { aboutInset: { src: "/templates/bright-care/child.jpg", alt: "Doctor checking a child" } },
  ),
  "emerald-care": stock(
    "emerald-care",
    [
      ["hero-1", "Doctor talking with a patient in the clinic"],
      ["hero-2", "Doctor checking a patient's blood pressure"],
      ["hero-3", "Doctor with a patient in a bright clinic room"],
    ],
    "about|Grandparents with their grandchild",
    "band|A family together",
  ),
  radiance: stock(
    "radiance",
    [
      ["hero-1", "A young woman with clear skin"],
      ["hero-2", "A facial skin treatment in a clinic"],
      ["hero-3", "A woman with her eyes closed in warm sunlight"],
    ],
    "about|A laser facial in a bright treatment room",
    "band|Skin care at the clinic",
  ),
  velvet: stock(
    "velvet",
    [
      ["hero-1", "A woman with her eyes closed, in black and white"],
      ["hero-2", "A smiling young woman with a bindi"],
      ["hero-3", "A woman with her eyes closed, hands at her face"],
    ],
    "about|A bright skin clinic treatment room",
    "band|Skin care at the clinic",
  ),
  aura: stock(
    "aura",
    [
      ["reel-1", "A young woman touching the skin under her eye"],
      ["reel-2", "A young woman in a blue sari"],
      ["reel-4", "A woman in a robe in warm window light"],
      ["reel-5", "A woman with long curly hair in golden light"],
      ["reel-6", "A smiling woman in traditional jewellery"],
    ],
    "about|A peel being applied with a fan brush",
    "band|Skin care at the clinic",
  ),
  pearl: stock(
    "pearl",
    [
      ["hero-1", "A dentist talking with a patient in a bright dental room"],
      ["hero-2", "A girl smiling at her dental check-up"],
      ["hero-3", "A dentist explaining a plan with a model of the teeth"],
    ],
    "about|A dentist with a smiling patient in the dental chair",
    "band|Dental care at the clinic",
  ),
  frost: stock(
    "frost",
    [
      ["hero-1", "A patient in the dental chair talking with the dentist"],
      ["hero-2", "A dentist explaining a plan on a tablet to a smiling patient"],
      ["hero-3", "A patient smiling into a hand mirror after treatment"],
    ],
    "about|A dentist showing a patient a photo of their teeth on a screen",
    "band|Dental care at the clinic",
  ),
  sorbet: stock(
    "sorbet",
    [
      ["blob-1", "A girl winking in the dental chair"],
      ["blob-2", "A mother and daughter brushing their teeth together"],
      ["blob-3", "A boy brushing his teeth"],
    ],
    "about|A father and daughter looking at a dental X-ray with the dentist",
    "band|Dental care at the clinic",
  ),
  arnica: stock(
    "arnica",
    [
      ["hero-1", "Small glass vials of tinctures and amber bottles on a marble slab"],
      ["hero-2", "An old homoeopathic medicine chest of labelled vials"],
      ["hero-3", "An amber dropper bottle with white flowers and leaves"],
    ],
    "about|Dried lavender, calendula and rose petals on a wooden table",
    "band|Homoeopathic globules beside wild flowers and a dropper bottle",
  ),
  pulsatilla: stock(
    "pulsatilla",
    [
      ["hero-1", "Violet pasque flowers with golden stamens"],
      ["hero-2", "A small corked bottle beside dried blue flowers"],
      ["hero-3", "Fresh herbs and blue flowers in a white mortar"],
    ],
    "about|Blue flowers and a small corked bottle in soft light",
    "band|A pasque flower in a sunlit meadow",
  ),
  calendula: stock(
    "calendula",
    [
      ["hero-1", "Orange and yellow calendula flowers in a garden"],
      ["hero-2", "Hands sorting calendula petals in a bowl"],
      ["hero-3", "Close-up of an orange flower's petals"],
    ],
    "about|Dried flowers and petals on a wooden table",
    "band|Orange flowers on a dark background",
  ),
  tulsi: stock(
    "tulsi",
    [
      ["hero-1", "A flowering tulsi plant in a garden"],
      ["hero-2", "Dried herbs and petals in a stone mortar"],
      ["hero-3", "Hands pressing a warm herbal compress"],
    ],
    "about|A tulsi sprig with flower spikes",
    "band|Turmeric roots and powder beside yellow flowers",
  ),
  kesar: stock(
    "kesar",
    [
      ["hero-1", "Warm water poured from a copper jug into a copper cup"],
      ["hero-2", "A wooden mortar, glass bottles and yellow flowers"],
      ["hero-3", "A therapist pressing two herbal compresses on a back"],
    ],
    "about|Amla fruit on the branch",
    "band|Saffron threads on a wooden spoon",
  ),
  kamal: stock(
    "kamal",
    [
      ["hero-1", "Pink lotus buds above their leaves"],
      ["hero-2", "A lit brass oil lamp"],
      ["hero-3", "A herbal compress tied with lemongrass"],
    ],
    "about|Two open pink lotus flowers among leaves",
    "band|A drop of water on a lotus leaf",
  ),
  "prime-care": stock(
    "prime-care",
    [
      ["hero-1", "Hospital ward with beds"],
      ["hero-2", "Operation theatre"],
      ["hero-3", "Intensive care unit"],
    ],
    "about|Hospital ward corridor",
  ),
  "grace-care": stock(
    "grace-care",
    [
      ["hero-1", "Private hospital room"],
      ["hero-2", "Ward bed with a patient monitor"],
      ["hero-3", "Hospital room"],
    ],
    "about|Hospital ward",
  ),
  "serene-care": stock(
    "serene-care",
    [
      ["hero-1", "Hospital ward"],
      ["hero-2", "Hospital reception"],
      ["hero-3", "X-ray room"],
    ],
    "about|Hospital ward",
  ),
};

/**
 * A clinic or hospital design's stock photos for this site. Hospital designs
 * serve every hospital type, so a single-specialty hospital (maternity,
 * children's, orthopaedic, surgical, eye, ENT: `hospitalPhotoGroup`) gets
 * that specialty's slideshow (three of its photos, then the design's own
 * first hospital photo); the about photo stays the design's own. Clinic
 * designs are already made for their clinic types.
 */
export function siteStockFor(value: string, group?: PhotoGroup): SiteStock {
  const base = SITE_STOCK[value]!;
  if (!group || group === "general" || !siteDesignByValue("hospital", value)) return base;
  return { ...base, hero: [...PHOTO_SETS[group].hero.slice(0, 3).map(({ src, alt }) => ({ src, alt })), ...base.hero.slice(0, 1)] };
}

/** How many hero slides a design shows (the site's main photo first, then the stock slides). */
const HERO_MAX: Record<string, number> = { "bright-care": 5, "fresh-wellness": 5, aura: 6 };
export const heroMax = (value: string) => HERO_MAX[value] ?? 4;

/** The design's hero slides with the site's own photos in place of the ones it replaced. */
export function stockHero(hero: readonly StockPhoto[], own: DesignPhotoMap | undefined): StockPhoto[] {
  return hero.map((p, i) => (own?.[`hero-${i + 1}`] ? { ...p, src: own[`hero-${i + 1}`]! } : p));
}

/** A stock photo, or the site's own photo in its place. */
export const stockPhoto = (p: StockPhoto, slot: string, own: DesignPhotoMap | undefined): StockPhoto => (own?.[slot] ? { ...p, src: own[slot]! } : p);

/**
 * The about photo: the one chosen for this design, else the site's first
 * gallery photo (`own photos`), else the stock photo.
 */
export function pickAboutPhoto<T extends { url: string; alt: string }>(slot: string, own: DesignPhotoMap | undefined, fromGallery: T | undefined, def: StockPhoto): { url: string; alt: string } {
  if (own?.[slot]) return { url: own[slot]!, alt: fromGallery?.alt ?? def.alt };
  return fromGallery ?? { url: def.src, alt: def.alt };
}

function siteSlots(value: string, group?: PhotoGroup): DesignPhotoSlot[] {
  if (!SITE_STOCK[value]) return [];
  const s = siteStockFor(value, group);
  const out: DesignPhotoSlot[] = s.hero.map((p, i) => ({ key: `hero-${i + 1}`, label: `Slideshow photo ${i + 1}`, group: "Top slideshow", src: p.src, alt: p.alt, aspect: ASPECT.hero }));
  // Only as many as the slideshow shows.
  out.splice(heroMax(value));
  if (s.about) out.push({ key: "about", label: "About section photo", group: "Other photos", src: s.about.src, alt: s.about.alt, aspect: ASPECT.about, note: "Until you choose one, your first photo from the gallery is shown here." });
  if (s.aboutInset) out.push({ key: "about-inset", label: "About section, small photo", group: "Other photos", src: s.aboutInset.src, alt: s.aboutInset.alt, aspect: ASPECT.inset, note: "Until you choose one, your second gallery photo is shown here." });
  if (s.band) out.push({ key: "band", label: "Wide photo band", group: "Other photos", src: s.band.src, alt: s.band.alt, aspect: ASPECT.band });
  return out;
}

// ---------------------------------------------------------------------------
// What the forms show for a design
// ---------------------------------------------------------------------------

/**
 * The stock photos a design shows. Doctors' depend on their specialty, a
 * hospital's on its type (`group`); a design value that isn't a built design
 * has none.
 */
export function designPhotoSlots(kind: DesignKind, value: string, group?: PhotoGroup): DesignPhotoSlot[] {
  if (!value) return [];
  if (kind === "doctor") return DOCTOR_PHOTO_USE[value] ? doctorSlots(value, group) : [];
  return siteDesignByValue(kind, value) ? siteSlots(value, kind === "hospital" ? group : undefined) : [];
}

/**
 * Which photo set a design's stock photos come from, in words, for the forms
 * ("Women's health"), or undefined when the design has its own photos
 * whatever the specialty (clinic designs, general hospitals).
 */
export function designPhotoSource(kind: DesignKind, value: string, group?: PhotoGroup): { label: string; matched: boolean } | undefined {
  if (kind === "clinic" || !value) return undefined;
  if (kind === "hospital") return group && group !== "general" && siteDesignByValue("hospital", value) ? { label: PHOTO_GROUP_LABEL[group], matched: true } : undefined;
  if (!DOCTOR_PHOTO_USE[value]) return undefined;
  return group ? { label: PHOTO_GROUP_LABEL[group], matched: true } : { label: PHOTO_GROUP_LABEL.general, matched: false };
}

/** Form fields a design doesn't show, by form field key (Get started) and editor field ("publications"). */
const HIDDEN: Record<string, readonly string[]> = {
  // Clinic Modern has no Publications section.
  "doctor:t2": ["publications"],
};
export const designHiddenFields = (kind: DesignKind, value: string): readonly string[] => HIDDEN[`${kind}:${value}`] ?? [];

/** What hidden fields are, in words (for the editor's note). */
export const HIDDEN_FIELD_LABEL: Record<string, string> = { publications: "Publications" };

/**
 * Does the design show "Treatments and procedures" (photos with a name and a
 * description)? Specialty clinic designs and hospitals do; general clinic
 * designs put every photo in one gallery. `undefined` when the design doesn't
 * decide it (not chosen yet): the clinic type does then.
 */
export function designShowsTreatments(kind: DesignKind, value: string): boolean | undefined {
  if (kind === "doctor") return false;
  if (kind === "hospital") return true;
  const d = CLINIC_DESIGNS.find((x) => x.ready && x.value === value);
  return d ? Boolean(d.audience) : undefined;
}

/** Valid slot keys for a design (any specialty), so imports and saves never keep a stray slot. */
export function isDesignSlot(kind: DesignKind, design: string, slot: string): boolean {
  if (design === TIPS_DESIGN) return kind === "doctor" && /^tip-[a-z0-9-]{1,80}$/.test(slot);
  // Hospitals: a single-specialty slideshow can have more slides than the design's own.
  return designPhotoSlots(kind, design).some((s) => s.key === slot) || (kind === "hospital" && designPhotoSlots(kind, design, "women").some((s) => s.key === slot));
}

/** Most own design photos kept per doctor or site (all designs together). */
export const DESIGN_PHOTOS_MAX = 60;
