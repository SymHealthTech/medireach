import { demoPhotos } from "@/lib/demo-photos";
import type { DemoDoctor } from "./types";

/**
 * Dr. Mrunal Gadgil — FICTIONAL Ayurveda physician in Sadashiv Peth and Karve
 * Nagar, Pune. Demo doctor for doctor design "Chandan" (slot t13, Ayurveda
 * doctors' design 2). Not a real person, clinic or registration. All photos
 * are Pexels stock (public/templates/specialty/CREDITS.md).
 */

const IMG = demoPhotos("mrunal-gadgil");

export const MRUNAL_GADGIL: DemoDoctor = {
  key: "mrunal-gadgil",
  subdomain: "drmrunalgadgil",
  firstName: "Mrunal",
  lastName: "Gadgil",
  gender: "female",
  photo: { url: `${IMG}/portrait-square.jpg`, alt: "Dr. Mrunal Gadgil, Ayurveda physician in Sadashiv Peth, Pune (demo photo)" },
  languages: ["English", "Marathi", "Hindi"],
  practiceSinceYear: 2014,
  city: { slug: "pune", name: "Pune", state: "Maharashtra" },
  council: { slug: "maharashtra-council-of-indian-medicine", name: "Maharashtra Council of Indian Medicine" },
  registration: { number: "DEMO-I-2011-20417", year: 2011 },
  qualifications: [
    { degree: { slug: "bams", name: "BAMS" }, institute: "Ashtang Ayurved Mahavidyalaya, Pune", year: 2010 },
    { degree: { slug: "md-ayurveda", name: "MD (Ayurveda)" }, specialization: "Prasuti Tantra and Stri Roga", institute: "Bharati Vidyapeeth College of Ayurved, Pune", year: 2014 },
  ],
  practitionerType: "consultant",
  systemOfMedicine: "ayurveda",
  primarySpecialty: { slug: "ayurvedic-doctor", name: "Ayurvedic Doctor", plural: "Ayurvedic Doctors" },
  secondarySpecialties: [],
  services: [
    { name: "Ayurvedic consultation and prakriti assessment", description: "Your history, the eight-fold examination and your constitution, with a written plan you take home." },
    { name: "Women's health consultation", description: "Periods, PCOS, the years around menopause, and care while planning a pregnancy and after childbirth, alongside your gynaecologist." },
    { name: "Follow-up consultation", description: "Every two to four weeks, to see how the plan is working and adjust it." },
    { name: "Diet and seasonal routine plan", description: "Meals, sleep and exercise written down for you, and changed with the season." },
    { name: "Panchakarma assessment", description: "Whether a course suits you, and which therapies, after an examination and your reports." },
    { name: "Virechana", description: "Therapeutic purgation, with preparation beforehand and a graded diet after." },
    { name: "Matra basti course", description: "A small dose of medicated oil given as an enema, over a set number of days." },
    { name: "Nasya", description: "Medicated oil given through the nose, as a short course." },
    { name: "Abhyanga", description: "Full-body massage with warm medicated oil, chosen for you." },
    { name: "Shirodhara", description: "A steady stream of warm oil poured over the forehead." },
    { name: "Udvartana", description: "A brisk massage with warm herbal powder." },
  ],
  conditionsTreated: [
    "Period problems and PCOS",
    "Menopause symptoms",
    "Acidity and indigestion",
    "Constipation and bloating",
    "Hair fall and dandruff",
    "Acne",
    "Stress and poor sleep",
    "Tiredness and low energy",
    "Migraine",
    "Joint and back pain",
    "Allergic cold and sinusitis",
    "Thyroid and weight",
  ],
  clinics: [
    {
      name: "Gadgil Ayurveda Clinic",
      type: "own_clinic",
      addressLine1: "First floor, Shreeram Sadan, Tilak Road",
      addressLine2: "Opposite the Bharat Natya Mandir lane",
      area: { slug: "sadashiv-peth", name: "Sadashiv Peth" },
      pincode: "411030",
      geo: { lat: 18.5107, lng: 73.8467 },
      phone: "2000000197",
      timings: [1, 2, 3, 4, 5, 6].map((day) => ({
        day,
        slots:
          day === 6
            ? [{ open: "10:00", close: "14:00" }]
            : [
                { open: "10:30", close: "13:30" },
                { open: "17:30", close: "20:30" },
              ],
      })),
      appointmentNote: "The first consultation takes about 45 minutes. A woman therapist for all therapies; Panchakarma by appointment.",
      fee: 600,
      showFee: true,
    },
    {
      name: "Gadgil Ayurveda, Karve Nagar",
      type: "own_clinic",
      addressLine1: "Shop 4, Sahyadri Heights, DP Road",
      area: { slug: "karve-nagar", name: "Karve Nagar" },
      pincode: "411052",
      geo: { lat: 18.4893, lng: 73.8213 },
      phone: "2000000198",
      timings: [3, 6].map((day) => ({ day, slots: [{ open: "17:00", close: "20:00" }] })),
      appointmentNote: "Wednesday and Saturday evenings, consultations only.",
      fee: 600,
      showFee: true,
    },
  ],
  mobile: "2000000197",
  whatsapp: "2000000197",
  email: "care@mrunalayurveda.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Gadgil+Ayurveda+Sadashiv+Peth",
    instagram: "https://www.instagram.com/",
  },
  shortBio: "Ayurveda physician in Sadashiv Peth and Karve Nagar, Pune, with an MD in Prasuti Tantra and Stri Roga: women's health, digestion and lifestyle care since 2014.",
  fullBio:
    "<p>Dr. Mrunal Gadgil is an <strong>Ayurveda physician</strong> with an MD in Prasuti Tantra and Stri Roga, the Ayurvedic study of women's health, from Bharati Vidyapeeth College of Ayurved, Pune. She sees women and men for digestive, skin, sleep and lifestyle problems, and women through periods, PCOS and the years around menopause.</p>" +
    "<p>Much of her work is food and routine: what to eat, when, and how that changes with the season. Every plan is written down, and patients are asked to keep seeing their gynaecologist and other doctors, and to bring their reports.</p>" +
    "<ul><li>Women's health</li><li>Prakriti assessment</li><li>Diet and seasons</li><li>Panchakarma</li></ul>",
  awards: [{ title: "University second rank, MD (Ayurveda) Prasuti Tantra and Stri Roga", awardingBody: "Bharati Vidyapeeth, Pune", year: 2014 }],
  memberships: [
    { name: "National Integrated Medical Association (NIMA)", since: 2012 },
    { name: "Ayurveda Vyaspeeth, Pune", since: 2015 },
  ],
  interests: ["A terrace herb garden", "Hindustani classical singing", "Cycling to Sinhagad", "Cooking with millets"],
  interestsPhoto: {
    url: `${IMG}/beyond.jpg`,
    alt: "A woman tending potted plants outside an old house (demo photo)",
    caption: "Mornings among the plants",
  },
  interestsStory: {
    title: "A terrace of tulsi",
    body: [
      "It began with one tulsi plant my grandmother gave me when I started college. Today the terrace over the clinic has about forty pots: tulsi, ajwain, curry leaves, lemongrass, aloe and a stubborn ginger that grows when it feels like it.",
      "I water them before the clinic opens. Ten quiet minutes with the plants is the nearest thing I have to meditation, and it is where I first learnt, from the leaves rather than the books, how different the same plant is in May and in August.",
      "On Sunday mornings I sing with a small group in Sadashiv Peth, mostly bhajans and the occasional raga we are still learning. In the monsoon a few of us cycle to the foot of Sinhagad and back, slowly.",
      "At home we cook with jowar, bajra and nachni through the winter. My daughter tolerates it.",
    ].join("\n\n"),
  },
  gallery: [
    { url: `${IMG}/clinic-1.jpg`, alt: "Oiled hands holding a wooden massage tool (demo photo)", caption: "Therapy room" },
    { url: `${IMG}/clinic-2.jpg`, alt: "A bhringraj flower among its green leaves (demo photo)", caption: "Bhringraj" },
    { url: `${IMG}/clinic-3.jpg`, alt: "Ghee and honey in jars beside dried herbs and turmeric (demo photo)", caption: "Ghee, honey and herbs" },
    { url: `${IMG}/clinic-4.jpg`, alt: "Hands crumbling dried herbs into a stone mortar (demo photo)", caption: "Preparing herbs" },
  ],
  showHealthTips: true,
  inquiries: [
    {
      name: "Sayali Deshmukh",
      phone: "2000000351",
      email: "sayali.d@example.com",
      daysAgo: 0,
      preferredInDays: 2,
      preferredTime: "morning",
      clinic: 0,
      message: "I have PCOS and irregular periods. My gynaecologist has me on tablets; can I also see you for diet and routine?",
      status: "new",
    },
    {
      name: "Prasad Kelkar",
      phone: "2000000352",
      daysAgo: 1,
      preferredInDays: 3,
      preferredTime: "evening",
      clinic: 1,
      message: "Acidity most evenings and poor sleep. Is the Karve Nagar clinic open on Wednesday?",
      status: "new",
    },
    {
      name: "Neha Bapat",
      phone: "2000000353",
      email: "neha.bapat@example.com",
      daysAgo: 3,
      preferredTime: "afternoon",
      clinic: 0,
      message: "I am 49 and have hot flushes and disturbed sleep. I would like a consultation.",
      status: "contacted",
    },
    {
      name: "Rohini Phadke",
      phone: "2000000354",
      daysAgo: 8,
      preferredInDays: -1,
      preferredTime: "morning",
      clinic: 0,
      message: "Follow-up after the first month of the diet plan.",
      status: "booked",
    },
    {
      name: "Aniket Joglekar",
      phone: "2000000355",
      daysAgo: 16,
      preferredTime: "any",
      message: "Does Abhyanga need an appointment, or can I walk in?",
      status: "closed",
    },
  ],
  portfolioTemplateId: "t13",
};
