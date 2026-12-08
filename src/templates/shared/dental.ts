/**
 * Dentist designs (Zest t9, Coral t10, Mint t11): helpers and content shared by the
 * server pages and their client widgets. No "use client" here, so server
 * pages may import values.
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

/**
 * How a kind of treatment usually goes: the visits it takes and its steps.
 * General wording only; the plan is always set at the check-up.
 */
export const CARE_JOURNEY: Record<CareGroup, { visits: string; steps: string[] }> = {
  check: {
    visits: "Usually one visit",
    steps: ["A few questions about your teeth and health", "Teeth, gums and bite examined", "X-rays only if they are needed", "What was found, and a plan if anything needs care"],
  },
  repair: {
    visits: "One or two visits",
    steps: ["The tooth numbed so it does not hurt", "Decay or infection cleaned out", "The tooth sealed and rebuilt", "Your bite checked and the tooth polished"],
  },
  kids: {
    visits: "Short visits, at the child's pace",
    steps: ["A ride in the chair and a look at the tools", "Teeth counted and checked", "Cleaning, and fluoride or sealants if needed", "Tips for brushing and snacks, for parents"],
  },
  align: {
    visits: "Several months, with visits every few weeks",
    steps: ["Photos, X-rays and a scan or moulds of the teeth", "The plan and how long it may take", "Braces or aligners fitted", "Regular adjustments, then a retainer to hold the result"],
  },
  replace: {
    visits: "A few visits, over weeks or months",
    steps: ["Gums and bone checked, with X-rays", "The options compared: implant, bridge or denture", "The new tooth prepared and made to fit", "Fitted, then reviewed to see that it is comfortable"],
  },
  surgery: {
    visits: "Usually one visit, then a review",
    steps: ["An X-ray and the plan explained", "The area numbed", "The tooth removed or the gums treated", "Written aftercare, and a review visit"],
  },
  smile: {
    visits: "One to a few visits",
    steps: ["Teeth and gums checked first", "What you would like to change, and what is possible", "The treatment", "How to keep the result at home"],
  },
  other: {
    visits: "Decided at the check-up",
    steps: ["A check-up", "The options explained", "Treatment", "A review if needed"],
  },
};

/** Care at each age, for the timeline. */
export interface AgeStage {
  key: string;
  age: string;
  title: string;
  teeth: string;
  look: string[];
  home: string[];
}

export const AGE_STAGES: AgeStage[] = [
  {
    key: "baby",
    age: "0–3",
    title: "First teeth",
    teeth: "Milk teeth start coming in at around 6 months; all 20 are usually in by about 3 years.",
    look: ["A first check-up when the first tooth appears, or by the first birthday", "Early signs of decay from milk or juice at night", "How the teeth are coming in"],
    home: ["Wipe the gums, then brush the first teeth twice a day with a smear of fluoride toothpaste", "No bottle of milk or juice in bed"],
  },
  {
    key: "child",
    age: "4–12",
    title: "Growing up",
    teeth: "The first adult molars come in at about 6, behind the milk teeth; milk teeth fall out from about 6 to 12.",
    look: ["Decay in milk teeth and the new back teeth", "Sealants for the grooves of the back teeth", "Crowding, and how the jaws are growing"],
    home: ["A pea-sized amount of fluoride toothpaste", "Help with brushing until about 7 or 8", "Sweet things with meals, not between them"],
  },
  {
    key: "teen",
    age: "13–19",
    title: "Teens",
    teeth: "The second molars come in at about 12; wisdom teeth may start showing from the late teens.",
    look: ["Crooked teeth and the bite, if braces or aligners might help", "Gums, which can bleed more in the teen years", "Sports injuries: a mouthguard for contact sports"],
    home: ["Extra care around braces, with small brushes", "Water rather than fizzy or energy drinks"],
  },
  {
    key: "adult",
    age: "20–59",
    title: "Adult years",
    teeth: "32 teeth, counting the four wisdom teeth, though many people have fewer.",
    look: ["Gum disease, often painless at first", "Worn or cracked teeth from grinding", "Wisdom teeth that are stuck or decayed", "Old fillings that need replacing"],
    home: ["Clean between the teeth once a day", "Tell the dentist if you smoke or chew tobacco", "A check-up every six months, or as advised"],
  },
  {
    key: "senior",
    age: "60+",
    title: "Later years",
    teeth: "Teeth can last a lifetime with care; gaps can be filled with implants, bridges or dentures.",
    look: ["Decay at the roots where gums have receded", "Dry mouth from medicines", "Dentures that no longer fit well", "Sores or patches that do not heal"],
    home: ["Clean dentures every day and take them out at night", "Sip water often if your mouth is dry", "Bring a list of your medicines to the check-up"],
  },
];

/** Dental first aid, for "If it happens tonight". */
export interface FirstAid {
  key: string;
  title: string;
  now: string[];
  call: string;
  urgent?: boolean;
}

export const FIRST_AID: FirstAid[] = [
  {
    key: "knocked-out",
    title: "A tooth knocked out",
    now: [
      "Pick it up by the top, not the root",
      "If it is dirty, rinse it briefly in milk or clean water; do not scrub",
      "An adult tooth can be pushed gently back into place and held there by biting on a clean cloth",
      "If not, keep it in milk",
      "Milk teeth are not put back",
    ],
    call: "Come in straight away, within the hour if you can: the sooner, the more likely the tooth can be saved.",
    urgent: true,
  },
  {
    key: "broken",
    title: "A broken or chipped tooth",
    now: ["Rinse your mouth with warm water", "Keep any pieces in milk or water", "A cold pack on the cheek helps any swelling"],
    call: "Call the clinic for a visit the same or the next day.",
  },
  {
    key: "toothache",
    title: "Toothache",
    now: ["Rinse with warm water", "Floss gently to remove food stuck between the teeth", "A pain reliever you usually take, as the pack says", "Do not put a tablet on the gum: it burns"],
    call: "Call the clinic for a visit. Toothache rarely settles for good on its own.",
  },
  {
    key: "swelling",
    title: "A swollen face or jaw",
    now: ["A cold pack on the outside of the cheek", "Do not put heat on the swelling"],
    call: "Call the clinic today. With fever, or trouble swallowing or breathing, go to a hospital emergency at once or call 108.",
    urgent: true,
  },
  {
    key: "bleeding",
    title: "Bleeding after an extraction",
    now: ["Bite firmly on a clean, folded gauze or cloth for 30 to 45 minutes", "Sit up; do not lie flat", "For a day, no rinsing, spitting, straws or smoking"],
    call: "If it is still bleeding after that, call the clinic.",
  },
  {
    key: "crown",
    title: "A lost filling or crown",
    now: ["Keep the crown safe and bring it with you", "Chew on the other side", "Sensitive? Avoid very hot and cold food"],
    call: "Call the clinic for a visit in the next few days.",
  },
];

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

// ---------------------------------------------------------------------------
// The first visit, myths and facts, and the ways to replace a missing tooth
// (general information shown by the dentist designs; no claims or comparisons
// between clinics)
// ---------------------------------------------------------------------------

export interface VisitStep {
  title: string;
  text: string;
}

/** What usually happens at a first visit, in order. */
export const FIRST_VISIT: VisitStep[] = [
  { title: "Arrive", text: "A short form about your health and any medicines you take. Bring old X-rays or reports if you have them." },
  { title: "Talk", text: "What brings you in, what worries you, and anything that bothered you at a dentist before." },
  { title: "Check", text: "Teeth, gums, bite and the soft parts of the mouth, with a mirror and a good light." },
  { title: "X-rays, if needed", text: "Only the ones that help with a decision, and you are told why each one is taken." },
  { title: "The plan", text: "What was found, the options, how many visits each takes and what it costs." },
  { title: "You decide", text: "Nothing starts until you agree. Simple care can sometimes begin the same day." },
];

export type Verdict = "myth" | "fact" | "partly";

export interface MythFact {
  claim: string;
  verdict: Verdict;
  text: string;
}

export const VERDICT_LABEL: Record<Verdict, string> = { myth: "Myth", fact: "Fact", partly: "Partly true" };

/** Common beliefs about teeth, each with a short, plain answer. */
export const MYTHS: MythFact[] = [
  { claim: "Brushing harder cleans teeth better.", verdict: "myth", text: "Hard scrubbing wears the enamel and pushes the gums back. A soft brush and small, gentle circles for two minutes clean well." },
  { claim: "If your gums bleed, stop brushing them.", verdict: "myth", text: "Bleeding is usually a sign of inflamed gums. Keep brushing gently, clean between the teeth, and have them checked if it lasts more than a week or two." },
  { claim: "Milk teeth do not matter, they fall out anyway.", verdict: "myth", text: "Milk teeth hold the space for adult teeth and help children chew and speak. Decay in them can hurt and spread." },
  { claim: "Root canal treatment is very painful.", verdict: "myth", text: "It is done under local anaesthesia and usually feels much like a filling. It relieves the pain of an infected tooth." },
  { claim: "Sugar harms teeth mainly by the amount you eat.", verdict: "partly", text: "How often matters more than how much. Sipping and snacking through the day keeps acid on the teeth for longer." },
  { claim: "You only need a dentist when something hurts.", verdict: "myth", text: "Early decay and gum disease often do not hurt. A check-up finds them while the treatment is still small." },
  { claim: "A missing back tooth does not need replacing.", verdict: "myth", text: "The teeth beside the gap can drift and tilt, and the tooth above or below can grow into the space. The options are worth talking through." },
  { claim: "Children can use fluoride toothpaste.", verdict: "fact", text: "A smear for children under three and a pea-sized amount from three to six, with an adult helping. Spit it out, do not rinse." },
];

export type ReplaceOption = "implant" | "bridge" | "denture";

/** Ways to replace a missing tooth, compared point by point (general information). */
export const REPLACE_OPTIONS: { key: ReplaceOption; title: string; text: string }[] = [
  { key: "implant", title: "Implant", text: "A small post placed in the jawbone, with a crown on top." },
  { key: "bridge", title: "Bridge", text: "A false tooth held in place by crowns on the teeth either side." },
  { key: "denture", title: "Denture", text: "A plate with one or more false teeth, taken out to clean." },
];

export const REPLACE_ROWS: { label: string; values: Record<ReplaceOption, string> }[] = [
  { label: "Fixed or removable", values: { implant: "Fixed", bridge: "Fixed", denture: "Removable" } },
  { label: "The teeth next to it", values: { implant: "Left as they are", bridge: "Shaped to hold the crowns", denture: "Clasps may rest on them" } },
  { label: "Usually needs", values: { implant: "Enough healthy bone and gums", bridge: "Strong teeth either side", denture: "Healthy gums; can replace many teeth" } },
  { label: "How long it takes", values: { implant: "A few months, while the bone heals around the post", bridge: "A few weeks", denture: "A few weeks" } },
  { label: "Cleaning at home", values: { implant: "Like a natural tooth, with care around the post", bridge: "Floss threaded under the false tooth", denture: "Taken out, brushed and soaked every day" } },
];
