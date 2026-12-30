import { DEMO_PUBLIC_CLINICS } from "@/fixtures/demo-clinics";
import { SAMPLE_DESIGNS, doctorDesignAudience, doctorDesignNumber } from "@/lib/sample-designs";
import type { CardVariant } from "@/templates/types";
import { designNumber, SITE_DESIGNS } from "@/templates/site-designs";

/** One card of the /visiting-cards gallery: the card that comes with a website design. */
export interface GalleryCard {
  id: string;
  kind: "doctor" | "clinic" | "hospital";
  design: string;
  /** The demo doctor, clinic or hospital on the card. */
  sample: string;
  name: string;
  subtitle: string;
  swatches: readonly string[];
  designHref: string;
  /** Pictures drawn by `npm run cards:gallery` (scripts/card-gallery.ts). */
  images: Record<CardVariant, string>;
}

const images = (id: string): Record<CardVariant, string> => ({ phone: `/templates/cards/${id}-phone.webp`, print: `/templates/cards/${id}-print.webp` });

/** Doctors: one card per ready website design, with its demo doctor. */
const doctorCards = (): GalleryCard[] =>
  SAMPLE_DESIGNS.filter((d) => d.ready).map((d) => ({
    id: `doctor-${d.key}`,
    kind: "doctor",
    design: d.key,
    sample: d.sample,
    name: doctorDesignAudience(d) ? `${doctorDesignAudience(d)} · Design ${doctorDesignNumber(d)}: ${d.name}` : d.name,
    subtitle: d.colours,
    swatches: d.swatches,
    designHref: `/sample/${d.sample}?design=${d.key}`,
    images: images(`doctor-${d.key}`),
  }));

/** Clinics / hospitals: one card per website design, with its demo clinic or hospital, in that design's colours. */
const siteCards = (kind: "clinic" | "hospital"): GalleryCard[] =>
  SITE_DESIGNS[kind].flatMap((d) => {
    const site = d.sample ? DEMO_PUBLIC_CLINICS[d.sample] : undefined;
    if (!d.ready || !d.sample || !site || site.kind !== kind) return [];
    const id = `${kind}-${d.value}`;
    return [
      {
        id,
        kind,
        design: d.value,
        sample: d.sample,
        name: `${d.audience ? `${d.audience} · ` : ""}Design ${designNumber(kind, d)}: ${d.name}`,
        subtitle: d.colours ?? "",
        swatches: d.swatches ?? [d.palette!.primary, d.palette!.accent, d.palette!.soft],
        designHref: `/sample/${kind}/${d.sample}`,
        images: images(id),
      },
    ];
  });

export const cardGallery = (): GalleryCard[] => [...doctorCards(), ...siteCards("clinic"), ...siteCards("hospital")];
