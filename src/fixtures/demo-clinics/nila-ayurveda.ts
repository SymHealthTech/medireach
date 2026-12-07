import { demoPhotos } from "@/lib/demo-photos";
import type { DemoClinic } from "./types";

const P = demoPhotos("nila-ayurveda");

/**
 * FICTIONAL demo Ayurveda clinic for the Kamal design (Ayurveda clinics,
 * Design 3). Every name, number, registration and address is made up; phone
 * numbers are +91 20000 0xxxx, which no real number can be. Photos: Pexels
 * (demo-photos/nila-ayurveda/CREDITS.md).
 *
 * Two physicians trained in Kerala, so the design's two-doctor layout shows;
 * Kerala therapies and Panchakarma are offered, so both show too. The notes
 * are written the way an Ayurvedic physician would write them in the
 * dashboard, for patients. NMC / NCISM: no promises of results, no "cure",
 * no "no side effects" or "100% natural / safe", no superlatives; conditions
 * are listed as what patients come for, and other treatment is never to be
 * stopped.
 */
export const NILA_AYURVEDA: DemoClinic = {
  key: "nila-ayurveda",
  subdomain: "nilaayurveda",
  siteTemplateId: "t16",
  themeKey: "ayurveda",
  name: "Nila Ayurveda Clinic",
  category: { slug: "ayurveda", name: "Ayurveda Clinic", plural: "Ayurveda Clinics" },
  tagline: "Kerala's Ayurvedic tradition in Bavdhan: unhurried consultations and therapies given with care",
  shortDescription:
    "An Ayurveda clinic in Bavdhan run by two physicians trained in Kerala: consultations, Kerala therapies and Panchakarma, planned around your health and given alongside your other doctors.",
  about: [
    "Nila opened in Bavdhan in 2012. Its name comes from the Nila, the river in central Kerala where both our physicians grew up and trained, and where Ayurveda is still part of everyday life.",
    "Dr. Lakshmi Menon and Dr. Anjali Nair see every patient themselves. Patients come to us for joint and back pain, stress and sleep, digestion, skin problems and women's health, for recovery after an illness, and for advice on food and routine through the seasons.",
    "Kerala's therapies, such as Elakizhi, Njavarakizhi, Pizhichil and Shirodhara, are given in the clinic by trained therapists, only after a consultation and with the physician nearby. Women therapists treat women patients. We work alongside your family doctor and specialists, never in place of them.",
  ],
  yearStarted: 2012,
  languages: ["Malayalam", "Marathi", "Hindi", "English"],
  logo: { url: `${P}/logo.jpg`, alt: "Nila Ayurveda Clinic logo" },
  cover: { url: `${P}/cover.jpg`, alt: "A therapist's hands giving an oil massage on a patient's back" },
  address: {
    line1: "Ground floor, Sahyadri Heights, Lane 3",
    line2: "Bavdhan Khurd Road",
    area: { slug: "bavdhan", name: "Bavdhan" },
    city: { slug: "pune", name: "Pune", state: "Maharashtra" },
    pincode: "411021",
    landmark: "Near Chandani Chowk",
    parkingNote: "Parking in front of the building; the clinic is on the ground floor, step-free.",
  },
  geo: { lat: 18.5112, lng: 73.7781 },
  phones: ["2000001801", "2000001802"],
  whatsapp: "2000001801",
  email: "care@nilaayurveda.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Nila+Ayurveda+Clinic+Bavdhan",
    instagram: "https://www.instagram.com/",
  },
  is24x7: false,
  timings: [
    ...[1, 2, 3, 4, 5, 6].map((day) => ({
      day,
      slots: [
        { open: "09:00", close: "13:00" },
        { open: "16:30", close: "19:30" },
      ],
    })),
  ],
  appointmentNote:
    "Please book first visits ahead: they take about 45 minutes. Therapies are given by appointment, in the morning, after a consultation; women therapists treat women patients.",
  services: [
    { group: "Consultations", name: "First visit", description: "Your history, digestion, sleep and routine, the traditional examination and a written plan." },
    { group: "Consultations", name: "Follow-up visit", description: "Every two to four weeks, to review medicines, food and routine." },
    { group: "Consultations", name: "Prakriti assessment", description: "Your nature in Ayurveda's terms, and what it means for food and routine." },
    { group: "Consultations", name: "Season and food plan", description: "Meals and routine for the season, around your working day." },
    { group: "Kerala therapies", name: "Abhyanga", description: "Full-body massage with warm medicated oil, followed by steam." },
    { group: "Kerala therapies", name: "Elakizhi", description: "Warm bundles of herbal leaves, fried in medicated oil, pressed over the body." },
    { group: "Kerala therapies", name: "Njavarakizhi", description: "Bundles of njavara rice cooked in milk and herbs, rubbed over the body while warm." },
    { group: "Kerala therapies", name: "Pizhichil", description: "Warm medicated oil squeezed over the body from cloths, with a gentle massage." },
    { group: "Kerala therapies", name: "Shirodhara", description: "A steady stream of warm oil poured over the forehead." },
    { group: "Kerala therapies", name: "Thalapothichil", description: "A cooling paste of herbs applied over the head and wrapped in a leaf." },
    { group: "Panchakarma", name: "Panchakarma assessment", description: "Whether a course suits you, and which therapies, after an examination." },
    { group: "Panchakarma", name: "Virechana", description: "Therapeutic purgation, with preparation before and a graded diet after." },
    { group: "Panchakarma", name: "Nasya", description: "Medicated oil given through the nose, as a short course." },
    { group: "What patients come for", name: "Joint and back pain", description: "Alongside your orthopaedic surgeon's or physiotherapist's care." },
    { group: "What patients come for", name: "Stress and sleep", description: "Trouble falling or staying asleep, tiredness and feeling on edge." },
    { group: "What patients come for", name: "Digestion", description: "Acidity, bloating, constipation and an irregular appetite." },
    { group: "What patients come for", name: "Skin problems", description: "Eczema, psoriasis and dry skin, alongside your dermatologist's care." },
    { group: "What patients come for", name: "Women's health", description: "Period problems and menopause, alongside your gynaecologist's care." },
  ],
  facilities: [
    { name: "Therapy rooms", description: "Three rooms with wooden therapy tables, steam and a shower; women therapists for women." },
    { name: "Dispensary", description: "Medicines from licensed Ayurvedic pharmacies, labelled with how to take them." },
    { name: "Consultation rooms", description: "Two quiet rooms, one for each physician." },
    { name: "Parking", description: "Parking in front; the clinic is on the ground floor, step-free." },
  ],
  equipment: [{ name: "Droni (wooden therapy table)" }, { name: "Shirodhara stand" }, { name: "Steam box (Swedana)" }, { name: "Digital BP monitor" }, { name: "Weighing scale" }],
  doctors: [
    {
      name: "Dr. Lakshmi Menon",
      specialty: "Ayurvedic physician",
      qualifications: "BAMS, MD (Ayurveda) Panchakarma",
      role: "Founder",
      photo: { url: `${P}/doctor-1.jpg`, alt: "Dr. Lakshmi Menon, Ayurvedic physician" },
    },
    {
      name: "Dr. Anjali Nair",
      specialty: "Ayurvedic physician",
      qualifications: "BAMS, MD (Ayurveda) Swasthavritta",
      photo: { url: `${P}/doctor-2.jpg`, alt: "Dr. Anjali Nair, Ayurvedic physician" },
    },
  ],
  awards: [
    { title: "Registered Ayurvedic practitioners", awardingBody: "Maharashtra Council of Indian Medicine", year: 2008 },
    { title: "Registered clinic", awardingBody: "Pune Municipal Corporation", year: 2012 },
  ],
  registration: { authority: "Pune Municipal Corporation", number: "DEMO-PMC-2012-0418" },
  insurance: { cashless: false, providers: [] },
  procedures: [
    {
      name: "Your first visit: what to expect",
      photo: { url: `${P}/first-visit.jpg`, alt: "A pink lotus bud among lotus leaves" },
      description: [
        "Plan for about 45 minutes. Ayurveda looks at the whole of your day, so the first visit takes longer than a usual consultation.",
        "We start with the problem that brings you, in your own words. Then come questions about your appetite, digestion, sleep, energy and bowel habits, what and when you eat, your work and your family's health.",
        "The examination includes the pulse, the tongue and the eyes, alongside blood pressure and weight. Please bring your reports and prescriptions, and every medicine and supplement you take, in its box.",
        "You leave with a written plan: what to eat and when, a routine for the season, and any medicines or therapies, with how long they are for. We will tell you when to come back, usually in two to four weeks.",
      ].join("\n\n"),
    },
    {
      name: "Kerala therapies: kizhi, pizhichil and dhara, explained",
      photo: { url: `${P}/kerala-therapies.jpg`, alt: "Fingers dipped in a bowl of coconut oil beside a coconut" },
      description: [
        "Kerala has its own ways of giving Ayurvedic therapies, handed down in families of physicians and therapists. Their names are Malayalam, and they describe what is done.",
        "Kizhi means a bundle. In Elakizhi the bundles hold herbal leaves fried in oil; in Podikizhi, herbal powders; in Njavarakizhi, a Kerala rice called njavara, cooked in milk and herbs. The bundles are warmed and pressed over the body.",
        "Pizhichil means squeezing: warm medicated oil is squeezed from cloths over the body while it is gently massaged. Dhara means a stream: in Shirodhara, warm oil, milk or buttermilk is poured steadily over the forehead.",
        "Therapies are planned at a consultation and are usually given as a course of seven to fourteen days. Some are not given with a fever, on a full stomach, in pregnancy, or with some heart, skin or blood-pressure problems; the physician will tell you what suits you, and why.",
      ].join("\n\n"),
    },
    {
      name: "Karkidakam: Kerala's monsoon month of care",
      photo: { url: `${P}/monsoon.jpg`, alt: "A Kerala meal served on a banana leaf" },
      description: [
        "Karkidakam is the last month of the Malayalam calendar, from mid-July to mid-August, at the height of the monsoon. In Kerala it is a traditional time to slow down, eat simply and take Ayurvedic care.",
        "Ayurveda holds that digestion is weakest in the rains. So the advice is food that is freshly cooked, warm and light; boiled water; and less of raw, fried and stale food. Many families make Karkidaka kanji, a rice gruel cooked with herbs and spices.",
        "It is also when many people choose a course of therapies. We plan these only after a consultation, around your health and your working weeks.",
        "Please don't try a 'monsoon cleanse' or fast on your own. If you have diabetes, kidney disease or take regular medicines, your other doctors' advice on diet comes first; we will work alongside it.",
      ].join("\n\n"),
    },
    {
      name: "Spices in your kitchen: food, not medicine",
      photo: { url: `${P}/kitchen-spices.jpg`, alt: "Green cardamom on a wooden spoon" },
      description: [
        "Turmeric, ginger, pepper, cumin and cardamom have a long place in Ayurveda and in every Indian kitchen. In the amounts we cook with, they are food.",
        "Taken in large amounts, as powders by the spoonful, capsules or extracts, they act more like medicines. Some can upset the stomach, and some can affect other medicines, such as blood thinners or medicines for diabetes.",
        "So please don't add spoonfuls of a spice or a supplement because you read about it. Tell us and your other doctors what you take, and we will say whether it suits you.",
        "For most people, the advice is simple: cook fresh, use a little of several spices rather than a lot of one, and keep meals regular.",
      ].join("\n\n"),
    },
    {
      name: "Ayurvedic medicines alongside your other medicines",
      photo: { url: `${P}/other-medicines.jpg`, alt: "Turmeric powder in wooden bowls" },
      description: [
        "Many of our patients also take medicines for blood pressure, diabetes, thyroid, cholesterol or blood thinning. Ayurveda is used alongside these, not in their place.",
        "Please never stop or reduce a prescribed medicine on your own. If you hope to need less of a medicine one day, that is a decision for the doctor who prescribed it, with your reports.",
        "Some herbs can add to or weaken the effect of other medicines. So we ask for every medicine and supplement you take, and we write down what we prescribe, so that you can show it to your other doctors.",
        "Ayurvedic medicines are made under licence. Buy them from licensed pharmacies or our dispensary, check the label for a licence number, batch and expiry date, and keep them out of children's reach.",
      ].join("\n\n"),
    },
  ],
  gallery: [
    { url: `${P}/waiting-room.jpg`, alt: "A copper kettle, lantern and pot on a wooden shelf", caption: "A corner of the waiting room" },
    { url: `${P}/entrance.jpg`, alt: "Tiered brass lamps lit at dusk", caption: "Lamps lit at the entrance in the evening" },
  ],
  inquiries: [
    {
      name: "Priya Joshi",
      phone: "2000001831",
      daysAgo: 0,
      preferredInDays: 2,
      preferredTime: "morning",
      doctor: "Dr. Lakshmi Menon",
      message: "First visit for knee pain. My orthopaedic doctor said I can try Ayurveda alongside physiotherapy.",
      status: "new",
    },
    { name: "Arun Pillai", phone: "2000001832", daysAgo: 1, preferredTime: "evening", message: "Would like to ask about Karkidakam therapies in July. I work in Hinjewadi.", status: "new" },
    {
      name: "Neha Deshpande",
      phone: "2000001833",
      email: "neha.d@example.com",
      daysAgo: 3,
      preferredInDays: 5,
      doctor: "Dr. Anjali Nair",
      message: "Period problems for a year. Is a woman doctor available on Saturday?",
      status: "contacted",
    },
    { name: "Suresh Kamath", phone: "2000001834", daysAgo: 9, doctor: "Dr. Lakshmi Menon", message: "Follow-up after my Elakizhi course, please.", status: "booked" },
  ],
};
