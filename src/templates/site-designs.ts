import type { ThemePalette } from "@/themes/specialty";

/**
 * Clinic website designs with their own colours (not the specialty theme's).
 * `key` is the clinic layout slot (siteTemplateId); `sample` the demo clinic
 * at /sample/clinic/{sample}. The visiting card of a site in one of these
 * designs uses `palette` (templates/card/classic/site.tsx). Designs 2 and 3
 * are still to come.
 */
export interface SiteDesign {
  key: "t2" | "t3" | "t4";
  name: string;
  ready: boolean;
  sample?: string;
  colours?: string;
  swatches?: [string, string, string];
  palette?: ThemePalette;
}

export const CLINIC_DESIGNS: readonly SiteDesign[] = [
  {
    key: "t2",
    name: "Bright Care",
    ready: true,
    sample: "sanjeevani-clinic",
    colours: "Medical blue and navy with coral",
    swatches: ["#0E2A5A", "#1F5FBF", "#F45D48"],
    // Card accent is the design's sun yellow (as on its dark bands): coral on blue is too faint for text.
    palette: { primary: "#1F5FBF", accent: "#FFC24B", soft: "#EAF2FF" },
  },
  { key: "t3", name: "Clinic design 2", ready: false },
  { key: "t4", name: "Clinic design 3", ready: false },
];

/** The design's own palette for a site, when its layout is one of these designs. */
export function siteDesignPalette(kind: "clinic" | "hospital", siteTemplateId: string): ThemePalette | undefined {
  return kind === "clinic" ? CLINIC_DESIGNS.find((d) => d.key === siteTemplateId && d.ready)?.palette : undefined;
}
