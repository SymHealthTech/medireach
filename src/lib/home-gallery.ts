import { DEMO_CLINICS, DEMO_PUBLIC_CLINICS } from "@/fixtures/demo-clinics";
import { SAMPLE_PUBLIC_DOCTORS } from "@/fixtures/sample-public";
import { designScreens, type DesignScreens } from "@/lib/design-screens";
import { DESIGN_GROUPS, DOCTOR_DESIGN_GROUPS, type DesignGroup } from "@/lib/intake/form";
import type { DoctorCategoryIcon } from "@/templates/doctor-categories";
import { SAMPLE_DESIGNS, doctorDesignAudience, doctorDesignNumber } from "@/lib/sample-designs";
import { PRODUCTION_HOSTNAME } from "@/lib/site";
import { designNumber, SITE_DESIGNS } from "@/templates/site-designs";
import type { ThemeIconKey } from "@/themes/specialty";

/**
 * The homepage's design gallery: each built design with its demo site and
 * screenshots. A design that isn't built, or has no screenshot yet, is listed
 * as "coming soon" (no links). Plain data, passed to client components.
 */
export type GalleryKind = "doctor" | "clinic" | "hospital";

export interface GalleryDesign {
  kind: GalleryKind;
  /** Picker value: slot key for doctors, design value for clinics and hospitals. */
  value: string;
  /** Design number in the pickers. */
  n: number;
  /** Specialty designs: who it is for ("Skin clinic"). */
  audience?: string;
  name: string;
  colours?: string;
  swatches?: [string, string, string];
  /** Demo doctor / clinic / hospital and its line ("Gynaecologist · Baner"). */
  demo?: { name: string; line: string };
  /** The demo's web address on the live domain, for the browser frame. */
  host?: string;
  demoHref?: string;
  startHref?: string;
  screens: DesignScreens | null;
}

const ready = (d: GalleryDesign) => d.screens !== null && !!d.demoHref;

function doctorDesigns(): GalleryDesign[] {
  return SAMPLE_DESIGNS.map((d) => {
    const doc = SAMPLE_PUBLIC_DOCTORS[d.sample];
    const built = d.ready && !!doc;
    const audience = doctorDesignAudience(d);
    return {
      kind: "doctor",
      value: d.key,
      n: doctorDesignNumber(d),
      ...(audience ? { audience } : {}),
      name: d.name,
      colours: d.colours,
      swatches: d.swatches,
      demo: doc ? { name: doc.fullName, line: [doc.primarySpecialty?.name, doc.clinics[0]?.area.name].filter(Boolean).join(" · ") } : undefined,
      host: doc?.subdomain ? `${doc.subdomain}.${PRODUCTION_HOSTNAME}` : undefined,
      demoHref: built ? `/sample/${d.sample}?design=${d.key}` : undefined,
      startHref: built ? `/get-started/doctor?design=${d.key}` : undefined,
      screens: built ? designScreens("doctor", d.key) : null,
    };
  });
}

function siteDesigns(kind: "clinic" | "hospital"): GalleryDesign[] {
  return SITE_DESIGNS[kind].map((d) => {
    const site = d.sample ? DEMO_PUBLIC_CLINICS[d.sample] : undefined;
    const built = d.ready && !!site;
    return {
      kind,
      value: d.value,
      n: designNumber(kind, d),
      ...(d.audience ? { audience: d.audience } : {}),
      name: d.name,
      colours: d.colours,
      swatches: d.swatches,
      demo: site ? { name: site.name, line: [site.category?.name, site.address.area.name].filter(Boolean).join(" · ") } : undefined,
      host: (() => {
        const sub = DEMO_CLINICS.find((c) => c.key === d.sample)?.subdomain;
        return sub ? `${sub}.${PRODUCTION_HOSTNAME}` : undefined;
      })(),
      demoHref: built ? `/sample/${kind}/${d.sample}` : undefined,
      startHref: built ? `/get-started/${kind}?design=${d.value}` : undefined,
      screens: built ? designScreens(kind, d.value) : null,
    };
  });
}

/** Designs per audience; ones without a screenshot lose their links (shown as coming soon). */
export function homeGallery(): Record<GalleryKind, GalleryDesign[]> {
  const tidy = (list: GalleryDesign[]) => list.map((d) => (ready(d) ? d : { ...d, demoHref: undefined, startHref: undefined, screens: null }));
  return { doctor: tidy(doctorDesigns()), clinic: tidy(siteDesigns("clinic")), hospital: tidy(siteDesigns("hospital")) };
}

/** A specialty chip of the gallery: a doctor category or a clinic / hospital type, and its designs (gallery values, picker order). */
export interface GalleryGroup {
  value: string;
  label: string;
  /** DoctorCategoryIcon for doctors, ThemeIconKey for clinics and hospitals. */
  icon: string;
  /** Empty for a specialty whose designs are still coming. */
  designs: string[];
  /** Design slots in the picker (the "coming soon" placeholders). */
  slots: number;
}

/**
 * The gallery's specialty chips, per audience: the same categories / types as
 * the design pickers on the product pages and forms (lib/intake/form.ts), each
 * with its built designs. Every specialty is listed, so visitors see them all:
 * the ones with designs first, then those still coming (no designs).
 */
export function galleryGroups(): Record<GalleryKind, GalleryGroup[]> {
  const g = homeGallery();
  const pick = (kind: GalleryKind, groups: readonly DesignGroup<string>[]): GalleryGroup[] => {
    const all = groups.map(({ value, label, icon, designs }) => ({
      value,
      label,
      icon,
      designs: designs.filter((d) => d.ready && g[kind].some((x) => x.value === d.value)).map((d) => d.value),
      slots: designs.length,
    }));
    return [...all.filter((x) => x.designs.length > 0), ...all.filter((x) => x.designs.length === 0)];
  };
  return { doctor: pick("doctor", DOCTOR_DESIGN_GROUPS), clinic: pick("clinic", DESIGN_GROUPS.clinic), hospital: pick("hospital", DESIGN_GROUPS.hospital) };
}

/** Clinic types still waiting for their own designs ("coming soon"); each drops off when a design for it is built. */
export function comingSoonClinicTypes(): { value: string; label: string; icon: ThemeIconKey }[] {
  return DESIGN_GROUPS.clinic.filter((g) => !g.designs.some((d) => d.ready)).map(({ value, label, icon }) => ({ value, label, icon }));
}

/** Doctor categories still waiting for their own designs ("coming soon"); each drops off when a design for it is built. */
export function comingSoonDoctorCategories(): { value: string; label: string; icon: DoctorCategoryIcon }[] {
  return DOCTOR_DESIGN_GROUPS.filter((g) => !g.designs.some((d) => d.ready)).map(({ value, label, icon }) => ({ value, label, icon }));
}

/** One slide of the hero showcase (components/home/HeroShowcase.tsx). */
export interface HeroSlide {
  name: string;
  /** "Doctor website", or "Design 2" on a product page. */
  label: string;
  desktop: string;
  phone: string;
  url: string;
  demoHref: string;
  swatches?: [string, string, string];
}

const KIND_LABEL: Record<GalleryKind, string> = { doctor: "Doctor website", clinic: "Clinic website", hospital: "Hospital website" };

/**
 * Hero slides for these designs, in order, skipping any without screenshots.
 * `label`: "kind" names the audience (homepage), "design" the design number (product pages).
 */
export function heroSlides(order: [GalleryKind, string][], label: "kind" | "design" = "kind"): HeroSlide[] {
  const g = homeGallery();
  return order.flatMap(([k, v]) => {
    const d = g[k].find((x) => x.value === v);
    if (!d?.screens || !d.demoHref) return [];
    return [
      {
        name: d.name,
        label: label === "kind" ? KIND_LABEL[k] : `${d.audience ? `${d.audience} · ` : ""}Design ${d.n}`,
        desktop: d.screens.desktop,
        phone: d.screens.phone,
        url: d.host ?? PRODUCTION_HOSTNAME,
        demoHref: d.demoHref,
        swatches: d.swatches,
      },
    ];
  });
}

/** Every built design of one audience, in picker order. */
export const kindOrder = (kind: GalleryKind): [GalleryKind, string][] => homeGallery()[kind].map((d) => [kind, d.value]);
