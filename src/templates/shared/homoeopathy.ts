import { openDaysSummary } from "@/lib/timings";
import type { PublicDoctor } from "@/templates/types";

/**
 * Homoeopathy content for the homoeopathic doctors' designs (Cobalt t15 and
 * the next two). Pure and server-safe: plain data and helpers, no React.
 *
 * Copy rules (NCH, and the NMC rules the site follows for every doctor): no
 * cures, "no side effects", "100% safe / natural", ratings or superlatives;
 * homoeopathy is described as used alongside, not instead of, other care,
 * with the emergency number. General information, never a diagnosis.
 */

/* ── How the doctor takes your case ─────────────────────────────────────── */

export type CaseKey = "complaint" | "modalities" | "mind" | "sleep" | "appetite" | "weather" | "history" | "family";

export interface CaseArea {
  key: CaseKey;
  /** Short tab label. */
  short: string;
  title: string;
  text: string;
  /** Questions you may be asked. */
  asks: readonly string[];
}

/** The parts of a homoeopathic case history, in the order they are usually taken. */
export const CASE_AREAS: readonly CaseArea[] = [
  {
    key: "complaint",
    short: "Complaint",
    title: "Your complaint, in your words",
    text: "When it began, where you feel it, what it feels like and how it has changed. Your own words are written down as you say them.",
    asks: ["When did it start, and what was happening in your life then?", "Where exactly do you feel it, and does it move?"],
  },
  {
    key: "modalities",
    short: "Better or worse",
    title: "What makes it better or worse",
    text: "Homoeopaths call these modalities: the time of day, movement or rest, heat or cold, food, pressure or position that changes the complaint.",
    asks: ["Is it worse in the morning or at night?", "Does warmth, rest or pressure ease it?"],
  },
  {
    key: "mind",
    short: "Mood",
    title: "Mood and temperament",
    text: "How you feel and react, what worries you, and how stress shows itself in your body.",
    asks: ["How do you react when you are upset or under pressure?", "Do you prefer company or time alone when you are unwell?"],
  },
  {
    key: "sleep",
    short: "Sleep",
    title: "Sleep and dreams",
    text: "How you fall asleep and wake, the position you sleep in, and whether sleep leaves you rested.",
    asks: ["Do you wake up feeling rested?", "Do you wake at the same hour each night?"],
  },
  {
    key: "appetite",
    short: "Appetite",
    title: "Appetite, thirst and cravings",
    text: "Your appetite and thirst, the foods you crave or can't take, and whether food changes the complaint.",
    asks: ["Do you prefer sweet, salty or spicy food?", "How much water do you drink in a day?"],
  },
  {
    key: "weather",
    short: "Weather",
    title: "Heat, cold and the seasons",
    text: "Whether you feel the heat or the cold more than others, and whether the monsoon or winter brings the complaint back.",
    asks: ["Do you feel worse in the monsoon, in winter or in the heat?", "Do you like a fan on, or a blanket even in summer?"],
  },
  {
    key: "history",
    short: "History",
    title: "Your past illnesses",
    text: "Earlier illnesses, operations, injuries, vaccinations and long courses of medicine, with your reports and prescriptions.",
    asks: ["Which illnesses or operations have you had, and when?", "Which medicines do you take now?"],
  },
  {
    key: "family",
    short: "Family",
    title: "Your family's health",
    text: "Illnesses that run in the family, such as allergies, asthma, diabetes, thyroid problems or heart disease.",
    asks: ["Does anyone in your family have allergies or asthma?", "Did your parents have diabetes or high blood pressure?"],
  },
];

/* ── How a medicine is labelled: the potency scale ──────────────────────── */

export interface PotencyStep {
  /** As written on the label ("30C"). */
  label: string;
  name: string;
  /** How many dilution steps, in words. */
  steps: string;
  text: string;
  /** Vials to draw for this step (1–6), for the picture only. */
  vials: number;
}

/** From the mother tincture up the C scale, then the LM scale: what the number on a label means. */
export const POTENCY_STEPS: readonly PotencyStep[] = [
  {
    label: "Q",
    name: "Mother tincture",
    steps: "The starting extract",
    text: "The source, usually a plant, is soaked in alcohol and strained. The tincture is written as Q or Ø, and some medicines are given as the tincture itself, as drops in water.",
    vials: 1,
  },
  {
    label: "6C",
    name: "Sixth centesimal",
    steps: "6 steps of 1 in 100",
    text: "One part of the tincture is mixed with 99 parts of alcohol and shaken firmly (succussion). Repeated six times, it is labelled 6C.",
    vials: 2,
  },
  {
    label: "30C",
    name: "Thirtieth centesimal",
    steps: "30 steps of 1 in 100",
    text: "The same step, a dilution of one in a hundred with firm shaking, carried out thirty times. 30 and 30C mean the same on a label.",
    vials: 3,
  },
  {
    label: "200C",
    name: "Two-hundredth centesimal",
    steps: "200 steps of 1 in 100",
    text: "Two hundred steps on the C scale. The doctor chooses the potency for you, so two people with the same complaint may be given different ones.",
    vials: 4,
  },
  {
    label: "1M",
    name: "One thousandth centesimal",
    steps: "1,000 steps of 1 in 100",
    text: "M stands for a thousand steps on the C scale: 10M is ten thousand. These are usually given in single doses, far apart.",
    vials: 5,
  },
  {
    label: "LM",
    name: "Fifty-millesimal",
    steps: "Steps of 1 in 50,000",
    text: "A separate scale, written LM or 0/1, 0/2 and so on, with steps of one in fifty thousand. Usually taken as drops in water, often daily.",
    vials: 6,
  },
];

/* ── The forms medicines come in ────────────────────────────────────────── */

export type FormKey = "globules" | "dilution" | "tincture" | "tablets" | "biochemic" | "external";

export interface MedicineForm {
  key: FormKey;
  name: string;
  text: string;
  /** How it is usually taken. */
  how: string;
}

export const MEDICINE_FORMS: readonly MedicineForm[] = [
  { key: "globules", name: "Globules", text: "Small white sugar pills moistened with the medicine, in numbered sizes. The form most people know.", how: "Dissolved on the tongue" },
  { key: "dilution", name: "Dilutions", text: "The medicine as a liquid in alcohol, labelled with its potency.", how: "Drops on globules, or in water" },
  { key: "tincture", name: "Mother tinctures", text: "The starting extract, written Q. Some are prescribed as they are, for a short time.", how: "Drops in a little water" },
  { key: "tablets", name: "Tablets", text: "Lactose tablets carrying the medicine, including triturations, where the source is ground with milk sugar.", how: "Chewed or dissolved" },
  { key: "biochemic", name: "Tissue salts", text: "The twelve biochemic salts described by Dr Schüssler, as small tablets, usually in 3X, 6X or 12X.", how: "Dissolved on the tongue" },
  { key: "external", name: "For the skin", text: "Ointments, creams, oils and lotions, such as calendula or arnica, for use on unbroken skin unless you are told otherwise.", how: "Applied as directed" },
];

/* ── Taking homoeopathic medicines ──────────────────────────────────────── */

export type CareKey = "clean" | "touch" | "store" | "dose" | "sugar" | "children";

export const TAKING_CARE: readonly { key: CareKey; title: string; text: string }[] = [
  { key: "clean", title: "On a clean tongue", text: "Most homoeopaths ask for a gap of about 15 minutes from food, drinks and toothpaste either side of a dose." },
  { key: "touch", title: "Without handling them", text: "Tip the globules into the cap and then into your mouth. Put back any that fall, rather than handling them." },
  { key: "store", title: "Stored away from smells", text: "Keep the bottle closed, out of the sun and away from strong smells such as camphor, perfume and mothballs." },
  { key: "dose", title: "As prescribed", text: "Don't repeat, skip or change a dose on your own. If things change, call the clinic before the next dose." },
  { key: "sugar", title: "Sugar and alcohol", text: "Globules and tablets are sugar; dilutions and tinctures contain alcohol. Tell the doctor if you have diabetes or avoid alcohol." },
  { key: "children", title: "Out of children's reach", text: "Globules look like sweets. Keep every bottle out of reach, and give a child only what was prescribed for them." },
];

/* ── Alongside other care ───────────────────────────────────────────────── */

export const ALONGSIDE: readonly { title: string; text: string }[] = [
  { title: "Alongside, not instead", text: "Homoeopathy is used alongside other care. Keep taking what your other doctors prescribe, such as insulin, thyroid, blood pressure or epilepsy medicines and inhalers." },
  { title: "Tell every doctor", text: "Tell each doctor everything you take, homoeopathic medicines included, and bring your reports to each visit." },
  { title: "Pregnancy and children", text: "Tell the doctor if you are pregnant or breastfeeding. Homoeopathy does not replace a child's vaccinations or check-ups." },
  { title: "When it is urgent", text: "Chest pain, difficulty breathing, a high fever in a baby, a serious injury or fainting need a hospital now. Call 108." },
];

/* ── Acute and chronic care ─────────────────────────────────────────────── */

export const CARE_KINDS: readonly { key: "acute" | "chronic"; name: string; examples: string; text: string; visits: string }[] = [
  {
    key: "acute",
    name: "Recent illness",
    examples: "Colds, coughs, fevers, an upset stomach, a minor injury",
    text: "A shorter visit about what has changed in the last few days. You are asked to report back soon, and to go to a hospital if you feel worse.",
    visits: "Report back in 2 to 3 days",
  },
  {
    key: "chronic",
    name: "Long-standing problems",
    examples: "Allergies, skin problems, migraines, joint pain, poor sleep",
    text: "A long first visit for your whole history, then follow-ups to see what has changed. The plan is reviewed as you go, alongside your other care.",
    visits: "Follow-ups every 2 to 6 weeks",
  },
];

/** The course of care for a long-standing problem. */
export const FOLLOW_UP_STEPS: readonly { title: string; text: string; time: string }[] = [
  { title: "The first consultation", text: "Your complaint and your whole history, taken in detail and written down.", time: "45 to 60 minutes" },
  { title: "Your medicine", text: "Labelled with its name, potency and how often to take it, with written instructions.", time: "The same day" },
  { title: "Follow-ups", text: "What has changed and what hasn't. The medicine or its potency may be changed.", time: "Every 2 to 6 weeks" },
  { title: "Review", text: "If there is no change, the plan is reviewed, and tests or another doctor's opinion are suggested where needed.", time: "As the plan needs" },
];

/* ── Homoeopathy in India ──────────────────────────────────────────────── */

export const HOMOEO_FACTS: readonly { big: string; text: string }[] = [
  { big: "1796", text: "Samuel Hahnemann, a German physician, describes the principle of similars." },
  { big: "5½ yrs", text: "The BHMS degree, including a one-year internship." },
  { big: "3 yrs", text: "The MD (Homoeopathy), a postgraduate degree after the BHMS, in a subject such as Materia Medica, Organon or Repertory." },
  { big: "2020", text: "The National Commission for Homoeopathy Act sets the standards for education and practice." },
  { big: "HPI", text: "The Homoeopathic Pharmacopoeia of India sets the standards medicines are made to." },
];

/* ── Conditions, by area ────────────────────────────────────────────────── */

export type HomoeoArea = "children" | "skin" | "breathing" | "digestion" | "women" | "joints" | "mind" | "other";

export const HOMOEO_AREA_ORDER: readonly HomoeoArea[] = ["skin", "breathing", "digestion", "women", "children", "joints", "mind", "other"];

export const HOMOEO_AREA_LABEL: Record<HomoeoArea, string> = {
  children: "Children",
  skin: "Skin and hair",
  breathing: "Allergies and breathing",
  digestion: "Digestion",
  women: "Women's health",
  joints: "Joints and pain",
  mind: "Head, mind and sleep",
  other: "Other concerns",
};

/** Where a condition belongs, from its name (children's problems first, so "Recurrent colds in children" is a child's). */
export function homoeoArea(name: string): HomoeoArea {
  const n = name.toLowerCase();
  if (/child|kid|infant|baby|teeth|teething|bed-?wetting|school/.test(n)) return "children";
  if (/skin|eczema|psoria|acne|wart|urticaria|hives|vitiligo|hair|dandruff|alopecia|itch|pigment/.test(n)) return "skin";
  if (/allerg|rhinit|sinus|asthma|cough|cold|tonsil|adenoid|bronch|breath|sneez/.test(n)) return "breathing";
  if (/acid|gastr|ibs|bowel|constipa|digest|piles|haemorrhoid|hemorrhoid|bloat|colic|appetite/.test(n)) return "digestion";
  if (/pcos|pcod|period|menstru|menopaus|fertil|white discharge|leucor|pregnan|breast/.test(n)) return "women";
  if (/arthrit|joint|back|neck|spondyl|sciatica|gout|knee|shoulder|muscle|sprain|pain/.test(n)) return "joints";
  if (/anxi|stress|sleep|insomnia|migraine|headache|mood|memory|fatigue|tired/.test(n)) return "mind";
  return "other";
}

/* ── Questions and answers ──────────────────────────────────────────────── */

/** Questions and answers for a homoeopathic doctor's page. */
export function homoeoFaqs(d: PublicDoctor): { q: string; a: string }[] {
  const c = d.clinics[0];
  const out: { q: string; a: string }[] = [];
  if (c) {
    const hours = openDaysSummary(c.timings).replace(/ \| /g, "; ");
    out.push({
      q: `Where does ${d.fullName} see patients?`,
      a: `${c.name}, ${c.fullAddress}.${
        d.clinics.length > 1
          ? ` Also at ${d.clinics
              .slice(1)
              .map((x) => (x.name.includes(x.area.name) ? x.name : `${x.name}, ${x.area.name}`))
              .join(" and ")}.`
          : ""
      }`,
    });
    if (hours) out.push({ q: "What are the clinic timings?", a: `${c.name}: ${hours}.${c.appointmentNote ? ` ${c.appointmentNote}` : ""}` });
  }
  out.push({
    q: "Why is the first consultation so long?",
    a: "A homoeopathic case history covers more than the complaint: what makes it better or worse, your sleep, appetite, mood and past illnesses. It usually takes 45 minutes to an hour; follow-ups are shorter.",
  });
  out.push({
    q: "Can I keep taking my other medicines?",
    a: "Yes. Keep taking what your other doctors have prescribed, and tell each doctor everything you take. Homoeopathy is used alongside their care, not in place of it.",
  });
  out.push({
    q: "How long will treatment take?",
    a: "It depends on the problem. A recent illness is reviewed within days; a long-standing one is followed up every few weeks and reviewed as you go. If nothing changes, the plan is changed, or tests or another opinion are suggested.",
  });
  out.push({
    q: "I have diabetes. Can I take globules?",
    a: "Tell the doctor first. Globules and tablets are made of sugar, so the medicine can be given another way, such as drops in water.",
  });
  out.push({
    q: "Do I have to avoid any foods?",
    a: "Usually only around each dose: nothing to eat or drink for about 15 minutes either side. Some homoeopaths also ask you to avoid strong mint or camphor while taking a medicine; you will be told if that applies to you.",
  });
  out.push({
    q: "Is homoeopathy given to children?",
    a: "Children are often brought for colds, allergies, skin problems and poor appetite, and are given small globules. It doesn't replace vaccinations, and a child who is very unwell should be seen at a hospital straight away.",
  });
  if (c && typeof c.fee === "number")
    out.push({ q: "What is the consultation fee?", a: `The consultation fee at ${c.name} is ₹${c.fee.toLocaleString("en-IN")}. The cost of medicines is explained before they are given.` });
  if (d.languages.length) out.push({ q: `Which languages does ${d.fullName} speak?`, a: `${d.languages.join(", ")}.` });
  return out;
}
