import { demoPhotos } from "@/lib/demo-photos";
import type { DemoDoctor } from "./types";

/**
 * Dr. Ketan Abhyankar — FICTIONAL Ayurveda physician in Kothrud, Pune. Demo
 * doctor for doctor design "Neem" (slot t12, Ayurveda doctors' design 1).
 * Not a real person, clinic or registration. All photos are Pexels stock
 * (public/templates/specialty/CREDITS.md); the portrait's top is extended
 * with a blur of its own background.
 */

const IMG = demoPhotos("ketan-abhyankar");

export const KETAN_ABHYANKAR: DemoDoctor = {
  key: "ketan-abhyankar",
  subdomain: "drketanabhyankar",
  firstName: "Ketan",
  lastName: "Abhyankar",
  gender: "male",
  photo: { url: `${IMG}/portrait-square.jpg`, alt: "Dr. Ketan Abhyankar, Ayurveda physician in Kothrud, Pune (demo photo)" },
  languages: ["English", "Marathi", "Hindi", "Kannada"],
  practiceSinceYear: 2012,
  city: { slug: "pune", name: "Pune", state: "Maharashtra" },
  council: { slug: "maharashtra-council-of-indian-medicine", name: "Maharashtra Council of Indian Medicine" },
  registration: { number: "DEMO-I-2010-11842", year: 2010 },
  qualifications: [
    { degree: { slug: "bams", name: "BAMS" }, institute: "Tilak Ayurved Mahavidyalaya, Pune", year: 2009 },
    { degree: { slug: "md-ayurveda", name: "MD (Ayurveda)" }, specialization: "Panchakarma", institute: "Government Ayurved College, Nagpur", year: 2012 },
  ],
  practitionerType: "consultant",
  systemOfMedicine: "ayurveda",
  primarySpecialty: { slug: "ayurvedic-doctor", name: "Ayurvedic Doctor", plural: "Ayurvedic Doctors" },
  secondarySpecialties: [],
  services: [
    { name: "Ayurvedic consultation and prakriti assessment", description: "Your history, the eight-fold examination and your constitution, with the plan explained before you leave." },
    { name: "Follow-up consultation", description: "Every two to four weeks, to see how you are doing and adjust medicines, food and routine." },
    { name: "Diet and daily routine plan", description: "A written plan for meals, sleep and exercise, adapted to your constitution and the season." },
    { name: "Panchakarma assessment", description: "Whether a course suits you, and which therapies, after an examination and your reports." },
    { name: "Virechana", description: "Therapeutic purgation, with preparation beforehand and a graded diet after." },
    { name: "Basti course", description: "Medicated oil and herbal enemas, given over a set number of days." },
    { name: "Nasya", description: "Medicated oil given through the nose, as a short course." },
    { name: "Abhyanga", description: "Full-body massage with warm medicated oil, chosen for you." },
    { name: "Shirodhara", description: "A steady stream of warm oil poured over the forehead." },
    { name: "Kati basti and Janu basti", description: "Warm oil held over the lower back or the knee in a ring of dough." },
    { name: "Patra pinda sweda", description: "Warm compresses of herbal leaves, pressed over aching joints and muscles." },
  ],
  conditionsTreated: [
    "Acidity and indigestion",
    "Constipation and bloating",
    "Irritable bowel",
    "Joint and back pain",
    "Knee pain",
    "Neck stiffness and spondylosis",
    "Eczema and psoriasis",
    "Acne",
    "Hair fall and dandruff",
    "Stress and poor sleep",
    "Migraine",
    "Period problems and PCOS",
    "Allergic cold and sinusitis",
    "Weight and lifestyle",
    "Raised blood sugar",
  ],
  clinics: [
    {
      name: "Abhyankar Ayurveda Chikitsalaya",
      type: "own_clinic",
      addressLine1: "Ground floor, Vrindavan Apartments, Lane 4, Bhusari Colony",
      addressLine2: "Near the Kothrud depot",
      area: { slug: "kothrud", name: "Kothrud" },
      pincode: "411038",
      geo: { lat: 18.5074, lng: 73.8077 },
      phone: "2000000195",
      timings: [1, 2, 3, 4, 5, 6].map((day) => ({
        day,
        slots:
          day === 6
            ? [{ open: "09:30", close: "14:00" }]
            : [
                { open: "10:00", close: "13:30" },
                { open: "17:00", close: "20:30" },
              ],
      })),
      appointmentNote: "The first consultation takes about 45 minutes. Panchakarma rooms for men and women; therapy sessions by appointment.",
      fee: 700,
      showFee: true,
    },
    {
      name: "Abhyankar Ayurveda, Erandwane",
      type: "own_clinic",
      addressLine1: "First floor, Sharada Chambers, Prabhat Road",
      area: { slug: "erandwane", name: "Erandwane" },
      pincode: "411004",
      geo: { lat: 18.5133, lng: 73.8352 },
      phone: "2000000196",
      timings: [2, 4].map((day) => ({ day, slots: [{ open: "17:30", close: "20:30" }] })),
      appointmentNote: "Tuesday and Thursday evenings, consultations only.",
      fee: 700,
      showFee: true,
    },
  ],
  mobile: "2000000195",
  whatsapp: "2000000195",
  email: "care@ketanayurveda.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Abhyankar+Ayurveda+Kothrud",
    youtube: "https://www.youtube.com/",
  },
  shortBio: "Ayurveda physician in Kothrud and Erandwane, Pune, with an MD in Panchakarma: consultations, Panchakarma and therapies since 2012.",
  fullBio:
    "<p>Dr. Ketan Abhyankar is an <strong>Ayurveda physician</strong> with an MD in Panchakarma from Government Ayurved College, Nagpur. He sees patients for digestive, joint, skin and lifestyle problems, and plans Panchakarma courses only after a careful examination.</p>" +
    "<p>Every plan is written down: the medicines and how to take them, what to eat, the shape of the day and when to come back. Patients are asked to keep seeing their other doctors and to bring their reports, so the care fits together.</p>" +
    "<ul><li>Prakriti assessment</li><li>Panchakarma</li><li>Therapies and massage</li><li>Diet and daily routine</li></ul>",
  awards: [{ title: "Gold medal, MD (Ayurveda) Panchakarma", awardingBody: "Maharashtra University of Health Sciences", year: 2012 }],
  memberships: [
    { name: "National Integrated Medical Association (NIMA)", since: 2010 },
    { name: "Ayurveda Vyaspeeth, Pune", since: 2013 },
  ],
  interests: ["Trekking the Sahyadri forts", "Harmonium", "A kitchen herb garden", "Reading Marathi poetry"],
  interestsPhoto: {
    url: `${IMG}/beyond.jpg`,
    alt: "A trekker resting on a rock above misty Sahyadri hills (demo photo)",
    caption: "Monsoon mornings in the Sahyadris",
  },
  interestsStory: {
    title: "Forts in the rain",
    body: [
      "Every monsoon a few of us from Kothrud set out before dawn for one of the forts around Pune: Sinhagad, Rajgad, Torna, and once, slowly, all three in a season.",
      "I started for the views and kept going for the walking itself. Four hours of climbing in the rain leaves no room to think about anything else, and I come back to the clinic on Monday calmer than I left it on Friday.",
      "The hills are also a lesson in Ritucharya. The same path that is dry and dusty in May is green and slippery in August, and you pack, eat and walk differently for each.",
      "At home I play the harmonium badly but happily, and look after a balcony of tulsi, ajwain and curry leaves that my daughter is convinced she planted.",
    ].join("\n\n"),
  },
  gallery: [
    { url: `${IMG}/clinic-1.jpg`, alt: "Warm herbal compresses pressed on a patient's back during a therapy (demo photo)", caption: "Patra pinda sweda" },
    { url: `${IMG}/clinic-2.jpg`, alt: "Fresh amla, roselle and turmeric roots at a market (demo photo)", caption: "Fresh from the market" },
    { url: `${IMG}/clinic-3.jpg`, alt: "A cup of herbal tea beside moringa and curry leaves (demo photo)", caption: "Moringa and curry leaves" },
    { url: `${IMG}/clinic-4.jpg`, alt: "Dried herbs being added to a stone mortar (demo photo)", caption: "Preparing herbs" },
  ],
  showHealthTips: true,
  inquiries: [
    {
      name: "Madhuri Gokhale",
      phone: "2000000341",
      email: "madhuri.g@example.com",
      daysAgo: 0,
      preferredInDays: 2,
      preferredTime: "morning",
      clinic: 0,
      message: "I have had acidity and bloating for over a year. I would like a consultation and to know if Panchakarma would suit me.",
      status: "new",
    },
    {
      name: "Rahul Sathe",
      phone: "2000000342",
      daysAgo: 1,
      preferredInDays: 3,
      preferredTime: "evening",
      clinic: 1,
      message: "Lower back pain from long hours at the desk. Is Kati basti given at the Erandwane clinic too?",
      status: "new",
    },
    {
      name: "Shubhangi Kale",
      phone: "2000000343",
      email: "shubhangi.k@example.com",
      daysAgo: 4,
      preferredTime: "afternoon",
      clinic: 0,
      message: "My mother has knee pain and takes blood pressure medicines. Can she come for a consultation with her reports?",
      status: "contacted",
    },
    {
      name: "Nikhil Joshi",
      phone: "2000000344",
      daysAgo: 9,
      preferredInDays: -1,
      preferredTime: "morning",
      clinic: 0,
      message: "Follow-up after the first two weeks of medicines.",
      status: "booked",
    },
    {
      name: "Aparna Ranade",
      phone: "2000000345",
      daysAgo: 18,
      preferredTime: "any",
      message: "Do you give a diet plan for the monsoon? My digestion is always weak in this season.",
      status: "closed",
    },
  ],
  portfolioTemplateId: "t12",
};
