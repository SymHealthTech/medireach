import { getTheme, type SpecialtyTheme, type ThemePalette } from "@/themes/specialty";

/**
 * Clinic and hospital website designs with their own colours (not the
 * specialty theme's). `key` is the layout slot (siteTemplateId); `sample` the
 * demo site at /sample/{clinic|hospital}/{sample}. The visiting card of a site in one of these
 * designs uses `palette` (templates/card/classic/site.tsx). The order here is
 * the order in the pickers and on the demo switcher (Design 1, 2, 3).
 */
export interface SiteDesign {
  key: "t2" | "t3" | "t4";
  name: string;
  ready: boolean;
  /** Value stored as `websiteDesign` by the design pickers (Get started, Designs page, editors). */
  value: string;
  /** Types whose picker offers it (clinic category slugs, hospital type values); there they replace the type's specialty design. */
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
    sample: "goyal-clinic",
    colours: "Deep emerald and soft gold on cream",
    swatches: ["#0F3D33", "#0F6E56", "#C9A24D"],
    palette: { primary: "#0F3D33", accent: "#C9A24D", soft: "#FBF7EF" },
  },
];

/**
 * Hospital designs. Offered for every hospital type, in place of the Small
 * hospital specialty design.
 */
export const HOSPITAL_DESIGNS: readonly SiteDesign[] = [
  {
    key: "t2",
    name: "Prime Care",
    ready: true,
    value: "prime-care",
    types: ["multispecialty", "general", "maternity", "children", "orthopaedic", "surgical", "eye", "ent", "other"],
    sample: "jeevandeep-hospital",
    colours: "Deep navy and steel blue with fresh green; red only for emergency",
    swatches: ["#0D2F45", "#1A6496", "#1E9E6A"],
    palette: { primary: "#0D2F45", accent: "#3DD68C", soft: "#EEF5FA" },
  },
  {
    key: "t3",
    name: "Grace Care",
    ready: true,
    value: "grace-care",
    types: ["multispecialty", "general", "maternity", "children", "orthopaedic", "surgical", "eye", "ent", "other"],
    sample: "vatsalya-hospital",
    colours: "Deep plum and rose on soft blush; red only for emergency",
    swatches: ["#4B1D3F", "#C2386B", "#FBE4EC"],
    palette: { primary: "#4B1D3F", accent: "#E86A92", soft: "#FDF4F7" },
  },
  {
    key: "t4",
    name: "Serene Care",
    ready: true,
    value: "serene-care",
    types: ["multispecialty", "general", "maternity", "children", "orthopaedic", "surgical", "eye", "ent", "other"],
    sample: "ashwath-hospital",
    colours: "Teal with warm amber and mint; red only for emergency",
    swatches: ["#0D7377", "#F4A261", "#E0F4F2"],
    palette: { primary: "#0D7377", accent: "#F4A261", soft: "#F2FAF9" },
  },
];

export const SITE_DESIGNS: Record<"clinic" | "hospital", readonly SiteDesign[]> = { clinic: CLINIC_DESIGNS, hospital: HOSPITAL_DESIGNS };

/** A built design of this kind by its picker value ("bright-care", "prime-care"). */
export const siteDesignByValue = (kind: "clinic" | "hospital", value: unknown): SiteDesign | undefined => SITE_DESIGNS[kind].find((d) => d.ready && d.value === value);

/** A built clinic design by its picker value ("bright-care"). */
export const clinicDesignByValue = (value: unknown): SiteDesign | undefined => siteDesignByValue("clinic", value);

/** The picker value of a site's design: its own design when it has one, else its specialty theme. */
export const siteDesignValue = (kind: "clinic" | "hospital", siteTemplateId: string, themeKey: string): string =>
  SITE_DESIGNS[kind].find((d) => d.ready && d.key === siteTemplateId)?.value || themeKey;

/** Theme-shaped stand-in for small previews: a design's own name and colours, else the specialty theme. */
export function designPreviewTheme(value: string, kind: "clinic" | "hospital"): SpecialtyTheme {
  const d = siteDesignByValue(kind, value);
  const base = getTheme(d ? (kind === "hospital" ? "small-hospital" : "general-opd") : value, kind);
  return d?.palette ? { ...base, name: d.name, palette: { ...d.palette, primary: d.swatches?.[0] ?? d.palette.primary, accent: d.swatches?.[2] ?? d.palette.accent } } : base;
}

/** The design's own palette for a site, when its layout is one of these designs. */
export function siteDesignPalette(kind: "clinic" | "hospital", siteTemplateId: string): ThemePalette | undefined {
  return SITE_DESIGNS[kind].find((d) => d.key === siteTemplateId && d.ready)?.palette;
}
