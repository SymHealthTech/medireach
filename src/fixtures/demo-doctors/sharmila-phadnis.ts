import { demoPhotos } from "@/lib/demo-photos";
import type { DemoDoctor } from "./types";

/**
 * Dr. Sharmila Phadnis — FICTIONAL homoeopathic physician in Bibwewadi and
 * Parvati, Pune. Demo doctor for doctor design "Iris" (slot t16,
 * homoeopathic doctors' design 2). Not a real person, clinic or
 * registration. Photos are Pexels stock (public/templates/specialty/CREDITS.md).
 */

const IMG = demoPhotos("sharmila-phadnis");

export const SHARMILA_PHADNIS: DemoDoctor = {
  key: "sharmila-phadnis",
  subdomain: "drsharmilaphadnis",
  firstName: "Sharmila",
  lastName: "Phadnis",
  gender: "female",
  photo: { url: `${IMG}/portrait-square.jpg`, alt: "Dr. Sharmila Phadnis, homoeopathic physician in Bibwewadi, Pune (demo photo)" },
  languages: ["English", "Marathi", "Hindi"],
  practiceSinceYear: 1998,
  city: { slug: "pune", name: "Pune", state: "Maharashtra" },
  council: { slug: "maharashtra-council-of-homoeopathy", name: "Maharashtra Council of Homoeopathy" },
  registration: { number: "DEMO-H-1998-21934", year: 1998 },
  qualifications: [
    { degree: { slug: "bhms", name: "BHMS" }, institute: "Smt. K. B. Abad Homoeopathic Medical College, Nashik", year: 1997 },
    { degree: { slug: "md-homoeopathy", name: "MD (Homoeopathy)" }, specialization: "Organon of Medicine", institute: "Smt. Chandaben Mohanbhai Patel Homoeopathic Medical College, Mumbai", year: 2003 },
  ],
  practitionerType: "consultant",
  systemOfMedicine: "homeopathy",
  primarySpecialty: { slug: "homoeopathic-doctor", name: "Homoeopathic Doctor", plural: "Homoeopathic Doctors" },
  secondarySpecialties: [],
  services: [
    { name: "First homoeopathic consultation", description: "Your complaint and your whole history, taken slowly and written down. About an hour." },
    { name: "Follow-up consultation", description: "Every two to six weeks, to see what has changed and review the medicine." },
    { name: "Online follow-up consultation", description: "A video follow-up for patients who have had their first consultation at the clinic." },
    { name: "Women's health", description: "Irregular periods, PCOS, period pain and menopause, alongside your gynaecologist's care and reports." },
    { name: "Care in pregnancy, alongside your obstetrician", description: "Common complaints of pregnancy, with your obstetrician's knowledge and nothing in place of your check-ups." },
    { name: "Children's homoeopathy", description: "Recurrent colds, poor appetite, bed-wetting and skin problems, alongside the child's paediatrician and vaccinations." },
    { name: "Skin and hair care", description: "Eczema, acne, warts and hair fall, followed up with photos you take at home." },
    { name: "Allergy care", description: "Allergic colds and hives, alongside your other medicines." },
    { name: "Stress, sleep and mood", description: "A detailed history of sleep and mood, and advice on routine; with a referral where more help is needed." },
    { name: "Thyroid and long-standing problems", description: "Alongside your thyroid medicine and blood tests, which are never stopped." },
  ],
  conditionsTreated: [
    "PCOS and irregular periods",
    "Period pain",
    "Menopause complaints",
    "White discharge",
    "Recurrent colds in children",
    "Poor appetite in children",
    "Bed-wetting in children",
    "Eczema",
    "Acne",
    "Hair fall",
    "Allergic rhinitis",
    "Hives (urticaria)",
    "Acidity and constipation",
    "Anxiety and poor sleep",
    "Migraine",
    "Joint pain",
  ],
  clinics: [
    {
      name: "Phadnis Homoeopathic Clinic",
      type: "own_clinic",
      addressLine1: "2, Gulmohar Apartments, Bibwewadi-Kondhwa Road",
      addressLine2: "Near Lower Indira Nagar bus stop",
      area: { slug: "bibwewadi", name: "Bibwewadi" },
      pincode: "411037",
      geo: { lat: 18.4747, lng: 73.8664 },
      phone: "2000000183",
      timings: [1, 2, 3, 4, 5, 6].map((day) => ({
        day,
        slots:
          day === 6
            ? [{ open: "09:30", close: "13:30" }]
            : [
                { open: "09:30", close: "13:00" },
                { open: "17:00", close: "20:30" },
              ],
      })),
      appointmentNote: "The first consultation takes about an hour, so please book it. Follow-ups are usually 15 to 20 minutes.",
      fee: 700,
      showFee: true,
    },
    {
      name: "Phadnis Homoeopathy, Parvati",
      type: "own_clinic",
      addressLine1: "Ground floor, Mangal Smruti, near Parvati Paytha",
      area: { slug: "parvati", name: "Parvati" },
      pincode: "411009",
      geo: { lat: 18.4968, lng: 73.8505 },
      phone: "2000000184",
      timings: [2, 4, 6].map((day) => ({ day, slots: [{ open: "17:30", close: "20:30" }] })),
      appointmentNote: "Tuesday, Thursday and Saturday evenings, by appointment.",
      fee: 700,
      showFee: true,
    },
  ],
  mobile: "2000000183",
  whatsapp: "2000000183",
  email: "clinic@phadnishomoeopathy.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Phadnis+Homoeopathic+Clinic+Bibwewadi",
    facebook: "https://www.facebook.com/",
  },
  shortBio: "Homoeopathic physician in Bibwewadi and Parvati, Pune, since 1998, with an MD in Organon of Medicine: women's health, children and long-standing problems.",
  fullBio:
    "<p>Dr. Sharmila Phadnis is a <strong>homoeopathic physician</strong> with a BHMS from Smt. K. B. Abad Homoeopathic Medical College, Nashik, and an MD in Organon of Medicine from Smt. C. M. P. Homoeopathic Medical College, Mumbai. She has seen patients in Bibwewadi since 1998, many of them families who first came with a child's cold.</p>" +
    "<p>She works mostly with women's health, children and long-standing problems, always alongside the patient's other doctors. Every first consultation is unhurried: the whole history is written down, the medicine is explained, and follow-ups are planned before you leave.</p>" +
    "<ul><li>Organon of Medicine</li><li>Women's health</li><li>Children and families</li><li>Long-standing problems</li></ul>",
  awards: [{ title: "Gold medal, MD (Homoeopathy), Organon of Medicine", awardingBody: "Maharashtra University of Health Sciences", year: 2003 }],
  memberships: [
    { name: "Homoeopathic Medical Association of India (HMAI)", since: 1999 },
    { name: "Maharashtra Homoeopathic Medical Association", since: 2005 },
  ],
  interests: ["Hindustani classical singing", "A terrace garden of marigolds and tulsi", "Marathi plays", "Morning walks up Parvati"],
  interestsPhoto: {
    url: `${IMG}/beyond.jpg`,
    alt: "A hand on the keys of a wooden harmonium (demo photo)",
    caption: "Thursday riyaz",
  },
  interestsStory: {
    title: "Riyaz, and a terrace of marigolds",
    body: [
      "My mother taught Hindustani music from our front room in Sadashiv Peth, so I grew up doing my homework to the sound of other children practising Yaman. I started lessons at seven and, apart from my years at college, I have never quite stopped.",
      "These days I sing on Thursday evenings with a small group of friends, a teacher who is far more patient than we deserve, and a harmonium that is older than all of us. Once a year we sing at a Diwali morning programme in the neighbourhood.",
      "The other thing that keeps me sane is the terrace. There are marigolds in every pot I could find, a tulsi that has outlived three of my plants, and a curry leaf tree my husband insists is his.",
      "Most mornings start with a walk up Parvati before the clinic opens. On a good day I can name the ragas the temple loudspeakers are playing. On most days I just enjoy the climb.",
    ].join("\n\n"),
  },
  gallery: [
    { url: `${IMG}/clinic-1.jpg`, alt: "A wooden mortar and pestle with glass bottles and yellow flowers (demo photo)", caption: "The dispensary" },
    { url: `${IMG}/clinic-2.jpg`, alt: "An amber dropper bottle behind a small corked vial (demo photo)", caption: "Dilutions" },
    { url: `${IMG}/clinic-3.jpg`, alt: "Glass vials, white pills and flowers on a yellow table (demo photo)", caption: "Remedies" },
    { url: `${IMG}/clinic-4.jpg`, alt: "An amber bottle lying among dried herbs (demo photo)", caption: "From the plant" },
  ],
  showHealthTips: true,
  inquiries: [
    {
      name: "Anagha Joshi",
      phone: "2000000366",
      email: "anagha.j@example.com",
      daysAgo: 0,
      preferredInDays: 2,
      preferredTime: "morning",
      clinic: 0,
      message: "Irregular periods for about a year; my gynaecologist has done the scans. Would like a first consultation.",
      status: "new",
    },
    {
      name: "Vikram Shinde",
      phone: "2000000367",
      daysAgo: 1,
      preferredInDays: 3,
      preferredTime: "evening",
      clinic: 1,
      message: "For my daughter, 5, who has a cold every month. Is the Parvati clinic open on Thursday evening?",
      status: "new",
    },
    {
      name: "Meera Iyengar",
      phone: "2000000368",
      email: "meera.iyengar@example.com",
      daysAgo: 3,
      preferredTime: "morning",
      clinic: 0,
      message: "Hives on and off for six months. I am taking an antihistamine from my GP when it flares.",
      status: "contacted",
    },
    {
      name: "Sujata Pawar",
      phone: "2000000369",
      daysAgo: 8,
      preferredInDays: -1,
      preferredTime: "evening",
      clinic: 0,
      message: "Follow-up, five weeks after the first visit, for sleep.",
      status: "booked",
    },
    {
      name: "Rahul Gokhale",
      phone: "2000000370",
      daysAgo: 16,
      preferredTime: "any",
      message: "Does the clinic see patients online from Bengaluru for follow-ups?",
      status: "closed",
    },
  ],
  portfolioTemplateId: "t16",
};
