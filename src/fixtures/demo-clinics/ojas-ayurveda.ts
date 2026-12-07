import { demoPhotos } from "@/lib/demo-photos";
import type { DemoClinic } from "./types";

const P = demoPhotos("ojas-ayurveda");

/**
 * FICTIONAL demo Ayurveda clinic for the Kesar design (Ayurveda clinics,
 * Design 2). Every name, number, registration and address is made up; phone
 * numbers are +91 20000 0xxxx, which no real number can be. Photos: Pexels
 * (demo-photos/ojas-ayurveda/CREDITS.md).
 *
 * One physician, so the design's single-doctor layout shows; Panchakarma is
 * offered, so its section shows too. The notes are written the way an
 * Ayurvedic physician would write them in the dashboard, for patients.
 * NMC / NCISM: no promises of results, no "cure", no "no side effects" or
 * "100% natural / safe", no superlatives; conditions are listed as what
 * patients come for, and other treatment is never to be stopped.
 */
export const OJAS_AYURVEDA: DemoClinic = {
  key: "ojas-ayurveda",
  subdomain: "ojasayurveda",
  siteTemplateId: "t15",
  themeKey: "ayurveda",
  name: "Ojas Ayurveda Clinic",
  category: { slug: "ayurveda", name: "Ayurveda Clinic", plural: "Ayurveda Clinics" },
  tagline: "Ayurveda for modern lives: food, routine and medicines that fit your day",
  shortDescription:
    "An Ayurveda clinic on Prabhat Road, Erandwane: one physician who sees you at every visit, plans you can follow around work and family, and therapies given in the clinic, alongside your other doctors.",
  about: [
    "Ojas opened on Prabhat Road in 2015 for people who want Ayurvedic care that fits a working week. Patients come for acidity and digestion, stress and sleep, joint and back pain, skin problems, weight and lifestyle, and for advice on food and routine.",
    "Dr. Siddharth Bhave is an Ayurvedic physician with an MD in Kayachikitsa, Ayurveda's branch of internal medicine. He sees every patient himself, at the first visit and every follow-up, and plans and supervises the therapies given at the clinic.",
    "Plans come in writing and are made to be followed: meals you can cook at home, a routine that suits your working hours, and medicines from licensed Ayurvedic pharmacies. The clinic works alongside your family doctor and specialists, never in place of them.",
  ],
  yearStarted: 2015,
  languages: ["Marathi", "Hindi", "English"],
  logo: { url: `${P}/logo.jpg`, alt: "Ojas Ayurveda Clinic logo" },
  cover: { url: `${P}/cover.jpg`, alt: "Warm herbal compresses pressed on a patient's back during a therapy" },
  address: {
    line1: "Second floor, Shubham Arcade, Lane 7",
    line2: "Prabhat Road",
    area: { slug: "erandwane", name: "Erandwane" },
    city: { slug: "pune", name: "Pune", state: "Maharashtra" },
    pincode: "411004",
    landmark: "Near Kamla Nehru Park",
    parkingNote: "Parking in the building's basement; take the lift to the second floor.",
  },
  geo: { lat: 18.5143, lng: 73.8331 },
  phones: ["2000001701", "2000001702"],
  whatsapp: "2000001701",
  email: "hello@ojasayurveda.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Ojas+Ayurveda+Clinic+Erandwane",
    instagram: "https://www.instagram.com/",
  },
  is24x7: false,
  timings: [
    ...[1, 2, 3, 4, 5, 6].map((day) => ({
      day,
      slots: [
        { open: "10:00", close: "14:00" },
        { open: "17:30", close: "20:30" },
      ],
    })),
    { day: 0, slots: [{ open: "10:00", close: "13:00" }] },
  ],
  appointmentNote:
    "Please book first visits ahead: they take about 45 minutes. Evening and Sunday slots suit people who work; therapies are given in the morning, after a consultation.",
  services: [
    { group: "Consultations", name: "First visit", description: "Your history, digestion, sleep and routine, the traditional examination and a written plan." },
    { group: "Consultations", name: "Follow-up visit", description: "Every two to four weeks, to review medicines, food and routine." },
    { group: "Consultations", name: "Video follow-up", description: "For patients already seen at the clinic, between visits." },
    { group: "Consultations", name: "Food and routine plan", description: "Meals, sleep and exercise set around your working hours." },
    { group: "Panchakarma", name: "Panchakarma assessment", description: "Whether a course suits you, and which therapies, after an examination." },
    { group: "Panchakarma", name: "Virechana", description: "Therapeutic purgation, with preparation before and a graded diet after." },
    { group: "Panchakarma", name: "Matra basti", description: "A small enema of medicated oil, given as a course." },
    { group: "Panchakarma", name: "Nasya", description: "Medicated oil given through the nose, as a short course." },
    { group: "Therapies", name: "Abhyanga", description: "Full-body massage with warm medicated oil, followed by steam." },
    { group: "Therapies", name: "Shirodhara", description: "A steady stream of warm oil poured over the forehead." },
    { group: "Therapies", name: "Patra pinda sweda", description: "Warm compresses of herbal leaves over aching joints and muscles." },
    { group: "Therapies", name: "Greeva basti and Kati basti", description: "Warm oil held over the neck or lower back in a ring of dough." },
    { group: "What patients come for", name: "Acidity and digestion", description: "Acidity, bloating, constipation and an irregular appetite." },
    { group: "What patients come for", name: "Stress and sleep", description: "Trouble falling or staying asleep, tiredness and feeling on edge." },
    { group: "What patients come for", name: "Neck, back and joint pain", description: "Alongside your orthopaedic surgeon's or physiotherapist's care." },
    { group: "What patients come for", name: "Skin problems", description: "Acne, eczema and psoriasis, alongside your dermatologist's care." },
    { group: "What patients come for", name: "Weight and lifestyle", description: "With regular checks of weight, blood pressure and reports." },
    { group: "What patients come for", name: "Hair fall", description: "With blood tests where needed, and your diet and routine reviewed." },
  ],
  facilities: [
    { name: "Therapy rooms", description: "Two rooms, one for women and one for men, each with a shower." },
    { name: "Dispensary", description: "Medicines from licensed Ayurvedic pharmacies, labelled with how to take them." },
    { name: "Consultation room", description: "A quiet room for the first visit and follow-ups." },
    { name: "Lift and ramp", description: "Lift from the basement parking; step-free to the clinic." },
  ],
  equipment: [{ name: "Shirodhara stand" }, { name: "Panchakarma table (droni)" }, { name: "Steam box (Swedana)" }, { name: "Digital BP monitor" }, { name: "Weighing scale" }],
  doctors: [
    {
      name: "Dr. Siddharth Bhave",
      specialty: "Ayurvedic physician",
      qualifications: "BAMS, MD (Ayurveda) Kayachikitsa",
      role: "Founder",
      photo: { url: `${P}/doctor-1.jpg`, alt: "Dr. Siddharth Bhave, Ayurvedic physician" },
    },
  ],
  awards: [
    { title: "Registered Ayurvedic practitioner", awardingBody: "Maharashtra Council of Indian Medicine", year: 2011 },
    { title: "Registered clinic", awardingBody: "Pune Municipal Corporation", year: 2015 },
  ],
  registration: { authority: "Pune Municipal Corporation", number: "DEMO-PMC-2015-0727" },
  insurance: { cashless: false, providers: [] },
  procedures: [
    {
      name: "Your first visit: what to expect",
      photo: { url: `${P}/first-visit.jpg`, alt: "A wooden mortar and pestle with yellow flowers" },
      description: [
        "Plan for about 45 minutes. Ayurveda looks at the whole of your day, so the first visit takes longer than a usual consultation.",
        "We start with the problem that brings you, in your own words. Then come questions about your appetite, digestion, sleep, energy and bowel habits, what and when you eat, your working hours and travel, and your family's health.",
        "The examination includes the pulse, the tongue and the eyes, alongside blood pressure and weight. Please bring your reports and prescriptions, and every medicine and supplement you take, in its box.",
        "You leave with a written plan: what to eat and when, a routine that fits your day, and any medicines, with how long to take them. We will tell you when to come back, usually in two to four weeks.",
      ].join("\n\n"),
    },
    {
      name: "The six tastes, and a balanced Indian plate",
      photo: { url: `${P}/six-tastes.jpg`, alt: "Plates of fresh greens, flowers and spices on a striped cloth" },
      description: [
        "Ayurveda names six tastes: sweet, sour, salty, pungent, bitter and astringent. It suggests that most meals include a little of each, and that the balance changes with the person and the season.",
        "An everyday Indian thali often does this already: rice or roti (sweet), a squeeze of lemon or a little curd (sour), salt, ginger and pepper in the dal (pungent), a leafy or bitter vegetable such as methi or karela (bitter), and pulses (astringent).",
        "Trouble often comes from too much of one taste: lots of salty, sour and fried snacks, or sweets between meals. Your physician may suggest more of some tastes and less of others, for you.",
        "If you have diabetes, high blood pressure or kidney disease, your diet advice from other doctors comes first; we will work alongside it.",
      ].join("\n\n"),
    },
    {
      name: "Ghee and oils: how much, and for whom",
      photo: { url: `${P}/ghee-and-oils.jpg`, alt: "A jar of ghee and a bowl of oil beside herbs and turmeric" },
      description: [
        "Ghee has a long place in Ayurveda, in food and in medicines. A teaspoon or two a day in cooked food suits most healthy adults, as part of their total fat for the day.",
        "More is not better. If you have high cholesterol, heart disease, diabetes, fatty liver or are trying to lose weight, ask before adding ghee, and follow your other doctors' advice on fats.",
        "Medicated ghees and oils are medicines. Some are taken by mouth for a set number of days before Panchakarma, and some are used only for massage. Take them only as prescribed.",
        "For oil massage at home, warm sesame or coconut oil is fine for most people. Avoid it on broken skin, with a fever or straight after a meal.",
      ].join("\n\n"),
    },
    {
      name: "A calmer evening, and better sleep",
      photo: { url: `${P}/evening.jpg`, alt: "A bowl of marigolds with a lotus lamp and small diyas" },
      description: [
        "Many patients come to us tired and sleeping badly. Ayurveda's evening routine is simple, and worth trying before anything else.",
        "Eat dinner early and light, two to three hours before bed. Dim the lights and put screens away half an hour before sleep. A warm bath, or warm oil rubbed into the soles of the feet, helps many people unwind.",
        "Go to bed and wake at about the same time every day, weekends included. Keep tea and coffee to the morning.",
        "If poor sleep goes on for weeks, or comes with low mood, snoring with pauses in breathing or worry that won't settle, please tell us and see your doctor too: these need checking.",
      ].join("\n\n"),
    },
    {
      name: "Ayurvedic medicines alongside your other medicines",
      photo: { url: `${P}/other-medicines.jpg`, alt: "Tablets and capsules beside herbs and flowers on yellow" },
      description: [
        "Many of our patients also take medicines for blood pressure, diabetes, thyroid, cholesterol or blood thinning. Ayurveda is used alongside these, not in their place.",
        "Please never stop or reduce a prescribed medicine on your own. If you hope to need less of a medicine one day, that is a decision for the doctor who prescribed it, with your reports.",
        "Some herbs can add to or weaken the effect of other medicines. So we ask for every medicine and supplement you take, and we write down what we prescribe, so that you can show it to your other doctors.",
        "Ayurvedic medicines are made under licence. Buy them from licensed pharmacies or our dispensary, check the label for a licence number, batch and expiry date, and keep them out of children's reach.",
      ].join("\n\n"),
    },
  ],
  gallery: [
    { url: `${P}/therapy-room.jpg`, alt: "A warm herbal compress pressed on a leg", caption: "Patra pinda sweda in the therapy room" },
    { url: `${P}/entrance.jpg`, alt: "A copper kalash with leaves and marigolds", caption: "At the entrance" },
  ],
  inquiries: [
    {
      name: "Aditi Kale",
      phone: "2000001731",
      daysAgo: 0,
      preferredInDays: 2,
      preferredTime: "evening",
      doctor: "Dr. Siddharth Bhave",
      message: "First visit for acidity and poor sleep. I work till 6, so an evening slot please.",
      status: "new",
    },
    { name: "Rahul Sathe", phone: "2000001732", daysAgo: 1, preferredTime: "morning", message: "Neck pain from desk work. Would like to ask about Greeva basti.", status: "new" },
    {
      name: "Sneha Kulkarni",
      phone: "2000001733",
      email: "sneha.k@example.com",
      daysAgo: 4,
      preferredInDays: 6,
      message: "Can I come on a Sunday for the first visit? I take thyroid tablets.",
      status: "contacted",
    },
    { name: "Vivek Paranjpe", phone: "2000001734", daysAgo: 10, doctor: "Dr. Siddharth Bhave", message: "Follow-up, please; my medicines finish next week.", status: "booked" },
  ],
};
