import { demoPhotos } from "@/lib/demo-photos";
import type { DemoDoctor } from "./types";

/**
 * Dr. Pranav Shenoy — FICTIONAL homoeopathic physician in Narayan Peth and
 * Warje, Pune. Demo doctor for doctor design "Sepia" (slot t17,
 * homoeopathic doctors' design 3). Not a real person, clinic or
 * registration. Photos are Pexels stock (public/templates/specialty/CREDITS.md).
 */

const IMG = demoPhotos("pranav-shenoy");

export const PRANAV_SHENOY: DemoDoctor = {
  key: "pranav-shenoy",
  subdomain: "drpranavshenoy",
  firstName: "Pranav",
  lastName: "Shenoy",
  gender: "male",
  photo: { url: `${IMG}/portrait-square.jpg`, alt: "Dr. Pranav Shenoy, homoeopathic physician in Narayan Peth, Pune (demo photo)" },
  languages: ["English", "Marathi", "Hindi", "Konkani"],
  practiceSinceYear: 2013,
  city: { slug: "pune", name: "Pune", state: "Maharashtra" },
  council: { slug: "maharashtra-council-of-homoeopathy", name: "Maharashtra Council of Homoeopathy" },
  registration: { number: "DEMO-H-2013-48217", year: 2013 },
  qualifications: [
    { degree: { slug: "bhms", name: "BHMS" }, institute: "Father Muller Homoeopathic Medical College, Mangaluru", year: 2012 },
    { degree: { slug: "md-homoeopathy", name: "MD (Homoeopathy)" }, specialization: "Repertory", institute: "Dr. D. Y. Patil Homoeopathic Medical College, Pune", year: 2016 },
  ],
  practitionerType: "consultant",
  systemOfMedicine: "homeopathy",
  primarySpecialty: { slug: "homoeopathic-doctor", name: "Homoeopathic Doctor", plural: "Homoeopathic Doctors" },
  secondarySpecialties: [],
  services: [
    { name: "First homoeopathic consultation", description: "Your complaint and your whole history, taken in detail and written down. About an hour." },
    { name: "Follow-up consultation", description: "Every two to six weeks, to see what has changed and review the medicine." },
    { name: "Online follow-up consultation", description: "A video follow-up for patients who have had their first consultation at the clinic." },
    { name: "Case review for long-standing problems", description: "A second look at a long course of treatment, with your reports from other doctors." },
    { name: "Allergy and breathing care", description: "Allergic colds, sinus trouble and a cough that keeps coming back, alongside your inhalers and other medicines." },
    { name: "Skin care", description: "Eczema, psoriasis, warts and acne, followed up with photos you take at home." },
    { name: "Digestive complaints", description: "Acidity, bloating and irritable bowel, with advice on routine and food." },
    { name: "Children's homoeopathy", description: "Recurrent colds, tonsillitis and poor appetite, alongside the child's paediatrician and vaccinations." },
    { name: "Stress, sleep and headaches", description: "A detailed history of sleep, mood and headaches; with a referral where more help is needed." },
  ],
  conditionsTreated: [
    "Allergic rhinitis",
    "Sinusitis",
    "Recurrent cough",
    "Eczema",
    "Psoriasis",
    "Warts",
    "Acidity",
    "Irritable bowel syndrome",
    "Recurrent tonsillitis in children",
    "Poor appetite in children",
    "Migraine",
    "Poor sleep",
    "Back pain",
    "Joint pain",
    "Period pain",
  ],
  clinics: [
    {
      name: "Shenoy Homoeopathy",
      type: "own_clinic",
      addressLine1: "First floor, 412 Kelkar Road",
      addressLine2: "Opposite the Ganpati temple lane",
      area: { slug: "narayan-peth", name: "Narayan Peth" },
      pincode: "411030",
      geo: { lat: 18.5163, lng: 73.8507 },
      phone: "2000000185",
      timings: [1, 2, 3, 4, 5, 6].map((day) => ({
        day,
        slots:
          day === 6
            ? [{ open: "10:00", close: "14:00" }]
            : [
                { open: "10:00", close: "13:30" },
                { open: "17:30", close: "21:00" },
              ],
      })),
      appointmentNote: "The first consultation takes about an hour, so please book it. Follow-ups are usually 15 to 20 minutes.",
      fee: 600,
      showFee: true,
    },
    {
      name: "Shenoy Homoeopathy, Warje",
      type: "own_clinic",
      addressLine1: "Shop 6, Sai Vihar, Warje Malwadi Road",
      area: { slug: "warje", name: "Warje" },
      pincode: "411058",
      geo: { lat: 18.4846, lng: 73.8015 },
      phone: "2000000186",
      timings: [1, 3, 5].map((day) => ({ day, slots: [{ open: "08:00", close: "09:30" }] })),
      appointmentNote: "Monday, Wednesday and Friday mornings, for follow-ups by appointment.",
      fee: 600,
      showFee: true,
    },
  ],
  mobile: "2000000185",
  whatsapp: "2000000185",
  email: "clinic@shenoyhomoeopathy.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Shenoy+Homoeopathy+Narayan+Peth",
    instagram: "https://www.instagram.com/",
  },
  shortBio: "Homoeopathic physician in Narayan Peth and Warje, Pune, since 2013, with an MD in Repertory: allergies, skin and long-standing problems.",
  fullBio:
    "<p>Dr. Pranav Shenoy is a <strong>homoeopathic physician</strong> with a BHMS from Father Muller Homoeopathic Medical College, Mangaluru, and an MD in Repertory from Dr. D. Y. Patil Homoeopathic Medical College, Pune. He has seen patients in Narayan Peth since 2013.</p>" +
    "<p>Repertory is the part of homoeopathy that organises a patient's symptoms to choose a medicine, and it shapes how he works: a careful first consultation, written down in full, and follow-ups that compare notes visit by visit. His patients come mostly with allergies, skin problems and long-standing complaints, always alongside their other doctors.</p>" +
    "<ul><li>Repertory</li><li>Allergies and breathing</li><li>Skin</li><li>Long-standing problems</li></ul>",
  awards: [{ title: "University first rank, MD (Homoeopathy), Repertory", awardingBody: "Maharashtra University of Health Sciences", year: 2016 }],
  memberships: [
    { name: "Homoeopathic Medical Association of India (HMAI)", since: 2014 },
    { name: "Indian Institute of Homoeopathic Physicians", since: 2017 },
  ],
  interests: ["Chess", "Konkani cooking", "Cycling up Sinhagad", "Old Marathi film songs"],
  interestsPhoto: {
    url: `${IMG}/beyond.jpg`,
    alt: "Wooden chess pieces on a board (demo photo)",
    caption: "Sunday games",
  },
  interestsStory: {
    title: "Sunday chess, and a pan of sannas",
    body: [
      "My grandfather taught me chess on the verandah of our house in Mangaluru, with a board whose black king had been replaced by a bottle cap. He never let me win, which I resented for years and am grateful for now.",
      "In Pune I found a small group that plays every Sunday morning in a friend's front room in Narayan Peth. The games are slow, the tea is strong, and nobody is allowed to talk about work until the last game is over.",
      "The other Sunday ritual is cooking. My mother's sannas and a coconut curry are the two things I can make without a recipe, and I bring them to the chess group often enough that they now expect it.",
      "When the weather allows, I cycle up Sinhagad once a month with two friends from college. We are never the fastest on the road, but we always stop for kanda bhaji at the top.",
    ].join("\n\n"),
  },
  gallery: [
    { url: `${IMG}/clinic-1.jpg`, alt: "Glass bottles, dropper bottles and white pills on a yellow table (demo photo)", caption: "The dispensary" },
    { url: `${IMG}/clinic-2.jpg`, alt: "A wooden mortar with corked vials and yellow flowers (demo photo)", caption: "From the plant" },
    { url: `${IMG}/clinic-3.jpg`, alt: "White tablets in a clear glass jar, from above (demo photo)", caption: "Tablets" },
    { url: `${IMG}/clinic-4.jpg`, alt: "Corked vials of dried herbs and yellow flowers on a yellow table (demo photo)", caption: "Remedies" },
  ],
  showHealthTips: true,
  inquiries: [
    {
      name: "Siddharth Kulkarni",
      phone: "2000000371",
      email: "siddharth.k@example.com",
      daysAgo: 0,
      preferredInDays: 2,
      preferredTime: "evening",
      clinic: 0,
      message: "Allergic cold every morning for two years. I use a nasal spray from my ENT doctor. Would like a first consultation.",
      status: "new",
    },
    {
      name: "Pooja Deshpande",
      phone: "2000000372",
      daysAgo: 1,
      preferredInDays: 3,
      preferredTime: "morning",
      clinic: 1,
      message: "Follow-up for my son's tonsillitis. Is the Warje clinic open on Wednesday morning?",
      status: "new",
    },
    {
      name: "Farhan Qureshi",
      phone: "2000000373",
      email: "farhan.q@example.com",
      daysAgo: 4,
      preferredTime: "evening",
      clinic: 0,
      message: "Psoriasis on the elbows for some years; my dermatologist's reports are with me.",
      status: "contacted",
    },
    {
      name: "Lata Bhosale",
      phone: "2000000374",
      daysAgo: 9,
      preferredInDays: -1,
      preferredTime: "morning",
      clinic: 0,
      message: "Follow-up, four weeks after the first visit, for acidity.",
      status: "booked",
    },
    {
      name: "Ankit Jain",
      phone: "2000000375",
      daysAgo: 18,
      preferredTime: "any",
      message: "Do you see patients online from Nagpur for follow-ups?",
      status: "closed",
    },
  ],
  portfolioTemplateId: "t17",
};
