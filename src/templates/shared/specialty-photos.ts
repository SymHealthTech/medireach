import type { PublicDoctor } from "@/templates/types";

/**
 * Photo library by specialty for the doctor website designs. Each design's
 * hero carousel and photo bands use the set that matches the doctor: a
 * dermatologist gets skin-care photos, a paediatrician children's photos and
 * so on. The primary specialty is checked first, then the others, then the
 * system of medicine (Ayurveda, homoeopathy…). With no match, the design's
 * own general photos are used (`fallback`), else general clinic photos.
 * Hospital designs use a set too for single-specialty hospital types
 * (`hospitalPhotoGroup`). The forms show the same set (design-photos.ts).
 *
 * To add a specialty: put 7 photos in public/templates/specialty/<key>/
 * (hero-1…4 1920×1200, band-1 1920×1100, band-2 1600×1100, feature
 * 1200×900), add a set below and a PHOTO_GROUP_LABEL, map its specialty
 * slugs in SLUG_GROUP (and words in KEYWORD_GROUP), and credit the photos
 * in public/templates/specialty/CREDITS.md.
 * Pexels photos (free licence). No photo shows the doctor.
 */

export interface StockPhoto {
  src: string;
  alt: string;
  /** Short label shown with the slide in some designs. */
  caption?: string;
}

export type PhotoGroup =
  | "women"
  | "ortho"
  | "kids"
  | "heart"
  | "skin"
  | "dental"
  | "eye"
  | "ent"
  | "ayurveda"
  | "homeo"
  | "mind"
  | "neuro"
  | "uro"
  | "gastro"
  | "oncology"
  | "surgery"
  | "pulmo"
  | "endo"
  | "general";

/** What each photo set shows, in words (forms: "Photos for: Women's health"). */
export const PHOTO_GROUP_LABEL: Record<PhotoGroup, string> = {
  women: "Women's health",
  ortho: "Bones and joints",
  kids: "Children's health",
  heart: "Heart care",
  skin: "Skin care",
  dental: "Dental care",
  eye: "Eye care",
  ent: "Ear, nose and throat",
  ayurveda: "Ayurveda and natural care",
  homeo: "Homoeopathy",
  mind: "Mental health",
  neuro: "Brain and nerves",
  uro: "Kidney and urology",
  gastro: "Stomach and digestion",
  oncology: "Cancer care",
  surgery: "Surgery",
  pulmo: "Lungs and breathing",
  endo: "Diabetes, thyroid and hormones",
  general: "General clinic",
};

export interface SpecialtyPhotos {
  key: PhotoGroup;
  hero: StockPhoto[];
  /** Wide photo for a full-width band. */
  band: StockPhoto;
  /** Second band / side photo. */
  side: StockPhoto;
  /** Consultation photo beside services. */
  feature: StockPhoto;
}

type Four = [string, string, string, string];

/** A standard set from public/templates/specialty/<key>/. */
function set(key: PhotoGroup, captions: Four, heroAlts: Four, band: string, side: string, feature: string): SpecialtyPhotos {
  const dir = `/templates/specialty/${key}`;
  return {
    key,
    hero: captions.map((caption, i) => ({ src: `${dir}/hero-${i + 1}.jpg`, alt: heroAlts[i]!, caption })),
    band: { src: `${dir}/band-1.jpg`, alt: band },
    side: { src: `${dir}/band-2.jpg`, alt: side },
    feature: { src: `${dir}/feature.jpg`, alt: feature },
  };
}

const G = "/templates/clinic-modern";

export const PHOTO_SETS: Record<PhotoGroup, SpecialtyPhotos> = {
  women: set(
    "women",
    ["Pregnancy care", "Mother and baby", "Through every stage", "Scans and check-ups"],
    ["A doctor talking with an expectant mother in a clinic", "A mother holding her newborn baby by a window", "An expectant mother in a garden", "An ultrasound check-up in a clinic"],
    "A doctor going over notes with a patient",
    "An expectant mother resting her hands on her bump",
    "A doctor in consultation with patients",
  ),
  ortho: set(
    "ortho",
    ["Rehabilitation", "Joint care", "Mobility", "Sports injuries"],
    ["A doctor guiding a patient through a strengthening exercise", "A doctor examining a knee X-ray", "A therapist helping a patient stretch", "A physiotherapist checking a patient's leg and knee"],
    "Physiotherapists working with a patient",
    "A patient doing a guided arm exercise",
    "Doctors reviewing an X-ray on a laptop",
  ),
  kids: set(
    "kids",
    ["Child health", "Check-ups", "Mother and baby", "Newborn care"],
    ["A child's check-up in a bright children's clinic", "A doctor checking a young girl", "A mother holding her baby", "A newborn during a health check"],
    "A smiling girl holding a yellow balloon",
    "A mother and her child outdoors",
    "A doctor listening to a girl's chest",
  ),
  heart: set(
    "heart",
    ["Stress tests", "Echocardiography", "Blood pressure", "ECG"],
    ["A treadmill stress test with a care team", "An echocardiogram on a screen", "A blood pressure check", "A patient having an ECG"],
    "An ECG trace on graph paper",
    "An older man on a morning walk",
    "A model of the human heart",
  ),
  skin: set(
    "skin",
    ["Skin consultations", "Treatment plans", "Skin and hair care", "Skin checks"],
    ["A dermatologist examining a patient's face", "A dermatologist talking a patient through a plan on a tablet", "A patient consulting a skin specialist", "A doctor checking a skin image on a tablet"],
    "A bright, clean skin clinic room",
    "A skin check with a magnifying glass",
    "A digital skin examination",
  ),
  dental: set(
    "dental",
    ["Dental care", "Check-ups", "Gentle treatment", "Modern equipment"],
    ["A dental team examining a patient", "A dentist explaining a plan to a patient", "A dentist examining an older patient", "A dentist at work in a modern clinic"],
    "A dentist talking with a patient in the clinic",
    "A dentist and assistant with a patient",
    "Dentists reviewing a dental X-ray with a patient",
  ),
  eye: set(
    "eye",
    ["Eye care", "Vision tests", "Glasses and lenses", "Eye examinations"],
    ["An optometrist helping a girl with an eye test", "An eye doctor with a phoropter", "A vision test with a phoropter", "A doctor using a slit lamp"],
    "Spectacle frames on a wall",
    "A box of trial lenses",
    "An eye doctor examining a young girl",
  ),
  ent: set(
    "ent",
    ["Ear care", "Throat checks", "Hearing", "Nose and sinus"],
    ["A doctor examining a patient's ear", "A doctor checking a patient's throat", "An ear examination with an otoscope", "An ENT consultation"],
    "A doctor checking a child's ear",
    "A child's throat check",
    "A throat examination",
  ),
  ayurveda: set(
    "ayurveda",
    ["Traditional therapies", "Herbal care", "Natural remedies", "Wellness"],
    ["An Ayurvedic Kati Basti therapy", "A herbal compress massage", "Grinding herbs in a stone mortar", "Herbs, honey and oils"],
    "Fresh turmeric roots",
    "Herbal remedy ingredients",
    "Herbal remedies and balms on a table",
  ),
  homeo: set(
    "homeo",
    ["Remedies", "Prescriptions", "Arnica", "Consultations"],
    [
      "A wooden mortar, a dropper bottle and small corked vials with yellow flowers",
      "Hands holding droppers over three amber remedy bottles",
      "A yellow arnica flower in bloom",
      "A doctor writing a prescription at her desk",
    ],
    "White globules, close up",
    "Orange calendula flowers in a garden",
    "A hand holding small corked vials of dried flowers",
  ),
  mind: set(
    "mind",
    ["Listening", "Talking it through", "Calm", "Support"],
    ["A counsellor listening during a session", "A woman talking with a therapist", "A woman meditating in a calm room", "A therapist and client talking in an office"],
    "A calm moment of meditation",
    "A client talking with a psychologist",
    "A therapist taking notes with a client",
  ),
  neuro: set(
    "neuro",
    ["Brain scans", "Nerve tests", "Clear explanations", "Headache care"],
    ["A doctor pointing at brain MRI scans", "An EEG check of brain activity", "A doctor going over brain scans with a patient", "A woman with a headache, fingers at her temples"],
    "A doctor studying a brain MRI",
    "A woman with her hands over her ears in the sun",
    "A doctor talking with an older patient at the computer",
  ),
  uro: set(
    "uro",
    ["Consultations", "Unhurried care", "Kidney health", "Staying well"],
    ["A doctor talking with an older man in the clinic", "A doctor consulting an older patient at her desk", "Models of the kidneys and other organs", "A man drinking water after a walk"],
    "A doctor taking notes during a consultation",
    "A glass of water held in a hand",
    "A senior doctor in consultation",
  ),
  gastro: set(
    "gastro",
    ["Digestive health", "Check-ups", "Eating well", "Clear advice"],
    ["A person with both hands on an upset stomach", "A doctor checking a patient in a clinic room", "A fibre-rich breakfast bowl with fruit and nuts", "A doctor smiling while talking with a patient"],
    "A healthy breakfast bowl with fruit and seeds",
    "An anatomy model with the stomach labelled",
    "A doctor writing notes for a patient",
  ),
  oncology: set(
    "oncology",
    ["Care and support", "Regular check-ups", "Through every stage", "Clear answers"],
    ["A doctor with a patient and her friend at the table", "A doctor checking a patient's blood pressure", "A patient in a headscarf with her doctor", "A doctor going over results with a patient"],
    "Pink ribbons for cancer awareness",
    "A doctor holding a pink ribbon",
    "A doctor talking with a patient in a hospital room",
  ),
  surgery: set(
    "surgery",
    ["The operating theatre", "The surgical team", "Before your surgery", "Surgical care"],
    ["A surgical team in the operating theatre", "Surgeons at work during an operation", "A doctor reassuring a patient before a procedure", "A surgeon operating under bright theatre lights"],
    "A surgical team at work in the theatre",
    "A surgical team preparing in the theatre",
    "A doctor talking with a patient recovering in bed",
  ),
  pulmo: set(
    "pulmo",
    ["Chest X-rays", "Lung checks", "Clear answers", "Breathing easy"],
    ["A doctor looking at a chest X-ray", "A doctor listening to a man's chest", "A doctor holding up a chest X-ray", "A woman breathing mountain air"],
    "A woman breathing deeply, hands on her chest",
    "A mother helping her child with a nebuliser at home",
    "A doctor checking on a patient in a hospital room",
  ),
  endo: set(
    "endo",
    ["Diabetes care", "Sugar checks", "Eating well", "Everyday care"],
    ["A doctor explaining a glucose meter to a mother and daughter", "Hands holding a blood glucose meter", "A balanced meal with vegetables and grains", "A woman holding an insulin pen"],
    "Plates of fresh fruit and vegetables",
    "Preparing an insulin dose beside a glucose meter",
    "A doctor checking a child's blood sugar at home",
  ),
  general: {
    key: "general",
    hero: [
      { src: `${G}/hero-1.jpg`, alt: "A doctor examining a patient in a clinic", caption: "Everyday care" },
      { src: `${G}/hero-2.jpg`, alt: "A clean, bright examination room", caption: "The clinic" },
      { src: `${G}/hero-3.jpg`, alt: "A family sharing a meal at home", caption: "For the whole family" },
      { src: `${G}/hero-4.jpg`, alt: "A doctor writing notes with a stethoscope on the desk", caption: "Unhurried consultations" },
    ],
    band: { src: `${G}/band-clinic.jpg`, alt: "An examination room" },
    side: { src: `${G}/band-appointment.jpg`, alt: "A clinic examination room" },
    feature: { src: `${G}/svc-consult.jpg`, alt: "A doctor in consultation with a patient" },
  },
};

/** Specialty slug → photo set. Specialties not listed use the general photos. */
const SLUG_GROUP: Record<string, PhotoGroup> = {
  gynaecologist: "women",
  obstetrician: "women",
  "infertility-specialist": "women",
  "orthopaedic-surgeon": "ortho",
  "spine-surgeon": "ortho",
  "sports-medicine-specialist": "ortho",
  rheumatologist: "ortho",
  "pain-management-specialist": "ortho",
  physiotherapist: "ortho",
  paediatrician: "kids",
  neonatologist: "kids",
  "paediatric-surgeon": "kids",
  cardiologist: "heart",
  "interventional-cardiologist": "heart",
  "cardiothoracic-surgeon": "heart",
  "vascular-surgeon": "heart",
  dermatologist: "skin",
  cosmetologist: "skin",
  "plastic-surgeon": "skin",
  dentist: "dental",
  orthodontist: "dental",
  endodontist: "dental",
  periodontist: "dental",
  prosthodontist: "dental",
  "paediatric-dentist": "dental",
  "oral-and-maxillofacial-surgeon": "dental",
  ophthalmologist: "eye",
  optometrist: "eye",
  "ent-specialist": "ent",
  "ayurvedic-doctor": "ayurveda",
  "homoeopathic-doctor": "homeo",
  "unani-doctor": "ayurveda",
  "siddha-doctor": "ayurveda",
  psychiatrist: "mind",
  psychologist: "mind",
  neurologist: "neuro",
  neurosurgeon: "neuro",
  urologist: "uro",
  nephrologist: "uro",
  gastroenterologist: "gastro",
  hepatologist: "gastro",
  "medical-oncologist": "oncology",
  "surgical-oncologist": "oncology",
  "radiation-oncologist": "oncology",
  "general-surgeon": "surgery",
  "laparoscopic-surgeon": "surgery",
  "bariatric-surgeon": "surgery",
  pulmonologist: "pulmo",
  endocrinologist: "endo",
  diabetologist: "endo",
};

/**
 * Typed specialties ("Consultant Gynecologist", "Pediatric neurologist",
 * "Laparoscopic & GI surgeon") that aren't in the list: matched by word
 * parts, in this order (the first match wins, so "neurosurgeon" is neuro,
 * "orthodontist" dental and "surgical oncologist" cancer care).
 */
const KEYWORD_GROUP: readonly [RegExp, PhotoGroup][] = [
  [/dent|orthodon|periodon|prosthodon|maxillofacial/, "dental"],
  [/onco|cancer/, "oncology"],
  [/neuro|brain|epilep|stroke/, "neuro"],
  [/ophthalm|optom|eye|retina|cornea|glaucoma|cataract/, "eye"],
  [/(^|-)ent(-|$)|otolaryng|otorhino|audiolog/, "ent"],
  [/gyn|obstet|infertil|fertility|ivf|maternity|women/, "women"],
  [/paediatr|pediatr|neonat|child/, "kids"],
  [/cardi|heart|vascular/, "heart"],
  [/derma|cosmet|skin|trichol|aesthetic|plastic/, "skin"],
  [/ortho|spine|joint|sports-med|rheumat|physio|pain/, "ortho"],
  [/urolog|nephro|kidney|androlog/, "uro"],
  [/gastro|hepat|liver|colorectal|proctolog|digestive/, "gastro"],
  [/pulmo|lung|respirat|asthma|tubercul|sleep-med/, "pulmo"],
  [/endocrin|diabet|thyroid|hormone|metabol|obesity/, "endo"],
  [/psychiat|psycholog|counsel|mental/, "mind"],
  [/homoeo|homeo/, "homeo"],
  [/ayurved|unani|siddha|naturo/, "ayurveda"],
  [/surg|laparoscop/, "surgery"],
];

/** One specialty slug's photo set: the list first, then word parts. */
export function photoGroupForSlug(slug: string): PhotoGroup | undefined {
  if (SLUG_GROUP[slug]) return SLUG_GROUP[slug];
  return KEYWORD_GROUP.find(([re]) => re.test(slug))?.[1];
}

/**
 * Hospital types with their own photos (hospital category slug → set): a
 * maternity hospital's slideshow shows mothers and babies, not a general ward.
 */
const HOSPITAL_GROUP: Record<string, PhotoGroup> = {
  "maternity-hospital": "women",
  "childrens-hospital": "kids",
  "orthopaedic-hospital": "ortho",
  "surgical-hospital": "surgery",
  "eye-hospital": "eye",
  "ent-hospital": "ent",
};

/** A hospital's photo set from its category slug, or undefined for the design's own hospital photos. */
export const hospitalPhotoGroup = (categorySlug: string | undefined): PhotoGroup | undefined => (categorySlug ? HOSPITAL_GROUP[categorySlug] : undefined);

/** Systems of medicine with their own photos (when no specialty matched). */
const SYSTEM_GROUP: Record<string, PhotoGroup> = { ayurveda: "ayurveda", homoeopathy: "homeo", homeopathy: "homeo", unani: "ayurveda", siddha: "ayurveda" };

type DoctorBits = Pick<PublicDoctor, "primarySpecialty" | "secondarySpecialties"> & Partial<Pick<PublicDoctor, "systemOfMedicine">>;

/** Which photo set fits this doctor, or undefined for the general photos. */
export function photoGroupFor(d: DoctorBits): PhotoGroup | undefined {
  const slugs = [d.primarySpecialty?.slug, ...d.secondarySpecialties.map((s) => s.slug)].filter(Boolean) as string[];
  // The primary specialty first, then the others, then the system of medicine.
  for (const s of slugs) {
    const g = photoGroupForSlug(s);
    if (g) return g;
  }
  return d.systemOfMedicine ? SYSTEM_GROUP[d.systemOfMedicine] : undefined;
}

/**
 * The photos for this doctor: the specialty set, else `fallback` (a design's
 * own general photos), else general clinic photos.
 */
export function specialtyPhotos(d: DoctorBits, fallback?: SpecialtyPhotos): SpecialtyPhotos {
  const group = photoGroupFor(d);
  return group ? PHOTO_SETS[group] : (fallback ?? PHOTO_SETS.general);
}
