/**
 * Zest (doctor slot t9, dentists): helpers shared by the server page and its
 * client widgets. No "use client" here, so the server page may import values.
 */

export type DentalArea = "teeth" | "gums" | "bite" | "mouth";

const AREA_RX: [DentalArea, RegExp][] = [
  ["gums", /gum|bleed|periodon|pyorr|gingiv|receding/i],
  ["bite", /crook|gap|crowd|misalign|bite|brace|align|jaw|tmj|grind|clench|spacing/i],
  ["mouth", /ulcer|breath|halitosis|mouth|tongue|oral|lesion|dry|lichen|thrush|cheek|lip|tobacco/i],
];

/** Where a concern sits: the teeth themselves unless the name says gums, bite or mouth. */
export const dentalArea = (c: string): DentalArea => AREA_RX.find(([, r]) => r.test(c))?.[0] ?? "teeth";

export const AREA_LABEL: Record<DentalArea, { title: string; text: string }> = {
  teeth: { title: "Teeth", text: "Decay, pain, sensitivity, cracks and stains: problems of the tooth itself, from the enamel to the pulp." },
  gums: { title: "Gums", text: "Bleeding, swollen or receding gums, and the bone that holds the teeth in place." },
  bite: { title: "Bite and alignment", text: "How the teeth meet and line up: crowding, gaps, crooked teeth and jaw problems." },
  mouth: { title: "Mouth", text: "The rest of the mouth: ulcers, bad breath, dry mouth and patches on the cheeks or tongue." },
};

export type CareGroup = "check" | "repair" | "replace" | "align" | "smile" | "kids" | "surgery" | "other";

const CARE_RX: [CareGroup, RegExp][] = [
  ["kids", /child|kid|paediatric|pediatric|milk tooth|milk teeth/i],
  ["align", /brace|aligner|orthodon|retainer|align/i],
  ["replace", /implant|bridge|denture|prosth|missing|replace/i],
  ["smile", /whiten|veneer|smile|cosmetic|bleach|bonding|makeover/i],
  ["surgery", /extract|wisdom|surg|removal|gum treatment|gum care|periodon|flap|scaling and root/i],
  ["repair", /fill|root canal|rct|endodon|restor|cavit|inlay|onlay|crown|cap/i],
  ["check", /check|clean|scal|polish|consult|x-?ray|fluorid|seal|prevent|hygien|exam/i],
];

/** The group a treatment belongs to, from its name. */
export const careGroup = (name: string): CareGroup => CARE_RX.find(([, r]) => r.test(name))?.[0] ?? "other";

export const CARE_LABEL: Record<CareGroup, string> = {
  check: "Check-ups and cleaning",
  repair: "Fillings and root canals",
  replace: "Replacing teeth",
  align: "Braces and aligners",
  smile: "Smile care",
  kids: "Children",
  surgery: "Extractions and gums",
  other: "More care",
};

export const CARE_ORDER: CareGroup[] = ["check", "repair", "kids", "align", "replace", "surgery", "smile", "other"];

export type ToothKind = "incisor" | "canine" | "premolar" | "molar" | "wisdom" | "milk-molar";

/**
 * Teeth seen from above, on a 400 × 480 picture: upper arch at the top
 * (front teeth at the top), lower arch below. The viewer's left is the
 * patient's right, as on a dental chart. [FDI number, kind, x, y, rotation,
 * width, depth], worked out once (scratch script) and stored, so the server
 * and the browser draw exactly the same numbers.
 */
export type Tooth = readonly [number, ToothKind, number, number, number, number, number];

export const ADULT_TEETH: readonly Tooth[] = [
  [11, "incisor", 185, 52.9, 353.1, 26, 19.1],
  [21, "incisor", 215, 52.9, -353.1, 26, 19.1],
  [41, "incisor", 185, 427.1, -353.1, 26, 19.1],
  [31, "incisor", 215, 427.1, 353.1, 26, 19.1],
  [12, "incisor", 158.3, 59.1, 340.9, 21, 19.1],
  [22, "incisor", 241.7, 59.1, -340.9, 21, 19.1],
  [42, "incisor", 158.3, 420.9, -340.9, 21, 19.1],
  [32, "incisor", 241.7, 420.9, 340.9, 21, 19.1],
  [13, "canine", 134.6, 70, 329.8, 23.5, 24.2],
  [23, "canine", 265.4, 70, -329.8, 23.5, 24.2],
  [43, "canine", 134.6, 410, -329.8, 23.5, 24.2],
  [33, "canine", 265.4, 410, 329.8, 23.5, 24.2],
  [14, "premolar", 112.4, 85.9, 319.2, 23.5, 28],
  [24, "premolar", 287.6, 85.9, -319.2, 23.5, 28],
  [44, "premolar", 112.4, 394.1, -319.2, 23.5, 28],
  [34, "premolar", 287.6, 394.1, 319.2, 23.5, 28],
  [15, "premolar", 93.3, 105.5, 309.5, 23.5, 28],
  [25, "premolar", 306.7, 105.5, -309.5, 23.5, 28],
  [45, "premolar", 93.3, 374.5, -309.5, 23.5, 28],
  [35, "premolar", 306.7, 374.5, 309.5, 23.5, 28],
  [16, "molar", 75.1, 132.4, 299, 33.4, 34.4],
  [26, "molar", 324.9, 132.4, -299, 33.4, 34.4],
  [46, "molar", 75.1, 347.6, -299, 33.4, 34.4],
  [36, "molar", 324.9, 347.6, 299, 33.4, 34.4],
  [17, "molar", 60.6, 165.5, 288.3, 30.9, 33.1],
  [27, "molar", 339.4, 165.5, -288.3, 30.9, 33.1],
  [47, "molar", 60.6, 314.5, -288.3, 30.9, 33.1],
  [37, "molar", 339.4, 314.5, 288.3, 30.9, 33.1],
  [18, "wisdom", 52.7, 197.8, 279.2, 27.2, 29.3],
  [28, "wisdom", 347.3, 197.8, -279.2, 27.2, 29.3],
  [48, "wisdom", 52.7, 282.2, -279.2, 27.2, 29.3],
  [38, "wisdom", 347.3, 282.2, 279.2, 27.2, 29.3],
];

export const CHILD_TEETH: readonly Tooth[] = [
  [51, "incisor", 184, 91.4, 350.3, 27.2, 21.5],
  [61, "incisor", 216, 91.4, -350.3, 27.2, 21.5],
  [81, "incisor", 184, 388.6, -350.3, 27.2, 21.5],
  [71, "incisor", 216, 388.6, 350.3, 27.2, 21.5],
  [52, "incisor", 155.8, 100.7, 333.2, 22.4, 21.5],
  [62, "incisor", 244.2, 100.7, -333.2, 22.4, 21.5],
  [82, "incisor", 155.8, 379.3, -333.2, 22.4, 21.5],
  [72, "incisor", 244.2, 379.3, 333.2, 22.4, 21.5],
  [53, "canine", 132.7, 116.5, 318.5, 24, 24.8],
  [63, "canine", 267.3, 116.5, -318.5, 24, 24.8],
  [83, "canine", 132.7, 363.5, -318.5, 24, 24.8],
  [73, "canine", 267.3, 363.5, 318.5, 24, 24.8],
  [54, "milk-molar", 111.7, 140.8, 303.5, 30.4, 31.4],
  [64, "milk-molar", 288.3, 140.8, -303.5, 30.4, 31.4],
  [84, "milk-molar", 111.7, 339.2, -303.5, 30.4, 31.4],
  [74, "milk-molar", 288.3, 339.2, 303.5, 30.4, 31.4],
  [55, "milk-molar", 95.3, 175, 287.9, 35.3, 36.3],
  [65, "milk-molar", 304.7, 175, -287.9, 35.3, 36.3],
  [85, "milk-molar", 95.3, 305, -287.9, 35.3, 36.3],
  [75, "milk-molar", 304.7, 305, 287.9, 35.3, 36.3],
];

const POSITION = ["central incisor", "lateral incisor", "canine", "first premolar", "second premolar", "first molar", "second molar", "third molar (wisdom tooth)"];
const MILK_POSITION = ["central incisor", "lateral incisor", "canine", "first molar", "second molar"];

/** "Upper right first molar" for FDI 16; milk teeth 51–85. */
export function toothName(fdi: number): string {
  const q = Math.floor(fdi / 10);
  const n = fdi % 10;
  const milk = q >= 5;
  const side = [1, 4, 5, 8].includes(q) ? "right" : "left";
  const jaw = [1, 2, 5, 6].includes(q) ? "Upper" : "Lower";
  return `${jaw} ${side} ${(milk ? MILK_POSITION : POSITION)[n - 1]}${milk ? " (milk tooth)" : ""}`;
}
