import { getTheme, type SpecialtyTheme, type ThemePalette } from "@/themes/specialty";

/**
 * Clinic website designs with their own colours (not the specialty theme's).
 * `key` is the clinic layout slot (siteTemplateId); `sample` the demo clinic
 * at /sample/clinic/{sample}. The visiting card of a site in one of these
 * designs uses `palette` (templates/card/classic/site.tsx). The order here is
 * the order in the pickers and on the demo switcher (Design 1, 2, 3).
 */
export interface SiteDesign {
  key: "t2" | "t3" | "t4";
  name: string;
  ready: boolean;
  /** Value stored as `websiteDesign` by the design pickers (Get started, Designs page, editors). */
  value: string;
  /** Clinic types (category slugs) whose picker offers it; there they replace the type's specialty design. */
  types: string[];
  sample?: string;
  colours?: string;
  swatches?: [string, string, string];
  palette?: ThemePalette;
}

export const CLINIC_DESIGNS: readonly SiteDesign[] = [
  {
    key: "t3",
    name: "Fresh Wellness",
    ready: true,
    value: "fresh-wellness",
    types: ["general-opd", "multispecialty"],
    sample: "swasthya-clinic",
    colours: "Indigo and violet with fresh mint",
    swatches: ["#1C1A47", "#5B4FE0", "#19B394"],
    palette: { primary: "#2B2A7A", accent: "#3FD6B4", soft: "#F6F4FF" },
  },
  {
    key: "t2",
    name: "Bright Care",
    ready: true,
    value: "bright-care",
    types: ["general-opd", "multispecialty"],
    sample: "sanjeevani-clinic",
    colours: "Medical blue and navy with coral",
    swatches: ["#0E2A5A", "#1F5FBF", "#F45D48"],
    // Card accent is the design's sun yellow (as on its dark bands): coral on blue is too faint for text.
    palette: { primary: "#1F5FBF", accent: "#FFC24B", soft: "#EAF2FF" },
  },
  {
    key: "t4",
    name: "Emerald Care",
    ready: true,
    value: "emerald-care",
    types: ["general-opd", "multispecialty"],
    sample: "sethi-clinic",
    colours: "Deep emerald and soft gold on cream",
    swatches: ["#0F3D33", "#0F6E56", "#C9A24D"],
    palette: { primary: "#0F3D33", accent: "#C9A24D", soft: "#FBF7EF" },
  },
];

/** A built clinic design by its picker value ("bright-care"). */
export const clinicDesignByValue = (value: unknown): SiteDesign | undefined => CLINIC_DESIGNS.find((d) => d.ready && d.value === value);

/** The picker value of a site's design: its clinic design when it has one, else its specialty theme. */
export const siteDesignValue = (kind: "clinic" | "hospital", siteTemplateId: string, themeKey: string): string =>
  (kind === "clinic" && CLINIC_DESIGNS.find((d) => d.ready && d.key === siteTemplateId)?.value) || themeKey;

/** Theme-shaped stand-in for small previews: a clinic design's own name and colours, else the specialty theme. */
export function designPreviewTheme(value: string, kind: "clinic" | "hospital"): SpecialtyTheme {
  const d = clinicDesignByValue(value);
  const base = getTheme(d ? "general-opd" : value, kind);
  return d?.palette ? { ...base, name: d.name, palette: { ...d.palette, primary: d.swatches?.[0] ?? d.palette.primary, accent: d.swatches?.[2] ?? d.palette.accent } } : base;
}

/** The design's own palette for a site, when its layout is one of these designs. */
export function siteDesignPalette(kind: "clinic" | "hospital", siteTemplateId: string): ThemePalette | undefined {
  return kind === "clinic" ? CLINIC_DESIGNS.find((d) => d.key === siteTemplateId && d.ready)?.palette : undefined;
}
