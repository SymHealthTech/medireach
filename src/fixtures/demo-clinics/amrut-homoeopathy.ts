import { demoPhotos } from "@/lib/demo-photos";
import type { DemoClinic } from "./types";

const P = demoPhotos("amrut-homoeopathy");

/**
 * FICTIONAL demo homoeopathy clinic for the Arnica design (homoeopathy
 * clinics, Design 1). Every name, number, registration and address is made
 * up; phone numbers are +91 20000 0xxxx, which no real number can be.
 * Photos: Pexels and Unsplash (demo-photos/amrut-homoeopathy/CREDITS.md).
 *
 * One homoeopath, as in most homoeopathy clinics, to show the design's
 * single-doctor layout. The guides are written the way a homoeopath would
 * write them in the dashboard, for patients. NMC / NCH: no promises of
 * results, no "cure", no "no side effects", no superlatives; conditions are
 * listed as what patients come for, and other treatment is never to be
 * stopped.
 */
export const AMRUT_HOMOEOPATHY: DemoClinic = {
  key: "amrut-homoeopathy",
  subdomain: "amruthomoeopathy",
  siteTemplateId: "t11",
  themeKey: "homeopathy",
  name: "Amrut Homoeopathy Clinic",
  category: { slug: "homeopathy", name: "Homeopathy Clinic", plural: "Homeopathy Clinics" },
  tagline: "Unhurried homoeopathic care for the whole family",
  shortDescription:
    "A homoeopathy clinic in Viman Nagar, Pune: long first consultations, medicines dispensed at the clinic, and care for allergies, skin, digestion, women's health and children, alongside your other doctors.",
  about: [
    "Amrut opened in Viman Nagar in 2018. Patients come for problems that keep returning, such as allergies, skin complaints, acidity, migraines and period problems, and many families bring their children too.",
    "Dr. Anjali Verma is a homoeopathic physician with an MD in Materia Medica. Every new patient has a long first consultation, so that the medicine can be chosen for the person as well as the complaint.",
    "Medicines are prepared and dispensed at the clinic, labelled with how to take them. Follow-ups can be at the clinic or by phone or video, and the clinic works alongside your family doctor and specialists, never in place of them.",
  ],
  yearStarted: 2018,
  languages: ["Marathi", "Hindi", "English"],
  logo: { url: `${P}/logo.jpg`, alt: "Amrut Homoeopathy Clinic logo" },
  cover: { url: `${P}/cover.jpg`, alt: "Medicine bottles in the clinic's dispensary" },
  address: {
    line1: "Office 4, First floor, Silver Oak Plaza",
    line2: "Datta Mandir Road",
    area: { slug: "viman-nagar", name: "Viman Nagar" },
    city: { slug: "pune", name: "Pune", state: "Maharashtra" },
    pincode: "411014",
    landmark: "Near Datta Mandir Chowk",
    parkingNote: "Two-wheeler parking in front; car parking in the lane behind the building. Lift available.",
  },
  geo: { lat: 18.5679, lng: 73.9143 },
  phones: ["2000001301", "2000001302"],
  whatsapp: "2000001301",
  email: "care@amruthomoeopathy.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Amrut+Homoeopathy+Clinic+Viman+Nagar",
    instagram: "https://www.instagram.com/",
    youtube: "https://www.youtube.com/",
  },
  is24x7: false,
  timings: [
    ...[1, 2, 3, 4, 5].map((day) => ({
      day,
      slots: [
        { open: "10:30", close: "13:30" },
        { open: "17:00", close: "20:30" },
      ],
    })),
    { day: 6, slots: [{ open: "10:00", close: "14:00" }] },
  ],
  appointmentNote: "First consultations are by appointment and take 45 to 90 minutes. Follow-ups take about 15 minutes and can be by phone or video.",
  services: [
    { group: "Consultations", name: "First consultation", description: "A detailed case-taking of 45 to 90 minutes, with your history, an examination and the plan explained." },
    { group: "Consultations", name: "Follow-up consultation", description: "Usually every two to six weeks at first, to see how you are and adjust the medicine." },
    { group: "Consultations", name: "Phone and video follow-ups", description: "For patients already seen at the clinic, with medicines sent by courier." },
    { group: "Skin and hair", name: "Eczema and dermatitis", description: "Itchy, dry or weeping skin, including in children." },
    { group: "Skin and hair", name: "Acne", description: "Pimples and acne in teenagers and adults." },
    { group: "Skin and hair", name: "Psoriasis", description: "Alongside your dermatologist's care." },
    { group: "Skin and hair", name: "Hair fall and dandruff", description: "With a look at diet, stress and thyroid reports." },
    { group: "Skin and hair", name: "Warts", description: "Common warts on the hands, feet and face." },
    { group: "Allergies and breathing", name: "Allergic rhinitis", description: "Sneezing, a runny or blocked nose and itchy eyes." },
    { group: "Allergies and breathing", name: "Recurrent colds and coughs", description: "Colds and coughs that keep coming back." },
    { group: "Allergies and breathing", name: "Sinusitis", description: "Blocked sinuses, facial pain and headaches." },
    { group: "Allergies and breathing", name: "Asthma", description: "Alongside your inhalers and your chest physician's care." },
    { group: "Women's health", name: "Period problems", description: "Painful, irregular or heavy periods." },
    { group: "Women's health", name: "PCOS", description: "Alongside your gynaecologist's care and reports." },
    { group: "Women's health", name: "Menopause", description: "Hot flushes, sleep and mood changes." },
    { group: "Children", name: "Frequent colds and tonsillitis", description: "Children who fall ill every few weeks." },
    { group: "Children", name: "Poor appetite", description: "Fussy eating, with a check of growth and weight." },
    { group: "Children", name: "Bedwetting", description: "In children over five, after other causes are checked." },
    { group: "Digestion and other complaints", name: "Acidity and indigestion", description: "Heartburn, bloating and burping." },
    { group: "Digestion and other complaints", name: "Irritable bowel", description: "Loose motions, constipation or both, with stomach cramps." },
    { group: "Digestion and other complaints", name: "Migraine and headaches", description: "With a headache diary to follow the pattern." },
    { group: "Digestion and other complaints", name: "Joint pain", description: "Knee, back and neck pain, alongside physiotherapy." },
    { group: "Digestion and other complaints", name: "Stress and sleep problems", description: "Trouble falling or staying asleep, and feeling on edge." },
  ],
  facilities: [
    { name: "In-house dispensary", description: "Medicines are prepared and dispensed at the clinic, labelled with how to take them." },
    { name: "Quiet consultation room", description: "A private room for the long first consultation." },
    { name: "Waiting area", description: "Seating for families, with water and reading for children." },
    { name: "Lift access", description: "First-floor clinic with a lift from the ground floor." },
  ],
  equipment: [{ name: "Digital BP monitor" }, { name: "Pulse oximeter" }, { name: "Glucometer" }, { name: "Otoscope" }, { name: "Weighing scale and height chart" }],
  doctors: [
    {
      name: "Dr. Anjali Verma",
      specialty: "Homoeopathic physician",
      qualifications: "BHMS, MD (Hom.) Materia Medica",
      role: "Founder",
      photo: { url: `${P}/doctor-1.jpg`, alt: "Dr. Anjali Verma, homoeopathic physician" },
    },
  ],
  awards: [
    { title: "Registered homoeopathic practitioner", awardingBody: "Maharashtra Council of Homoeopathy", year: 2016 },
    { title: "Registered clinic", awardingBody: "Pune Municipal Corporation", year: 2018 },
  ],
  registration: { authority: "Pune Municipal Corporation", number: "DEMO-PMC-2018-0731" },
  insurance: { cashless: false, providers: [] },
  procedures: [
    {
      name: "Your first homoeopathic consultation",
      photo: { url: `${P}/first-consultation.jpg`, alt: "A doctor writing notes during a consultation" },
      description: [
        "The first consultation is longer than most doctor's visits, usually 45 minutes to an hour and a half. Homoeopathic medicine is chosen for the person as well as the complaint, so the doctor needs to know you well.",
        "You will be asked to describe the problem in your own words: when it began, what it feels like, and what makes it better or worse. Then come questions that may seem unrelated: how you sleep, what you like to eat, how you react to heat and cold, and how you have been feeling in yourself. There are no wrong answers, and small details often matter.",
        "Please bring your reports, prescriptions and a list of every medicine and supplement you take. A few notes written beforehand help, especially about how the problem has changed over time.",
        "At the end, the doctor explains the medicine, how to take it, what to watch for and when to come back. What you share stays confidential to the clinic.",
      ].join("\n\n"),
    },
    {
      name: "How to take your homoeopathic medicines",
      photo: { url: `${P}/taking-medicines.jpg`, alt: "Amber medicine bottles among dried herbs" },
      description: [
        "Homoeopathic medicines usually come as small sugar globules, tablets or liquid drops. The label on each bottle from the clinic says how many to take and how often; please follow it rather than general advice.",
        "Globules are taken on a clean tongue and left to dissolve. Tip them into the cap and then into your mouth, so they are not handled. Most homoeopaths advise a gap of about 15 minutes before and after food, drinks, toothpaste and tobacco.",
        "Keep the bottles tightly closed, away from sunlight and heat, and away from strong smells such as camphor, perfume and menthol balms. Keep them out of the reach of children.",
        "If you feel worse, have new symptoms or are unsure about a dose, call the clinic before taking more. And please do not stop medicines another doctor has prescribed: tell both doctors everything you take.",
      ].join("\n\n"),
    },
    {
      name: "Homoeopathy alongside your other treatment",
      photo: { url: `${P}/alongside.jpg`, alt: "A doctor talking with a patient at her desk" },
      description: [
        "Many people who come to the clinic also see other doctors, for blood pressure, diabetes, thyroid, asthma or a skin condition. Homoeopathic medicines can be taken alongside these treatments, and the clinic asks about them at every visit.",
        "Please do not stop or change medicines that another doctor has prescribed, such as inhalers, insulin, thyroid tablets or blood pressure medicines, without speaking to that doctor. Any change should be planned together and checked with your reports.",
        "Some problems need tests, a specialist or emergency care. If the doctor feels a problem needs an investigation or a specialist's opinion, you will be told so and referred.",
        "Bring your latest reports to follow-ups. Seeing how your blood sugar, thyroid levels or breathing tests change over time helps both doctors look after you.",
      ].join("\n\n"),
    },
    {
      name: "Homoeopathy for children: what parents ask",
      photo: { url: `${P}/children.jpg`, alt: "A doctor listening to a child's chest with a stethoscope" },
      description: [
        "Parents often bring children for colds and coughs that keep coming back, poor appetite, skin rashes or trouble sleeping. A child's consultation includes questions about birth, growth, milestones, school, food likes and dislikes, and temperament, so both parents are welcome to come.",
        "Medicines for children are usually given as small globules, which most children take easily. The dose works the same way as for adults: a few globules, as written on the label, not a larger amount.",
        "Homoeopathy does not replace vaccination. Please keep to your child's vaccination schedule, and bring the vaccination card to the first visit.",
        "Go to a paediatrician or hospital straight away if a baby under three months has a fever, or if any child has difficulty breathing, is unusually drowsy, will not drink or has a fit. If you are unsure, call the clinic and you will be told what needs urgent care.",
      ].join("\n\n"),
    },
    {
      name: "Allergies and the change of seasons",
      photo: { url: `${P}/allergies.jpg`, alt: "A calendula flower in a garden" },
      description: [
        "Sneezing, a runny or blocked nose, itchy eyes and a dry cough often return with the change of season, in dusty months or around certain flowers and trees. Many patients come to the clinic for these allergies.",
        "At the consultation, the doctor asks when the symptoms come, what sets them off and what else is going on: skin rashes, asthma in the family, or headaches with a blocked nose. The medicine is chosen from this whole picture, and follow-ups are planned around the seasons that are hardest for you.",
        "Simple measures help alongside: wash bedding in hot water every week, keep windows closed on windy days, rinse your nose with saline after being outdoors, and keep pets out of the bedroom if they make things worse.",
        "Please see a doctor quickly for wheezing, breathlessness or a tight chest. If you have an inhaler, keep using it as prescribed.",
      ].join("\n\n"),
    },
  ],
  gallery: [
    { url: `${P}/dispensary.jpg`, alt: "Old glass apothecary jars on a wooden shelf", caption: "The dispensary shelf" },
    { url: `${P}/calendula.jpg`, alt: "Calendula flowers among green leaves", caption: "Calendula by the entrance" },
  ],
  inquiries: [
    {
      name: "Pallavi Joshi",
      phone: "2000001331",
      daysAgo: 0,
      preferredInDays: 2,
      preferredTime: "morning",
      doctor: "Dr. Anjali Verma",
      message: "First consultation for my daughter, 6, who gets a cold every month.",
      status: "new",
    },
    { name: "Rohit Mane", phone: "2000001332", daysAgo: 1, preferredTime: "evening", message: "Sneezing every morning since October. Can I come after office hours?", status: "new" },
    {
      name: "Sunita Bhosale",
      phone: "2000001333",
      email: "sunita.b@example.com",
      daysAgo: 3,
      preferredInDays: 4,
      doctor: "Dr. Anjali Verma",
      message: "Would like a consultation for eczema on my hands. I also use a cream from my dermatologist.",
      status: "contacted",
    },
    { name: "Vikram Kale", phone: "2000001334", daysAgo: 8, doctor: "Dr. Anjali Verma", message: "Follow-up by video, please; my medicines are almost over.", status: "booked" },
  ],
};
