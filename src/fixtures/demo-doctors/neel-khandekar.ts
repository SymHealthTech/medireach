import { demoPhotos } from "@/lib/demo-photos";
import type { DemoDoctor } from "./types";

/**
 * Dr. Neel Khandekar — FICTIONAL dermatologist in Aundh, Pune. Demo doctor
 * for doctor design "Lumen" (slot t6, dermatologists' design 1). Not a real
 * person, clinic or registration. Photos are Pexels stock
 * (public/templates/specialty/CREDITS.md); the brand mark on the stock
 * doctor's stethoscope and the name on the scrubs in clinic-1 are blurred.
 */

const IMG = demoPhotos("neel-khandekar");

export const NEEL_KHANDEKAR: DemoDoctor = {
  key: "neel-khandekar",
  subdomain: "drneelkhandekar",
  firstName: "Neel",
  lastName: "Khandekar",
  gender: "male",
  photo: { url: `${IMG}/portrait-square.jpg`, alt: "Dr. Neel Khandekar, dermatologist in Aundh, Pune (demo photo)" },
  languages: ["English", "Marathi", "Hindi"],
  practiceSinceYear: 2013,
  city: { slug: "pune", name: "Pune", state: "Maharashtra" },
  council: { slug: "maharashtra-medical-council", name: "Maharashtra Medical Council" },
  registration: { number: "DEMO-2008-06127", year: 2008 },
  qualifications: [
    { degree: { slug: "mbbs", name: "MBBS" }, institute: "B. J. Government Medical College, Pune", year: 2008 },
    { degree: { slug: "md", name: "MD" }, specialization: "Dermatology, Venereology and Leprosy", institute: "Grant Government Medical College, Mumbai", year: 2012 },
  ],
  practitionerType: "consultant",
  primarySpecialty: { slug: "dermatologist", name: "Dermatologist", plural: "Dermatologists" },
  secondarySpecialties: [],
  services: [
    { name: "Skin consultation", description: "Rashes, itching, pimples or a spot that worries you, examined closely in good light and explained in plain words." },
    { name: "Acne and acne scar care", description: "Treatment matched to the type of acne, with a routine you can keep, and scar treatment once the acne has settled." },
    { name: "Pigmentation and melasma", description: "The cause of the dark patches is found first; then creams, sun protection and, where suitable, peels." },
    { name: "Hair fall and scalp care", description: "A scalp and hair check, blood tests when needed, and a plan for hair fall, dandruff or patchy hair loss." },
    { name: "Eczema and psoriasis care", description: "Long-term care for flare-ups: what to apply, what to avoid, and regular reviews." },
    { name: "Skin allergy and patch testing", description: "Patch tests to find what your skin reacts to, such as metals, fragrances or hair dye." },
    { name: "Mole and skin growth checks", description: "Moles and new growths checked with a dermatoscope, with photos kept to compare at the next visit." },
    { name: "Minor skin procedures", description: "Removal of warts, skin tags and small cysts under local anaesthesia, in the clinic's procedure room." },
    { name: "Chemical peels", description: "Peels for acne, pigmentation and dull skin, after a skin check and a test patch." },
    { name: "Nail problems", description: "Fungal nails, ingrown toenails and brittle or discoloured nails." },
  ],
  conditionsTreated: [
    "Acne",
    "Acne scars",
    "Pigmentation",
    "Melasma",
    "Eczema",
    "Psoriasis",
    "Fungal infections",
    "Hives (urticaria)",
    "Vitiligo",
    "Warts",
    "Moles and skin tags",
    "Skin allergies",
    "Hair fall",
    "Dandruff",
    "Patchy hair loss (alopecia areata)",
    "Premature greying",
    "Nail fungus",
    "Ingrown toenails",
  ],
  clinics: [
    {
      name: "Khandekar Skin Clinic",
      type: "own_clinic",
      addressLine1: "Shop 4, Ground floor, Parihar Chowk Road",
      addressLine2: "Near the Aundh post office",
      area: { slug: "aundh", name: "Aundh" },
      pincode: "411007",
      geo: { lat: 18.5603, lng: 73.8077 },
      phone: "2000000151",
      timings: [1, 2, 3, 4, 5, 6].map((day) => ({
        day,
        slots: day === 6 ? [{ open: "10:00", close: "14:00" }] : [
          { open: "10:30", close: "13:30" },
          { open: "17:30", close: "20:30" },
        ],
      })),
      appointmentNote: "Patch tests and procedures by appointment. Bring the creams and medicines you use.",
      fee: 800,
      showFee: true,
    },
    {
      name: "Greenfield Hospital",
      type: "hospital_visiting",
      addressLine1: "Survey 21, Baner Road",
      area: { slug: "baner", name: "Baner" },
      pincode: "411045",
      geo: { lat: 18.559, lng: 73.7868 },
      phone: "2000000152",
      timings: [3, 5].map((day) => ({ day, slots: [{ open: "14:30", close: "16:30" }] })),
      appointmentNote: "Skin OPD on Wednesday and Friday afternoons, by appointment.",
      fee: 1000,
      showFee: true,
    },
  ],
  mobile: "2000000151",
  whatsapp: "2000000151",
  email: "desk@khandekarskinclinic.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Khandekar+Skin+Clinic+Aundh",
    instagram: "https://www.instagram.com/",
  },
  shortBio: "Dermatologist in Aundh, Pune, caring for skin, hair and nail problems in children and adults since 2013.",
  fullBio:
    "<p>Dr. Neel Khandekar is a <strong>dermatologist</strong> with an MD in Dermatology, Venereology and Leprosy from Mumbai. He sees children and adults with acne, pigmentation, eczema, psoriasis, hair fall and nail problems at his clinic in Aundh, and runs a skin OPD at Greenfield Hospital in Baner.</p>" +
    "<p>He likes to look closely before treating: skin and moles are checked with a dermatoscope, and photos are kept so that you can both see the change at the next visit. He writes down every routine, with what to apply, when and for how long.</p>" +
    "<ul><li>Acne and pigmentation</li><li>Eczema and psoriasis</li><li>Hair fall and scalp problems</li><li>Patch testing for skin allergies</li></ul>",
  awards: [
    { title: "Poster award, state dermatology conference", awardingBody: "IADVL Maharashtra", year: 2016 },
    { title: "Community skin camp recognition", awardingBody: "Aundh residents' health camp committee", year: 2022 },
  ],
  memberships: [
    { name: "Indian Association of Dermatologists, Venereologists and Leprologists (IADVL)", since: 2012 },
    { name: "Association of Cutaneous Surgeons of India", since: 2017 },
  ],
  interests: ["Himalayan treks", "Birdwatching", "Sunday cricket", "Marathi theatre"],
  interestsPhoto: {
    url: `${IMG}/beyond.jpg`,
    alt: "Trekkers walking up a misty Himalayan trail (demo photo)",
    caption: "On the trail, day four",
  },
  interestsStory: {
    title: "Learning to walk slowly in the Himalaya",
    body: [
      "My first trek was a disaster. I was a second-year resident, I had packed too much, and I tried to keep up with the guide's teenage nephew on the first climb. By the evening I had a headache, blistered heels and a lot of respect for the mountains.",
      "The guide gave me one piece of advice that night: walk so slowly that you can still talk. I have followed it ever since, on eleven treks in Uttarakhand, Himachal and Sikkim.",
      "Now I go once a year with my wife and two friends from medical college. We carry less, walk slower and stop to watch the birds. My notebook has more than ninety species in it, most of them seen while pretending to rest.",
      "Closer to home I play tennis-ball cricket with neighbours on Sunday mornings, always with a cap and sunscreen, and we try to catch one Marathi play a month.",
      "The mountains have taught me the same thing my patients do: skin and slopes both reward patience, and nothing good comes from rushing.",
    ].join("\n\n"),
  },
  gallery: [
    { url: `${IMG}/clinic-1.jpg`, alt: "A procedure on the scalp in a clinic procedure room (demo photo)", caption: "Procedure room" },
    { url: `${IMG}/clinic-2.jpg`, alt: "A skin treatment under a ring light (demo photo)", caption: "Treatment room" },
    { url: `${IMG}/clinic-3.jpg`, alt: "A light treatment on the face (demo photo)", caption: "Light treatment" },
    { url: `${IMG}/clinic-4.jpg`, alt: "A young man checking his hairline (demo photo)", caption: "Hair and scalp" },
    { url: `${IMG}/clinic-5.jpg`, alt: "Cream on the back of a hand (demo photo)", caption: "Testing a cream on the skin" },
  ],
  showHealthTips: true,
  inquiries: [
    {
      name: "Snehal Patwardhan",
      phone: "2000000261",
      email: "snehal.p@example.com",
      daysAgo: 0,
      preferredInDays: 1,
      preferredTime: "evening",
      clinic: 0,
      message: "Pimples on my cheeks and jaw for six months. I have tried two face washes. Would like a consultation.",
      status: "new",
    },
    {
      name: "Arjun Mehta",
      phone: "2000000262",
      daysAgo: 1,
      preferredInDays: 2,
      preferredTime: "morning",
      clinic: 0,
      message: "Hair fall for three months after a fever. Is a blood test needed before the visit?",
      status: "new",
    },
    {
      name: "Farida Shaikh",
      phone: "2000000263",
      email: "farida.s@example.com",
      daysAgo: 3,
      preferredTime: "afternoon",
      clinic: 1,
      message: "Itchy rash on my hands after using a new detergent. Can a patch test be done?",
      status: "contacted",
    },
    {
      name: "Rohit Kulkarni",
      phone: "2000000264",
      daysAgo: 6,
      preferredInDays: -2,
      preferredTime: "evening",
      clinic: 0,
      message: "A mole on my back has become darker. My wife wants it checked.",
      status: "booked",
    },
    {
      name: "Meera Joshi",
      phone: "2000000265",
      daysAgo: 14,
      preferredTime: "any",
      message: "Dark patches on the forehead after pregnancy. What treatment options are safe while breastfeeding?",
      status: "closed",
    },
  ],
  portfolioTemplateId: "t6",
};
