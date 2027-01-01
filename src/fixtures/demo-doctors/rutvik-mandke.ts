import { demoPhotos } from "@/lib/demo-photos";
import type { DemoDoctor } from "./types";

/**
 * Dr. Rutvik Mandke — FICTIONAL dermatologist in Magarpatta, Pune. Demo doctor
 * for doctor design "Terra" (slot t8, dermatologists' design 3). Not a real
 * person, clinic or registration. The portrait is Unsplash stock, the other
 * photos Pexels stock (public/templates/specialty/CREDITS.md); the name on
 * the scrubs in clinic-4 and small labels in clinic-1 and clinic-3 are blurred.
 */

const IMG = demoPhotos("rutvik-mandke");

export const RUTVIK_MANDKE: DemoDoctor = {
  key: "rutvik-mandke",
  subdomain: "drrutvikmandke",
  firstName: "Rutvik",
  lastName: "Mandke",
  gender: "male",
  photo: { url: `${IMG}/portrait-square.jpg`, alt: "Dr. Rutvik Mandke, dermatologist in Magarpatta, Pune (demo photo)" },
  languages: ["English", "Hindi", "Marathi"],
  practiceSinceYear: 2017,
  city: { slug: "pune", name: "Pune", state: "Maharashtra" },
  council: { slug: "maharashtra-medical-council", name: "Maharashtra Medical Council" },
  registration: { number: "DEMO-2012-11407", year: 2012 },
  qualifications: [
    { degree: { slug: "mbbs", name: "MBBS" }, institute: "Government Medical College, Nagpur", year: 2012 },
    { degree: { slug: "md", name: "MD" }, specialization: "Dermatology, Venereology and Leprosy", institute: "B. J. Government Medical College, Pune", year: 2016 },
  ],
  practitionerType: "consultant",
  primarySpecialty: { slug: "dermatologist", name: "Dermatologist", plural: "Dermatologists" },
  secondarySpecialties: [],
  services: [
    { name: "Skin consultation", description: "The problem examined in good light, explained in plain words, and a routine written down for you to follow at home." },
    { name: "Hair fall and scalp clinic", description: "A scalp check with a trichoscope, blood tests only when they are needed, and a plan for hair fall, thinning or dandruff." },
    { name: "Acne care for teens and adults", description: "Acne and the marks it leaves, treated step by step, with a plan you can keep up with around school, college or work." },
    { name: "Men's skin care", description: "Razor bumps, beard-area infections, oily skin and early hair thinning, looked at the same way as any other skin problem." },
    { name: "Pigmentation and tanning", description: "The cause of dark patches found first; then creams, daily sun protection and, where suitable, peels." },
    { name: "Eczema, psoriasis and allergy care", description: "Long-term care for itchy and scaly skin, and patch tests to find what the skin reacts to." },
    { name: "Fungal infection care", description: "Ringworm and other fungal infections of the skin, groin and nails, treated for long enough that they do not come back." },
    { name: "Minor skin procedures", description: "Warts, skin tags, corns and small cysts removed in the procedure room under local anaesthesia." },
    { name: "Nail care", description: "Fungal nails, ingrown toenails and painful nail folds, examined and treated." },
  ],
  conditionsTreated: [
    "Acne",
    "Acne scars",
    "Razor bumps",
    "Ringworm (tinea)",
    "Psoriasis",
    "Eczema",
    "Melasma",
    "Tanning",
    "Vitiligo",
    "Warts",
    "Corns",
    "Hair fall in men",
    "Patchy hair loss (alopecia areata)",
    "Dandruff",
    "Beard area infection",
    "Fungal nails",
    "Ingrown toenail",
  ],
  clinics: [
    {
      name: "Mandke Skin and Hair Clinic",
      type: "own_clinic",
      addressLine1: "Office 204, Second floor, Cosmos Plaza, Magarpatta Road",
      addressLine2: "Next to the Magarpatta city gate",
      area: { slug: "magarpatta", name: "Magarpatta" },
      pincode: "411028",
      geo: { lat: 18.5146, lng: 73.9262 },
      phone: "2000000171",
      timings: [1, 2, 3, 4, 5, 6].map((day) => ({
        day,
        slots:
          day === 6
            ? [{ open: "09:30", close: "14:00" }]
            : day === 3
              ? [{ open: "17:30", close: "21:00" }]
              : [
                  { open: "10:00", close: "13:30" },
                  { open: "17:30", close: "21:00" },
                ],
      })),
      appointmentNote: "Scalp checks and procedures by appointment. Please bring earlier prescriptions and the products you use.",
      fee: 600,
      showFee: true,
    },
    {
      name: "Mandke Skin Clinic, Deccan",
      type: "own_clinic",
      addressLine1: "Ground floor, Sai Prasad Building, Fergusson College Road",
      area: { slug: "deccan", name: "Deccan" },
      pincode: "411004",
      geo: { lat: 18.5196, lng: 73.8413 },
      phone: "2000000172",
      timings: [
        { day: 3, slots: [{ open: "10:00", close: "13:00" }] },
        { day: 0, slots: [{ open: "10:00", close: "13:00" }] },
      ],
      appointmentNote: "Wednesday and Sunday mornings only, by appointment.",
      fee: 600,
      showFee: true,
    },
  ],
  mobile: "2000000171",
  whatsapp: "2000000171",
  email: "desk@mandkeskinclinic.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Mandke+Skin+and+Hair+Clinic+Magarpatta",
    instagram: "https://www.instagram.com/",
  },
  shortBio: "Dermatologist in Magarpatta and Deccan, Pune, caring for skin, hair and nail problems in teenagers and adults since 2017.",
  fullBio:
    "<p>Dr. Rutvik Mandke is a <strong>dermatologist</strong> with an MD in Dermatology, Venereology and Leprosy from B. J. Government Medical College, Pune. He sees teenagers and adults with acne, hair fall, fungal infections, psoriasis and pigmentation at his clinics in Magarpatta and Deccan.</p>" +
    "<p>Many of his patients are students and young working people, and many are men who put off a visit for years. He keeps plans short and practical: what to apply, when and for how long, written down, with a date to review how it is going.</p>" +
    "<ul><li>Hair fall and scalp problems</li><li>Acne and acne marks</li><li>Fungal infections</li><li>Men's skin and beard-area problems</li></ul>",
  awards: [
    { title: "Poster prize, state dermatology conference", awardingBody: "IADVL Maharashtra", year: 2016 },
    { title: "Volunteer recognition, free skin camps", awardingBody: "Hadapsar citizens' forum", year: 2022 },
  ],
  memberships: [
    { name: "Indian Association of Dermatologists, Venereologists and Leprologists (IADVL)", since: 2016 },
    { name: "Association of Cutaneous Surgeons of India (ACSI)", since: 2019 },
  ],
  interests: ["Road cycling", "Street photography", "Chess", "Cooking for friends"],
  interestsPhoto: {
    url: `${IMG}/beyond.jpg`,
    alt: "A road bicycle resting by a green hill road (demo photo)",
    caption: "Halfway up, catching my breath",
  },
  interestsStory: {
    title: "Sunday mornings on the hill road",
    body: [
      "Most Sundays I leave home at half past five, before the city wakes up, and ride out towards the hills with three friends from medical college.",
      "The climb is slow. On the steep bends I am usually the last of the four, and I have made peace with that. The point is to keep turning the pedals and to get to the top, not to get there first.",
      "There is no phone signal for a good part of the road, which suits me very well. By the time we are back for breakfast, the week has sorted itself out in my head.",
      "On other days I walk around the old city with a camera, play far too much online chess, and cook biryani for anyone who will come over to eat it.",
      "Skin care turns out to be a lot like a long climb: small, steady effort, done every day, gets you further than one hard push.",
    ].join("\n\n"),
  },
  gallery: [
    { url: `${IMG}/clinic-1.jpg`, alt: "A scalp check with a lighted magnifier (demo photo)", caption: "Scalp check" },
    { url: `${IMG}/clinic-2.jpg`, alt: "A patient talking through her skin in front of a mirror (demo photo)", caption: "Consultation" },
    { url: `${IMG}/clinic-3.jpg`, alt: "A skin treatment under a magnifying lamp (demo photo)", caption: "Treatment room" },
    { url: `${IMG}/clinic-4.jpg`, alt: "A procedure on the scalp under a head lamp (demo photo)", caption: "Procedure room" },
  ],
  showHealthTips: true,
  inquiries: [
    {
      name: "Aditya Kulkarni",
      phone: "2000000291",
      email: "aditya.k@example.com",
      daysAgo: 0,
      preferredInDays: 1,
      preferredTime: "evening",
      clinic: 0,
      message: "Hair thinning at the crown for about a year. I am 27. Would like a scalp check after office hours.",
      status: "new",
    },
    {
      name: "Sana Shaikh",
      phone: "2000000292",
      daysAgo: 1,
      preferredInDays: 4,
      preferredTime: "morning",
      clinic: 1,
      message: "Itchy red ring-shaped patches on my waist that keep coming back. Can I come to Deccan on Sunday?",
      status: "new",
    },
    {
      name: "Omkar Patil",
      phone: "2000000293",
      email: "omkar.p@example.com",
      daysAgo: 3,
      preferredTime: "afternoon",
      clinic: 0,
      message: "My son is 16 and has acne on his face and back. He has exams next month. Please suggest a Saturday slot.",
      status: "contacted",
    },
    {
      name: "Farhan Qureshi",
      phone: "2000000294",
      daysAgo: 6,
      preferredInDays: -2,
      preferredTime: "evening",
      clinic: 0,
      message: "Painful bumps in the beard area after shaving. They leave dark marks.",
      status: "booked",
    },
    {
      name: "Meera Joshi",
      phone: "2000000295",
      daysAgo: 13,
      preferredTime: "any",
      message: "Thick, yellow toenail on my big toe for some months. Is this a fungal infection?",
      status: "closed",
    },
  ],
  portfolioTemplateId: "t8",
};
