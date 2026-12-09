import { openDaysSummary } from "@/lib/timings";
import type { PublicDoctor } from "@/templates/types";

/**
 * General Ayurveda content for Ayurveda doctors' designs (Neem t12): the three
 * doshas, the eight-fold examination, the first consultation, Panchakarma,
 * the daily routine and the six seasons, taking medicines safely, and the
 * FAQ. Server-safe (no "use client"): client widgets import it too.
 *
 * NCISM / NMC: information only. No cures, no "no side effects", no "100%
 * natural / safe", no superlatives; conditions are what patients come for,
 * alongside their other doctors' care. Devanagari names are decorative and
 * always sit beside the English ones.
 */

export type DoshaKey = "vata" | "pitta" | "kapha";

export interface Dosha {
  key: DoshaKey;
  name: string;
  dev: string;
  elements: string;
  qualities: string[];
  governs: string;
  imbalance: string;
}

export const DOSHAS: Dosha[] = [
  {
    key: "vata",
    name: "Vata",
    dev: "वात",
    elements: "Space and air",
    qualities: ["Dry", "Light", "Cold", "Rough", "Mobile"],
    governs: "Movement: breathing, circulation, the nerves, speech and the passing of waste.",
    imbalance: "Dryness, wind and bloating, aches, worry and broken sleep.",
  },
  {
    key: "pitta",
    name: "Pitta",
    dev: "पित्त",
    elements: "Fire and water",
    qualities: ["Hot", "Sharp", "Light", "Slightly oily", "Spreading"],
    governs: "Transformation: digestion, metabolism, body heat, and the clarity of the eyes and the mind.",
    imbalance: "Acidity, a burning feeling, rashes, too much heat and a short temper.",
  },
  {
    key: "kapha",
    name: "Kapha",
    dev: "कफ",
    elements: "Water and earth",
    qualities: ["Heavy", "Slow", "Cool", "Oily", "Stable"],
    governs: "Structure: strength, the moisture of the joints and skin, stamina and a steady mind.",
    imbalance: "Heaviness, slow digestion, congestion, weight gain and sluggishness.",
  },
];

export interface Examination {
  name: string;
  dev: string;
  english: string;
  text: string;
}

/** Ashtavidha pariksha: the eight-fold examination at an Ayurvedic consultation. */
export const ASHTAVIDHA: Examination[] = [
  { name: "Nadi", dev: "नाडी", english: "Pulse", text: "The pulse at the wrist, felt for its speed, strength and rhythm." },
  { name: "Mutra", dev: "मूत्र", english: "Urine", text: "How often, how much and its colour, with your reports if you have them." },
  { name: "Mala", dev: "मल", english: "Stool", text: "Digestion and bowel habits: how regular they are, and any recent change." },
  { name: "Jihva", dev: "जिह्वा", english: "Tongue", text: "Its colour and coating, read as a sign of digestion." },
  { name: "Shabda", dev: "शब्द", english: "Voice", text: "The voice and speech, and sounds such as a cough or a wheeze." },
  { name: "Sparsha", dev: "स्पर्श", english: "Touch", text: "The skin's warmth, moisture and texture." },
  { name: "Drik", dev: "दृक्", english: "Eyes", text: "The eyes: their colour, moisture and brightness." },
  { name: "Akriti", dev: "आकृति", english: "Build", text: "Height, weight and build, taken together." },
];

export interface ConsultStep {
  title: string;
  text: string;
}

/** The first consultation, step by step. */
export const CONSULT_STEPS: ConsultStep[] = [
  { title: "Your story", text: "What brings you in, your history, food, sleep and work, and the medicines you already take. Bring your reports." },
  { title: "The examination", text: "The eight-fold examination, with blood pressure, weight and any modern tests that are needed." },
  { title: "Prakriti and the plan", text: "Your constitution, what is out of balance, and a plan: medicines, food, routine and, if suitable, therapies." },
  { title: "Reviews", text: "Follow-ups every two to four weeks to see how you are doing and adjust the plan." },
];

export interface PanchakarmaStep {
  name: string;
  dev: string;
  text: string;
}

/** The five actions of Panchakarma. */
export const PANCHAKARMA: PanchakarmaStep[] = [
  { name: "Vamana", dev: "वमन", text: "Therapeutic vomiting, planned for some Kapha conditions." },
  { name: "Virechana", dev: "विरेचन", text: "Therapeutic purgation with herbal medicines." },
  { name: "Basti", dev: "बस्ति", text: "Medicated oil or herbal enemas, given as a course." },
  { name: "Nasya", dev: "नस्य", text: "Medicated oil or drops given through the nose." },
  { name: "Raktamokshana", dev: "रक्तमोक्षण", text: "Bloodletting; rarely done, and only where it is suitable." },
];

export interface RoutineStep {
  /** Hour of the day, 0–24 (5.5 = 5:30 am). */
  hour: number;
  time: string;
  title: string;
  text: string;
}

/** Dinacharya: the daily routine Ayurveda recommends. */
export const DINACHARYA: RoutineStep[] = [
  { hour: 5.5, time: "5:30 am", title: "Rise before sunrise", text: "Ayurveda calls the quiet hour before dawn the time to wake." },
  { hour: 6.5, time: "6:30 am", title: "Cleanse", text: "Brush, scrape the tongue, rinse the mouth and sip warm water." },
  { hour: 7.5, time: "7:30 am", title: "Move, then oil and bathe", text: "Exercise to about half your strength, then an oil massage (abhyanga) before the bath." },
  { hour: 13, time: "1 pm", title: "The main meal at midday", text: "When Ayurveda holds digestion to be strongest. Sit down, and don't hurry." },
  { hour: 19.5, time: "7:30 pm", title: "A light, early dinner", text: "Two to three hours before bed, so the meal is digested before sleep." },
  { hour: 22, time: "10 pm", title: "Sleep by ten", text: "Screens off a little earlier, and a regular bedtime through the week." },
];

export interface Ritu {
  name: string;
  dev: string;
  english: string;
  months: string;
  /** First day of the season, as [month 1–12, day]. */
  from: [number, number];
  advice: string;
}

/** Ritucharya: the six Indian seasons, with Ayurveda's advice for each. */
export const RITUS: Ritu[] = [
  { name: "Shishira", dev: "शिशिर", english: "Late winter", months: "Mid-Jan to mid-Mar", from: [1, 15], advice: "Cold and dry. Warm, freshly cooked, nourishing food, oil massage, and keep warm in the wind." },
  { name: "Vasanta", dev: "वसंत", english: "Spring", months: "Mid-Mar to mid-May", from: [3, 15], advice: "Kapha loosens. Lighter, warm meals, less heavy and fried food, and regular exercise." },
  { name: "Grishma", dev: "ग्रीष्म", english: "Summer", months: "Mid-May to mid-Jul", from: [5, 15], advice: "Heat and thirst. Light, cooling, liquid food such as buttermilk and fruit; avoid the midday sun." },
  { name: "Varsha", dev: "वर्षा", english: "Monsoon", months: "Mid-Jul to mid-Sep", from: [7, 15], advice: "Digestion is weak. Warm, freshly cooked meals and boiled water; go easy on raw food and street food." },
  { name: "Sharad", dev: "शरद", english: "Autumn", months: "Mid-Sep to mid-Nov", from: [9, 15], advice: "Pitta rises after the rains. Cooling, simple food; less spicy, sour and fried; shade from the sun." },
  { name: "Hemanta", dev: "हेमंत", english: "Early winter", months: "Mid-Nov to mid-Jan", from: [11, 15], advice: "Digestion is strong. Wholesome, warm meals, ghee in moderation, oil massage and exercise." },
];

/** The season a date falls in (index into RITUS). */
export function rituIndex(date: Date): number {
  const v = (date.getMonth() + 1) * 100 + date.getDate();
  const starts = RITUS.map((r) => r.from[0] * 100 + r.from[1]);
  let i = RITUS.length - 1;
  starts.forEach((s, k) => {
    if (v >= s) i = k;
  });
  return v < starts[0]! ? RITUS.length - 1 : i;
}

export type SafetyKey = "prescribed" | "licensed" | "tell" | "care";

export const MEDICINE_SAFETY: { key: SafetyKey; title: string; text: string }[] = [
  { key: "prescribed", title: "Only as prescribed", text: "Take the dose and course your physician gives you, and come back for a review rather than carrying on alone." },
  { key: "licensed", title: "From licensed makers", text: "Buy from a licensed pharmacy, and check the label for the maker's licence number, batch and expiry date." },
  { key: "tell", title: "Tell every doctor", text: "Tell your other doctors what you take, and tell us what they prescribe. Don't stop prescribed medicines." },
  { key: "care", title: "With extra care", text: "In pregnancy, when breastfeeding, for children and with kidney or liver disease, take them only on a doctor's advice." },
];

export type AyurvedaGroup = "consult" | "panchakarma" | "therapy" | "other";

export const AYURVEDA_GROUP_LABEL: Record<AyurvedaGroup, string> = {
  consult: "Consultations",
  panchakarma: "Panchakarma",
  therapy: "Therapies",
  other: "Other care",
};
export const AYURVEDA_GROUP_ORDER: AyurvedaGroup[] = ["consult", "panchakarma", "therapy", "other"];

/** The kind of an Ayurvedic service, from its name. External therapies (kati basti, pinda sweda…) are checked before Panchakarma's basti. */
export function ayurvedaGroup(name: string): AyurvedaGroup {
  const n = name.toLowerCase();
  if (/abhyanga|shirodhara|dhara|kizhi|pizhichil|pothichil|swedan|sweda|kati|janu|greeva|pinda|potli|udvartan|tarpan|pichu|lepa|massage|steam/.test(n)) return "therapy";
  if (/panchakarma|vamana|virechan|basti|vasti|nasya|raktamoksh|detox/.test(n)) return "panchakarma";
  if (/consult|follow|review|advice|diet|routine|prakriti|plan|assessment|nadi|check/.test(n)) return "consult";
  return "other";
}

export type ConditionArea = "digestion" | "joints" | "skin" | "mind" | "women" | "breathing" | "lifestyle" | "other";

export const CONDITION_AREA_LABEL: Record<ConditionArea, string> = {
  digestion: "Digestion",
  joints: "Joints and muscles",
  skin: "Skin and hair",
  mind: "Mind and sleep",
  women: "Women's health",
  breathing: "Breathing and allergies",
  lifestyle: "Weight and lifestyle",
  other: "Other",
};
export const CONDITION_AREA_ORDER: ConditionArea[] = ["digestion", "joints", "skin", "mind", "women", "breathing", "lifestyle", "other"];

/** Where a condition belongs, from its name. */
export function conditionArea(name: string): ConditionArea {
  const n = name.toLowerCase();
  if (/acid|digest|bloat|constipat|bowel|ibs|gastr|piles|appetite|liver/.test(n)) return "digestion";
  if (/joint|back|knee|neck|spondyl|arthrit|sciatica|muscle|frozen|gout/.test(n)) return "joints";
  if (/skin|eczema|psoria|acne|hair|dandruff|itch|urticaria|pigment/.test(n)) return "skin";
  if (/stress|sleep|anxi|insomnia|migraine|headache|memory|tired|fatigue/.test(n)) return "mind";
  if (/period|pcos|pcod|menopaus|menstru|fertil|pregnan|white discharge/.test(n)) return "women";
  if (/cold|sinus|asthma|cough|allerg|breath/.test(n)) return "breathing";
  if (/weight|obes|diabet|sugar|cholesterol|blood pressure|thyroid|lifestyle/.test(n)) return "lifestyle";
  return "other";
}

/** Questions and answers for an Ayurveda doctor's page (Neem t12). */
export function ayurvedaFaqs(d: PublicDoctor): { q: string; a: string }[] {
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
    q: "How do I book a consultation?",
    a: "Send a request with the form on this page and the clinic will call you back to fix a time. You can also call or WhatsApp the clinic.",
  });
  out.push({
    q: "What happens at the first consultation?",
    a: "It takes longer than a follow-up: your history, food, sleep and routine, the traditional eight-fold examination with blood pressure and weight, and a plan explained to you before you leave.",
  });
  out.push({
    q: "Can I take Ayurvedic medicines with my other medicines?",
    a: "Tell the doctor about every medicine you take, and keep taking what your other doctors have prescribed. The plan is made to work alongside their care, not in place of it.",
  });
  if (d.services.some((s) => ayurvedaGroup(s.name) === "panchakarma"))
    out.push({
      q: "Is Panchakarma suitable for everyone?",
      a: "No. Whether a course suits you depends on your health, age and strength. Pregnancy, some heart and kidney conditions, a recent illness or frailty can rule some therapies out. What is planned, and why, is explained before you agree to it.",
    });
  out.push({
    q: "What should I bring?",
    a: "Your recent reports and prescriptions, and a list of the medicines and supplements you take, including any Ayurvedic or home remedies.",
  });
  if (c && typeof c.fee === "number")
    out.push({ q: "What is the consultation fee?", a: `The consultation fee at ${c.name} is ₹${c.fee.toLocaleString("en-IN")}. Medicines and therapies are charged separately, and the cost is explained before they start.` });
  if (d.languages.length) out.push({ q: `Which languages does ${d.fullName} speak?`, a: `${d.languages.join(", ")}.` });
  return out;
}

/* ── For Chandan (t13), Ayurveda doctors' design 2 ─────────────────────── */

export interface PrakritiQuestion {
  q: string;
  /** One answer for each dosha, in the order vata, pitta, kapha. */
  options: [string, string, string];
}

/**
 * A short, general self-check of the body's tendencies, as Ayurveda reads
 * them. Not a diagnosis: the physician assesses prakriti at the consultation.
 */
export const PRAKRITI_QUESTIONS: PrakritiQuestion[] = [
  { q: "Your build", options: ["Slim, light; hard to put on weight", "Medium and muscular", "Broad and solid; puts on weight easily"] },
  { q: "Your skin", options: ["Dry and rough, cracks in winter", "Warm, soft, flushes or rashes easily", "Smooth, cool and a little oily"] },
  { q: "Your appetite", options: ["Comes and goes; meals are irregular", "Strong; irritable if a meal is late", "Steady but small; can skip a meal easily"] },
  { q: "Your digestion", options: ["Gas and bloating, a tendency to constipation", "Quick, with acidity or loose stools at times", "Slow; heavy after meals"] },
  { q: "Your sleep", options: ["Light, broken, easily woken", "Sound but short", "Deep and long; slow to wake"] },
  { q: "Heat and cold", options: ["Feels the cold; likes warmth", "Feels the heat; likes cool places", "Comfortable in most weather but dislikes damp cold"] },
  { q: "Under stress", options: ["Worried and restless", "Irritable and impatient", "Calm, sometimes withdrawn"] },
  { q: "The way you work", options: ["Quick, many ideas, bursts of energy", "Focused, organised, competitive", "Slow to start, steady and patient"] },
];

export type RasaKey = "madhura" | "amla" | "lavana" | "katu" | "tikta" | "kashaya";
export type DoshaEffect = "up" | "down";

export interface Rasa {
  key: RasaKey;
  name: string;
  dev: string;
  english: string;
  foods: string[];
  /** How the taste is said to move each dosha. */
  effect: Record<DoshaKey, DoshaEffect>;
  note: string;
}

/** Shad rasa: Ayurveda's six tastes, with everyday foods for each. Food information only. */
export const RASAS: Rasa[] = [
  { key: "madhura", name: "Madhura", dev: "मधुर", english: "Sweet", foods: ["Rice and wheat", "Milk and ghee", "Dates", "Sweet potato"], effect: { vata: "down", pitta: "down", kapha: "up" }, note: "Nourishing and grounding; the base of most meals." },
  { key: "amla", name: "Amla", dev: "अम्ल", english: "Sour", foods: ["Lemon", "Curd", "Tamarind", "Kokum"], effect: { vata: "down", pitta: "up", kapha: "up" }, note: "Wakes up the appetite; good in small amounts." },
  { key: "lavana", name: "Lavana", dev: "लवण", english: "Salty", foods: ["Rock salt", "Sea salt", "Pickles", "Papad"], effect: { vata: "down", pitta: "up", kapha: "up" }, note: "Helps taste and digestion; too much holds water." },
  { key: "katu", name: "Katu", dev: "कटु", english: "Pungent", foods: ["Ginger", "Black pepper", "Garlic", "Mustard"], effect: { vata: "up", pitta: "up", kapha: "down" }, note: "Warming and light; clears heaviness." },
  { key: "tikta", name: "Tikta", dev: "तिक्त", english: "Bitter", foods: ["Bitter gourd", "Fenugreek", "Methi leaves", "Turmeric"], effect: { vata: "up", pitta: "down", kapha: "down" }, note: "Cooling and drying; a little goes a long way." },
  { key: "kashaya", name: "Kashaya", dev: "कषाय", english: "Astringent", foods: ["Moong and other pulses", "Pomegranate", "Raw banana", "Green leafy vegetables"], effect: { vata: "up", pitta: "down", kapha: "down" }, note: "Firming and drying; the dry feeling in the mouth." },
];

export interface PanchakarmaPhase {
  name: string;
  dev: string;
  english: string;
  text: string;
  steps: string[];
}

/** The three phases of a Panchakarma course. How long each lasts is decided for each patient. */
export const PANCHAKARMA_PHASES: PanchakarmaPhase[] = [
  {
    name: "Purvakarma",
    dev: "पूर्वकर्म",
    english: "Preparation",
    text: "The body is prepared over a few days before the main therapy.",
    steps: ["An examination and your reports", "Medicated ghee or oil taken by mouth (snehana)", "Oil massage and herbal steam (swedana)", "Light, simple food"],
  },
  {
    name: "Pradhanakarma",
    dev: "प्रधानकर्म",
    english: "The main therapy",
    text: "The therapy chosen for you, such as virechana, basti or nasya, given at the clinic and watched closely.",
    steps: ["One of the five actions, chosen for you", "Given at the clinic, under supervision", "Rest on the day"],
  },
  {
    name: "Paschatkarma",
    dev: "पश्चात्कर्म",
    english: "After care",
    text: "A graded diet brings digestion back slowly, with advice on routine.",
    steps: ["Thin gruel first, then soft and then regular meals (samsarjana)", "Rest and an early night", "A review before the course ends"],
  },
];

/* ── Kerala therapies (Kamal clinic t16, Tamra doctor t14) ─────────────── */

export type TherapyIcon = "hands" | "bundle" | "drops" | "stream" | "leaf";

export interface KeralaTherapy {
  /** Matches a service name that offers this therapy. */
  re: RegExp;
  name: string;
  dev?: string;
  meaning: string;
  text: string;
  time: string;
  icon: TherapyIcon;
}

/** Kerala's therapies: a page shows only those the clinic or doctor lists (by name). */
export const KERALA_THERAPIES: KeralaTherapy[] = [
  { re: /abhyang/i, name: "Abhyanga", dev: "अभ्यंग", meaning: "Oil massage", text: "Full-body massage with warm medicated oil in long, even strokes, usually followed by steam.", time: "About 45–60 minutes", icon: "hands" },
  { re: /ela ?kizhi|patra pinda/i, name: "Elakizhi", meaning: "Ela, leaf · Kizhi, bundle", text: "Bundles of herbal leaves, fried in medicated oil, are warmed again and again and pressed over the body.", time: "About 45 minutes", icon: "bundle" },
  { re: /podi ?kizhi|churna pinda/i, name: "Podikizhi", meaning: "Podi, powder · Kizhi, bundle", text: "Bundles of herbal powders are warmed and pressed over the body, with little or no oil.", time: "About 45 minutes", icon: "bundle" },
  { re: /n?java?ra ?kizhi|shashtika/i, name: "Njavarakizhi", meaning: "Njavara, a Kerala rice · Kizhi, bundle", text: "Bundles of njavara rice cooked in milk and a herbal decoction are rubbed over the body while warm, after an oil massage.", time: "About 60 minutes", icon: "bundle" },
  { re: /pizhichil|sarvanga ?dhara/i, name: "Pizhichil", meaning: "Squeezing", text: "Warm medicated oil is squeezed from cloths over the body in a steady flow while it is gently massaged, usually by two therapists.", time: "About 60 minutes", icon: "drops" },
  { re: /shiro ?dhara/i, name: "Shirodhara", dev: "शिरोधारा", meaning: "Shira, head · Dhara, stream", text: "A steady stream of warm oil, milk or buttermilk is poured over the forehead from a vessel that swings gently above.", time: "About 45 minutes", icon: "stream" },
  { re: /takra ?dhara|thakra ?dhara/i, name: "Takradhara", meaning: "Takra, buttermilk · Dhara, stream", text: "Shirodhara given with medicated buttermilk.", time: "About 45 minutes", icon: "stream" },
  { re: /thala ?pothichil|shiro ?lepa/i, name: "Thalapothichil", meaning: "Thala, head · Pothichil, wrapping", text: "A paste of herbs mixed with buttermilk is spread over the head and wrapped in a leaf, then left for a while.", time: "About 45 minutes", icon: "leaf" },
];

/* ── For Tamra (t14), Ayurveda doctors' design 3 ───────────────────────── */

export type PillarKey = "ahara" | "vihara" | "aushadha" | "chikitsa";

/** The four parts of an Ayurvedic plan. */
export const CARE_PILLARS: { key: PillarKey; name: string; dev: string; english: string; text: string }[] = [
  { key: "ahara", name: "Ahara", dev: "आहार", english: "Food", text: "What to eat, how much and when, for your constitution, your digestion and the season." },
  { key: "vihara", name: "Vihara", dev: "विहार", english: "Routine", text: "Sleep, exercise, work and rest: small, steady changes to the day that you can keep up." },
  { key: "aushadha", name: "Aushadha", dev: "औषध", english: "Medicines", text: "Classical Ayurvedic medicines from licensed makers, only when needed, for a set course and reviewed." },
  { key: "chikitsa", name: "Chikitsa", dev: "चिकित्सा", english: "Therapies", text: "Oil therapies and Panchakarma at the clinic, if an examination shows they suit you." },
];

export interface Dhatu {
  name: string;
  dev: string;
  english: string;
  text: string;
}

/**
 * Sapta dhatu: the seven tissues of the body as Ayurveda describes them, each
 * said to be nourished in turn from the one before. General information.
 */
export const SAPTA_DHATU: Dhatu[] = [
  { name: "Rasa", dev: "रस", english: "Plasma and lymph", text: "The first tissue formed from digested food; it carries nourishment through the body." },
  { name: "Rakta", dev: "रक्त", english: "Blood", text: "Carries life and warmth to every part, and gives the skin its colour." },
  { name: "Mamsa", dev: "मांस", english: "Muscle", text: "Covers and holds the body, and gives it strength to move." },
  { name: "Meda", dev: "मेद", english: "Fat", text: "Keeps the body lubricated and insulated; too much or too little both upset the balance." },
  { name: "Asthi", dev: "अस्थि", english: "Bone", text: "The frame of the body, along with the teeth, nails and hair." },
  { name: "Majja", dev: "मज्जा", english: "Marrow and nerves", text: "Fills the bones, and is linked with the nerves and the brain." },
  { name: "Shukra", dev: "शुक्र", english: "Reproductive tissue", text: "The last and most refined tissue, linked with fertility, vigour and immunity (ojas)." },
];

export interface AgniState {
  name: string;
  dev: string;
  english: string;
  dosha?: DoshaKey;
  text: string;
}

/** The four states of agni, the digestive fire, as Ayurveda describes them. */
export const AGNI_STATES: AgniState[] = [
  { name: "Sama agni", dev: "समाग्नि", english: "Balanced", text: "Steady appetite at regular times, food digested without discomfort, and regular bowels." },
  { name: "Vishama agni", dev: "विषमाग्नि", english: "Irregular", dosha: "vata", text: "Hungry one day and not the next, with gas, bloating or constipation. Linked with Vata." },
  { name: "Tikshna agni", dev: "तीक्ष्णाग्नि", english: "Sharp", dosha: "pitta", text: "A strong, urgent hunger, with acidity, heartburn or loose stools. Linked with Pitta." },
  { name: "Manda agni", dev: "मन्दाग्नि", english: "Slow", dosha: "kapha", text: "Little appetite, and a heavy, sleepy feeling after meals. Linked with Kapha." },
];
