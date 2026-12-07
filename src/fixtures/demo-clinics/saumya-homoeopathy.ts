import { demoPhotos } from "@/lib/demo-photos";
import type { DemoClinic } from "./types";

const P = demoPhotos("saumya-homoeopathy");

/**
 * FICTIONAL demo homoeopathy clinic for the Pulsatilla design (homoeopathy
 * clinics, Design 2). Every name, number, registration and address is made
 * up; phone numbers are +91 20000 0xxxx, which no real number can be.
 * Photos: Pexels (demo-photos/saumya-homoeopathy/CREDITS.md).
 *
 * Two homoeopaths, to show the design's doctor cards (Amrut, Design 1's
 * demo, has one). The guides are written the way a homoeopath would write
 * them in the dashboard, for patients, on other topics than Amrut's.
 * NMC / NCH: no promises of results, no "cure", no "no side effects", no
 * superlatives; conditions are listed as what patients come for, and other
 * treatment is never to be stopped.
 */
export const SAUMYA_HOMOEOPATHY: DemoClinic = {
  key: "saumya-homoeopathy",
  subdomain: "saumyahomoeopathy",
  siteTemplateId: "t12",
  themeKey: "homeopathy",
  name: "Saumya Homoeopathy Clinic",
  category: { slug: "homeopathy", name: "Homeopathy Clinic", plural: "Homeopathy Clinics" },
  tagline: "Homoeopathic care that listens, for every age",
  shortDescription:
    "A homoeopathy clinic in Deccan Gymkhana, Pune, with two homoeopathic physicians: unhurried first consultations, a children's corner, and care for allergies, skin, headaches, sleep and women's health, alongside your other doctors.",
  about: [
    "Saumya opened in Deccan Gymkhana in 2014. Families come for problems that keep returning: colds and allergies in children, eczema and hives, migraines, acidity, period problems and trouble sleeping.",
    "Dr. Meera Kulkarni and Dr. Sameer Deshpande are homoeopathic physicians, with MDs in Paediatrics and in Practice of Medicine. Every new patient has an unhurried first consultation and sees the same doctor at each follow-up.",
    "Medicines are dispensed at the clinic with written instructions. The clinic works alongside your family doctor and specialists, never in place of them, and refers you when a test or another opinion is needed.",
  ],
  yearStarted: 2014,
  languages: ["Marathi", "Hindi", "English", "Kannada"],
  logo: { url: `${P}/logo.jpg`, alt: "Saumya Homoeopathy Clinic logo" },
  cover: { url: `${P}/cover.jpg`, alt: "Tablets tipped from a small glass bottle into a hand" },
  address: {
    line1: "2nd floor, Gulmohar Chambers",
    line2: "Bhandarkar Road",
    area: { slug: "deccan-gymkhana", name: "Deccan Gymkhana" },
    city: { slug: "pune", name: "Pune", state: "Maharashtra" },
    pincode: "411004",
    landmark: "Opposite Kamala Nehru Park",
    parkingNote: "Two-wheeler parking in the building; pay-and-park on the lane behind. Lift to the second floor.",
  },
  geo: { lat: 18.5167, lng: 73.8411 },
  phones: ["2000001401", "2000001402"],
  whatsapp: "2000001401",
  email: "care@saumyahomoeopathy.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Saumya+Homoeopathy+Clinic+Deccan+Gymkhana",
    instagram: "https://www.instagram.com/",
    facebook: "https://www.facebook.com/",
  },
  is24x7: false,
  timings: [
    ...[1, 2, 3, 4, 5].map((day) => ({
      day,
      slots: [
        { open: "10:00", close: "13:30" },
        { open: "17:30", close: "21:00" },
      ],
    })),
    { day: 6, slots: [{ open: "10:00", close: "15:00" }] },
  ],
  appointmentNote:
    "First consultations are by appointment and take about an hour. Follow-ups take 15 to 20 minutes; online follow-ups are available for patients already seen at the clinic.",
  services: [
    { group: "Consultations", name: "First consultation", description: "About an hour: your history, an examination, and the plan explained." },
    { group: "Consultations", name: "Follow-up consultation", description: "Every two to six weeks at first, to see how you are and adjust the medicine." },
    { group: "Consultations", name: "Online follow-ups", description: "For patients already seen at the clinic, by video call." },
    { group: "Children", name: "Recurrent colds and coughs", description: "Children who fall ill every few weeks." },
    { group: "Children", name: "Tonsils and adenoids", description: "Alongside your ENT specialist's care." },
    { group: "Children", name: "Eczema in children", description: "Dry, itchy patches, with skin care advice for parents." },
    { group: "Children", name: "Poor appetite and growth", description: "With a check of growth and weight at each visit." },
    { group: "Skin", name: "Eczema and dermatitis", description: "Long-standing itchy, dry or weeping skin." },
    { group: "Skin", name: "Urticaria (hives)", description: "Itchy welts that come and go." },
    { group: "Skin", name: "Psoriasis", description: "Alongside your dermatologist's care." },
    { group: "Skin", name: "Acne", description: "In teenagers and adults." },
    { group: "Allergies and breathing", name: "Allergic rhinitis", description: "Sneezing, a runny or blocked nose and itchy eyes." },
    { group: "Allergies and breathing", name: "Sinusitis", description: "Blocked sinuses and facial pain that keep returning." },
    { group: "Allergies and breathing", name: "Asthma", description: "Alongside your inhalers and your chest physician's care." },
    { group: "Women's health", name: "Period problems", description: "Painful, irregular or heavy periods." },
    { group: "Women's health", name: "PCOS", description: "Alongside your gynaecologist's care and reports." },
    { group: "Women's health", name: "Menopause", description: "Hot flushes, sleep and mood changes." },
    { group: "Mind, sleep and headaches", name: "Migraine and headaches", description: "With a headache diary to follow the pattern." },
    { group: "Mind, sleep and headaches", name: "Stress and anxiety", description: "Alongside counselling when it helps." },
    { group: "Mind, sleep and headaches", name: "Sleep problems", description: "Trouble falling or staying asleep." },
    { group: "Digestion and joints", name: "Acidity and indigestion", description: "Heartburn, bloating and burping." },
    { group: "Digestion and joints", name: "Irritable bowel", description: "Loose motions, constipation or both, with cramps." },
    { group: "Digestion and joints", name: "Joint pain", description: "Knee, back and neck pain, alongside physiotherapy." },
  ],
  facilities: [
    { name: "Children's corner", description: "Books and quiet toys, so parents can talk to the doctor." },
    { name: "Two consultation rooms", description: "Private rooms for the long first consultation." },
    { name: "In-house dispensary", description: "Medicines dispensed with written instructions." },
    { name: "Lift access", description: "Second-floor clinic with a lift from the ground floor." },
  ],
  equipment: [{ name: "Digital BP monitor" }, { name: "Pulse oximeter" }, { name: "Peak flow meter" }, { name: "Digital thermometer" }, { name: "Weighing scale and height chart" }],
  doctors: [
    {
      name: "Dr. Meera Kulkarni",
      specialty: "Homoeopathic physician, children's consultations",
      qualifications: "BHMS, MD (Hom.) Paediatrics",
      role: "Founder",
      photo: { url: `${P}/doctor-1.jpg`, alt: "Dr. Meera Kulkarni, homoeopathic physician" },
    },
    {
      name: "Dr. Sameer Deshpande",
      specialty: "Homoeopathic physician",
      qualifications: "BHMS, MD (Hom.) Practice of Medicine",
      photo: { url: `${P}/doctor-2.jpg`, alt: "Dr. Sameer Deshpande, homoeopathic physician" },
    },
  ],
  awards: [
    { title: "Registered homoeopathic practitioner (Dr. Meera Kulkarni)", awardingBody: "Maharashtra Council of Homoeopathy", year: 2009 },
    { title: "Registered homoeopathic practitioner (Dr. Sameer Deshpande)", awardingBody: "Maharashtra Council of Homoeopathy", year: 2012 },
    { title: "Registered clinic", awardingBody: "Pune Municipal Corporation", year: 2014 },
  ],
  registration: { authority: "Pune Municipal Corporation", number: "DEMO-PMC-2014-0412" },
  insurance: { cashless: false, providers: [] },
  procedures: [
    {
      name: "What the numbers on your medicine mean",
      photo: { url: `${P}/potency.jpg`, alt: "A dropper bottle, dried petals and a stone mortar" },
      description: [
        "Homoeopathic medicine labels carry a name and a number, such as 30C, 200C or 1M. The number is the potency: it tells you how the medicine was prepared, not how large a dose you are taking.",
        "To prepare a medicine, a starting tincture is diluted step by step, and the bottle is shaken firmly at each step; this is called potentisation. On the centesimal scale, marked C, each step is one part in a hundred, so 30C means thirty such steps and 1M means a thousand. On the decimal scale, marked X or D, each step is one part in ten.",
        "LM potencies, also marked Q, use steps of one part in fifty thousand. They are usually taken as drops in water, and the doctor will show you how.",
        "Your doctor chooses the potency and how often to take it from your case and how you respond at follow-ups. Please don't change the potency or repeat doses on your own, and bring the bottles to your follow-up so the doctor can see exactly what you took.",
      ].join("\n\n"),
    },
    {
      name: "Coffee, mint and strong smells during treatment",
      photo: { url: `${P}/strong-smells.jpg`, alt: "A cup of tea with fresh mint leaves" },
      description: [
        "Patients often ask whether they must give up coffee, tea, onion or garlic while taking homoeopathic medicines. Advice differs between homoeopaths, so follow what your own doctor tells you.",
        "Many homoeopaths ask you to keep strong-smelling things away from the medicines: camphor, menthol balms, eucalyptus oil, strong perfumes and mint toothpaste. Some also suggest avoiding coffee or mint during a course. Others only ask for a gap of about 15 minutes between food or drink and each dose.",
        "At Saumya, the doctor tells you at your first visit what, if anything, to avoid with your medicine, and writes it on your prescription. If something is hard to give up, say so; there is usually a way to work around it.",
        "Never stop a medicine or an inhaler another doctor has prescribed because of these guidelines. Ask both doctors instead.",
      ].join("\n\n"),
    },
    {
      name: "Keeping notes between follow-ups",
      photo: { url: `${P}/notes.jpg`, alt: "A woman writing notes in a diary at home" },
      description: [
        "Homoeopathic treatment is adjusted at each follow-up, based on how you have been since the last visit. A few notes made at home make these visits much more useful.",
        "Write down, with the date, how the main complaint has been, any new symptoms, and changes in sleep, appetite, energy and mood. Note what seemed to set things off, such as weather, food, stress or periods. Parents can note colds, fevers and school days missed.",
        "Also note any other medicines taken, including painkillers, antibiotics and creams, and any tests done since your last visit.",
        "Keep it short: two or three lines a week is enough. Bring the notes, or a photo of them, to your follow-up.",
        "If a symptom suddenly gets worse, or something new worries you, don't wait for the follow-up: call the clinic, or see a doctor straight away if it is urgent.",
      ].join("\n\n"),
    },
    {
      name: "When a fever or cough needs a hospital",
      photo: { url: `${P}/fever.jpg`, alt: "A mother reading a thermometer beside her son in bed" },
      description: [
        "Most colds and fevers settle with rest, fluids and the medicines your doctor advises. Some signs, though, mean a person must be seen urgently in person, whatever other treatment they are taking.",
        "Go to a hospital straight away, or call 108, for: difficulty breathing or very fast breathing; blue or grey lips; chest pain; a fit; unusual drowsiness or confusion; a stiff neck, or a rash that doesn't fade when pressed with a glass; signs of dehydration, such as passing very little urine; or any fever in a baby under three months.",
        "See a doctor the same day for a fever lasting more than three days, a temperature of 104 °F (40 °C) or more, ear pain, coughing up blood, or if you simply feel something is wrong.",
        "After the rains, dengue and malaria are common in many parts of India. A fever with severe body ache, pain behind the eyes, a rash or any bleeding needs a blood test, so please don't wait.",
        "If you are unsure, call the clinic during clinic hours and you will be told honestly whether to come in or go to a hospital.",
      ].join("\n\n"),
    },
    {
      name: "Long-standing skin problems: what to expect",
      photo: { url: `${P}/skin.jpg`, alt: "Hands being rubbed with moisturising cream" },
      description: [
        "Eczema, psoriasis, hives and similar skin problems often come and go for years. Many patients come to the clinic for them, usually alongside a dermatologist's care.",
        "At the first consultation, the doctor looks at the skin and asks when it started, how it changes with the seasons, food, stress or periods, and about allergies, asthma and skin problems in the family.",
        "Long-standing skin problems change slowly, and flares can still come during treatment. Follow-ups are usually every four to six weeks. Photos of the skin taken at home, in the same light each time, help you and the doctor follow the changes.",
        "Keep using the creams and medicines your dermatologist has prescribed unless they advise otherwise. Simple care helps alongside: lukewarm baths, a fragrance-free moisturiser straight after bathing, cotton clothes and short nails.",
        "See a doctor quickly if the skin becomes hot, painful or swollen, oozes yellow fluid, or if you have a fever with a spreading rash.",
      ].join("\n\n"),
    },
  ],
  gallery: [
    { url: `${P}/consultation-room.jpg`, alt: "A doctor and a patient talking across a desk", caption: "A consultation room" },
    { url: `${P}/reception.jpg`, alt: "A warm reception area with wooden panels and plants", caption: "The waiting area" },
  ],
  inquiries: [
    {
      name: "Neha Gokhale",
      phone: "2000001431",
      daysAgo: 0,
      preferredInDays: 2,
      preferredTime: "evening",
      doctor: "Dr. Meera Kulkarni",
      message: "First consultation for my son, 4, who has a cough every few weeks since starting playschool.",
      status: "new",
    },
    { name: "Arjun Patwardhan", phone: "2000001432", daysAgo: 1, preferredTime: "morning", message: "Migraines twice a week. Is a Saturday morning slot available?", status: "new" },
    {
      name: "Shalini Rao",
      phone: "2000001433",
      email: "shalini.r@example.com",
      daysAgo: 4,
      preferredInDays: 3,
      doctor: "Dr. Sameer Deshpande",
      message: "Hives for three months. I also take a tablet from my dermatologist.",
      status: "contacted",
    },
    { name: "Manoj Joshi", phone: "2000001434", daysAgo: 9, doctor: "Dr. Sameer Deshpande", message: "Online follow-up for acidity, please; I am travelling this month.", status: "booked" },
  ],
};
