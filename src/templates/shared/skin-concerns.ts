/**
 * Skin, hair or nails: which area a dermatology concern is about, from its
 * words (anything else is skin). Shared by the dermatologist designs (Lumen's
 * concern finder, Blush's A–Z index). A plain module, so server components
 * can use it too.
 */
export type SkinArea = "skin" | "hair" | "nails";

export const SKIN_AREA_LABEL: Record<SkinArea, string> = { skin: "Skin", hair: "Hair and scalp", nails: "Nails" };

export function concernArea(name: string): SkinArea {
  const n = name.toLowerCase();
  if (/nail|paronych|onycho/.test(n)) return "nails";
  if (/hair|scalp|alopecia|dandruff|bald|grey|gray|beard|eyebrow|hirsut|lice|telogen/.test(n)) return "hair";
  return "skin";
}
