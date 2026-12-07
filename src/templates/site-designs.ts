import { getTheme, type SpecialtyTheme, type ThemePalette } from "@/themes/specialty";
import type { TemplateKey } from "@/lib/constants";

/**
 * Clinic and hospital website designs with their own colours (not the
 * specialty theme's). `key` is the layout slot (siteTemplateId); `sample` the
 * demo site at /sample/{clinic|hospital}/{sample}. The visiting card of a site in one of these
 * designs uses `palette` (templates/card/classic/site.tsx). The order here is
 * the order in the pickers and on the demo switcher (Design 1, 2, 3).
 */
export interface SiteDesign {
  key: Exclude<TemplateKey, "classic">;
  name: string;
  ready: boolean;
  /** Value stored as `websiteDesign` by the design pickers (Get started, Designs page, editors). */
  value: string;
  /** Types whose picker offers it (clinic category slugs, hospital type values); there they replace the type's specialty design. */
  types: string[];
  sample?: string;
  /** Specialty designs: who it is for, shown beside the design number ("Skin clinic · Design 1"). */
  audience?: string;
  colours?: string;
  swatches?: [string, string, string];
  palette?: ThemePalette;
}

/** Design slots each clinic or hospital type offers in the pickers (unbuilt ones show "coming soon"). */
export const DESIGNS_PER_TYPE = 3;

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
  {
    key: "t5",
    name: "Radiance",
    ready: true,
    value: "radiance",
    types: ["skin"],
    sample: "tvacha-clinic",
    audience: "Skin clinic",
    colours: "Rose gold and deep cocoa on soft ivory",
    swatches: ["#33212A", "#B76E79", "#F3DCD3"],
    palette: { primary: "#33212A", accent: "#E2A99B", soft: "#FCF6F3" },
  },
  {
    key: "t6",
    name: "Velvet",
    ready: true,
    value: "velvet",
    types: ["skin"],
    sample: "aabha-clinic",
    audience: "Skin clinic",
    colours: "Ink black and champagne with soft nude",
    swatches: ["#17131A", "#C6A27A", "#E9D7C3"],
    palette: { primary: "#17131A", accent: "#C6A27A", soft: "#F7F2EC" },
  },
  {
    key: "t7",
    name: "Aura",
    ready: true,
    value: "aura",
    types: ["skin"],
    sample: "kanti-clinic",
    audience: "Skin clinic",
    colours: "Warm terracotta and sand with deep olive",
    swatches: ["#2F3527", "#B5573B", "#F4EADF"],
    palette: { primary: "#2F3527", accent: "#E9A27F", soft: "#FBF7F1" },
  },
  {
    key: "t8",
    name: "Pearl",
    ready: true,
    value: "pearl",
    types: ["dental"],
    sample: "muskaan-dental",
    audience: "Dental clinic",
    colours: "Pearl white and deep sea blue with aqua and a butter-yellow highlight",
    swatches: ["#0B2B40", "#12A4B4", "#FFD36E"],
    // Card accent is the butter yellow (as on the design's deep blue bands).
    palette: { primary: "#0B2B40", accent: "#FFD36E", soft: "#EDF7F7" },
  },
  {
    key: "t9",
    name: "Frost",
    ready: true,
    value: "frost",
    types: ["dental"],
    sample: "hasya-dental",
    audience: "Dental clinic",
    colours: "Graphite and fresh mint on icy white",
    swatches: ["#14181D", "#0B7A5A", "#34D5A3"],
    palette: { primary: "#14181D", accent: "#34D5A3", soft: "#EEF3F2" },
  },
  {
    key: "t10",
    name: "Sorbet",
    ready: true,
    value: "sorbet",
    types: ["dental"],
    sample: "khushi-dental",
    audience: "Dental clinic",
    colours: "Pastel lilac, peach and lemon with deep plum",
    swatches: ["#2B2251", "#8C7CF0", "#FFE27A"],
    palette: { primary: "#2B2251", accent: "#FFE27A", soft: "#EAE6FF" },
  },
  {
    key: "t11",
    name: "Arnica",
    ready: true,
    value: "arnica",
    types: ["homeopathy"],
    sample: "amrut-homoeopathy",
    audience: "Homoeopathy clinic",
    colours: "Deep moss green and sage on warm linen, with arnica yellow",
    swatches: ["#22332B", "#3F5B45", "#EDB23A"],
    // Card accent is the arnica yellow (as on the design's moss bands).
    palette: { primary: "#3F5B45", accent: "#EDB23A", soft: "#F1F4EE" },
  },
  {
    key: "t12",
    name: "Pulsatilla",
    ready: true,
    value: "pulsatilla",
    types: ["homeopathy"],
    sample: "saumya-homoeopathy",
    audience: "Homoeopathy clinic",
    colours: "Pulsatilla violet and silver sage on soft lilac-white, with deep aubergine",
    swatches: ["#261F3A", "#6A4C9C", "#8FAE98"],
    // Card accent is the flower's gold stamen colour.
    palette: { primary: "#6A4C9C", accent: "#E0A43A", soft: "#F6F3FA" },
  },
  {
    key: "t13",
    name: "Calendula",
    ready: true,
    value: "calendula",
    types: ["homeopathy"],
    sample: "prakruti-homoeopathy",
    audience: "Homoeopathy clinic",
    colours: "Calendula orange and peach on warm cream, with deep teal",
    swatches: ["#10393B", "#1F6F6C", "#F29A2E"],
    // Card accent is the marigold orange (as on the design's sunny band).
    palette: { primary: "#1F6F6C", accent: "#F29A2E", soft: "#FFFAF2" },
  },
  {
    key: "t14",
    name: "Tulsi",
    ready: true,
    value: "tulsi",
    types: ["ayurveda"],
    sample: "dhanvantari-ayurveda",
    audience: "Ayurveda clinic",
    colours: "Tulsi and leaf greens with turmeric and a touch of kumkum red",
    swatches: ["#14301F", "#2B6A40", "#E3A21A"],
    // Card accent is the turmeric of the design's lamps and torans.
    palette: { primary: "#2B6A40", accent: "#E3A21A", soft: "#F1F6EA" },
  },
  {
    key: "t15",
    name: "Kesar",
    ready: true,
    value: "kesar",
    types: ["ayurveda"],
    sample: "ojas-ayurveda",
    audience: "Ayurveda clinic",
    colours: "Saffron and kesar red on ivory, with deep indigo",
    swatches: ["#1F2350", "#E8731C", "#FBF7F0"],
    // Card accent is the saffron of the design's threads and buttons.
    palette: { primary: "#1F2350", accent: "#E8731C", soft: "#FBF7F0" },
  },
  {
    key: "t16",
    name: "Kamal",
    ready: true,
    value: "kamal",
    types: ["ayurveda"],
    sample: "nila-ayurveda",
    audience: "Ayurveda clinic",
    colours: "Lotus pink and pollen gold on cream, with deep plum",
    swatches: ["#3A1630", "#D9577E", "#FFF8F3"],
    // Card accent is the lotus pink of the design's petals and key words.
    palette: { primary: "#3A1630", accent: "#D9577E", soft: "#FFF8F3" },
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

/** Designs offered to the same clinic or hospital types as `d` (itself included), in picker order. */
export const designPeers = (kind: "clinic" | "hospital", d: SiteDesign): SiteDesign[] => SITE_DESIGNS[kind].filter((x) => x.types.some((t) => d.types.includes(t)));

/** The design's number in its type's picker ("Design 2"): specialty designs count from 1 among their own types. */
export const designNumber = (kind: "clinic" | "hospital", d: SiteDesign): number => designPeers(kind, d).indexOf(d) + 1;

/** A built design of this kind by its picker value ("bright-care", "prime-care"). */
export const siteDesignByValue = (kind: "clinic" | "hospital", value: unknown): SiteDesign | undefined => SITE_DESIGNS[kind].find((d) => d.ready && d.value === value);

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
