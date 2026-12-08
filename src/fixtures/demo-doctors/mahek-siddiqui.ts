import { demoPhotos } from "@/lib/demo-photos";
import type { DemoDoctor } from "./types";

/**
 * Dr. Mahek Siddiqui — FICTIONAL dermatologist in Viman Nagar, Pune. Demo
 * doctor for doctor design "Blush" (slot t7, dermatologists' design 2). Not a
 * real person, clinic or registration. The portrait is Unsplash stock, the
 * other photos Pexels stock (public/templates/specialty/CREDITS.md); the
 * brand name on the scalp camera in clinic-1 is blurred.
 */

const IMG = demoPhotos("mahek-siddiqui");

export const MAHEK_SIDDIQUI: DemoDoctor = {
  key: "mahek-siddiqui",
  subdomain: "drmaheksiddiqui",
  firstName: "Mahek",
  lastName: "Siddiqui",
  gender: "female",
  photo: { url: `${IMG}/portrait-square.jpg`, alt: "Dr. Mahek Siddiqui, dermatologist in Viman Nagar, Pune (demo photo)" },
  languages: ["English", "Hindi", "Urdu", "Marathi"],
  practiceSinceYear: 2016,
  city: { slug: "pune", name: "Pune", state: "Maharashtra" },
  council: { slug: "maharashtra-medical-council", name: "Maharashtra Medical Council" },
  registration: { number: "DEMO-2011-08342", year: 2011 },
  qualifications: [
    { degree: { slug: "mbbs", name: "MBBS" }, institute: "Government Medical College, Aurangabad", year: 2011 },
    { degree: { slug: "md", name: "MD" }, specialization: "Dermatology, Venereology and Leprosy", institute: "Seth G. S. Medical College and KEM Hospital, Mumbai", year: 2015 },
  ],
  practitionerType: "consultant",
  primarySpecialty: { slug: "dermatologist", name: "Dermatologist", plural: "Dermatologists" },
  secondarySpecialties: [],
  services: [
    { name: "Skin consultation", description: "A careful look at the problem, a clear explanation of what it is, and a routine written down for you to follow at home." },
    { name: "Acne and PCOS-related skin care", description: "Acne, oily skin and unwanted hair growth linked to hormones, treated together with your gynaecologist where needed." },
    { name: "Pigmentation, tanning and melasma", description: "The cause of the patches is found first; then creams, daily sun protection and, where suitable, peels." },
    { name: "Hair fall and scalp clinic", description: "A scalp check with a trichoscope, blood tests only when needed, and a plan for hair fall, dandruff or thinning." },
    { name: "Children's skin care", description: "Eczema, birthmarks, warts and rashes in babies and children, with gentle treatment and advice for parents." },
    { name: "Eczema and allergy care", description: "Long-term care for eczema and hives, and patch tests to find what your skin reacts to." },
    { name: "Minor skin procedures", description: "Removal of warts, skin tags and milia by electrocautery or under local anaesthesia, in the procedure room." },
    { name: "Chemical peels", description: "Peels for acne, pigmentation and dull skin, after a skin check and a test patch." },
    { name: "Scar and keloid care", description: "Acne scars and raised scars treated in planned sittings, with a realistic idea of what can change." },
    { name: "Nail care", description: "Fungal nails, nail psoriasis and painful nail folds, examined and treated." },
  ],
  conditionsTreated: [
    "Acne",
    "PCOS-related acne",
    "Rosacea",
    "Melasma",
    "Tanning",
    "Dark circles",
    "Eczema",
    "Seborrhoeic dermatitis",
    "Hives (urticaria)",
    "Lichen planus",
    "Keloids",
    "Scabies",
    "Warts",
    "Hair fall in women",
    "Dandruff",
    "Thinning hair",
    "Nail psoriasis",
    "Paronychia (nail fold infection)",
  ],
  clinics: [
    {
      name: "Siddiqui Skin and Hair Clinic",
      type: "own_clinic",
      addressLine1: "First floor, Rosewood Arcade, Datta Mandir Road",
      addressLine2: "Opposite the Viman Nagar bus stop",
      area: { slug: "viman-nagar", name: "Viman Nagar" },
      pincode: "411014",
      geo: { lat: 18.5679, lng: 73.9143 },
      phone: "2000000161",
      timings: [1, 2, 3, 4, 5, 6].map((day) => ({
        day,
        slots:
          day === 6
            ? [{ open: "10:00", close: "15:00" }]
            : day === 4
              ? [{ open: "18:00", close: "21:00" }]
              : [
                  { open: "11:00", close: "14:00" },
                  { open: "18:00", close: "21:00" },
                ],
      })),
      appointmentNote: "Scalp checks and procedures by appointment. Please bring the creams and medicines you use.",
      fee: 700,
      showFee: true,
    },
    {
      name: "Siddiqui Skin Clinic, Kharadi",
      type: "own_clinic",
      addressLine1: "Shop 7, Ground floor, Riverside Square, Kharadi Bypass Road",
      area: { slug: "kharadi", name: "Kharadi" },
      pincode: "411014",
      geo: { lat: 18.5515, lng: 73.9409 },
      phone: "2000000162",
      timings: [
        { day: 4, slots: [{ open: "11:00", close: "14:00" }] },
        { day: 0, slots: [{ open: "10:00", close: "13:00" }] },
      ],
      appointmentNote: "Thursday mornings and Sunday mornings only, by appointment.",
      fee: 700,
      showFee: true,
    },
  ],
  mobile: "2000000161",
  whatsapp: "2000000161",
  email: "desk@siddiquiskinclinic.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Siddiqui+Skin+and+Hair+Clinic+Viman+Nagar",
    instagram: "https://www.instagram.com/",
  },
  shortBio: "Dermatologist in Viman Nagar and Kharadi, Pune, caring for skin, hair and nail problems in women, men and children since 2016.",
  fullBio:
    "<p>Dr. Mahek Siddiqui is a <strong>dermatologist</strong> with an MD in Dermatology, Venereology and Leprosy from Mumbai. She sees women, men and children with acne, pigmentation, eczema, hair fall and nail problems at her clinics in Viman Nagar and Kharadi.</p>" +
    "<p>Many of her patients are women with hormone-related acne, hair fall or pigmentation, and she works with their gynaecologists when a problem has more than one cause. Every routine is written down, with what to apply, in what order and for how long, so that it is easy to follow at home.</p>" +
    "<ul><li>Acne and PCOS-related skin care</li><li>Pigmentation and melasma</li><li>Hair fall in women</li><li>Children's skin problems</li></ul>",
  awards: [
    { title: "Young dermatologist paper prize, regional conference", awardingBody: "IADVL Maharashtra", year: 2015 },
    { title: "Recognition for school skin-health talks", awardingBody: "Viman Nagar residents' association", year: 2023 },
  ],
  memberships: [
    { name: "Indian Association of Dermatologists, Venereologists and Leprologists (IADVL)", since: 2015 },
    { name: "Indian Society of Pediatric Dermatology", since: 2019 },
  ],
  interests: ["Pottery", "Kathak", "Urdu poetry", "Terrace gardening"],
  interestsPhoto: {
    url: `${IMG}/beyond.jpg`,
    alt: "A potter's hands shaping a clay pot on a wheel (demo photo)",
    caption: "My teacher's hands, still steadier than mine",
  },
  interestsStory: {
    title: "What a potter's wheel taught me about patience",
    body: [
      "Three years ago a patient's father, a potter in Kumbharwada, invited me to try his wheel. My first pot collapsed in about four seconds. So did the next eleven.",
      "He laughed and gave me the advice he gives every beginner: keep your hands still and let the wheel do the work. I have gone back almost every Sunday since, and my pots now stand up, mostly.",
      "The wheel is the one place where I cannot check my phone. Wet clay on both hands, a slow turn, and an hour passes without my noticing.",
      "On other days I practise Kathak, which I learnt as a girl in Lucknow and picked up again after my residency, and I read Urdu poetry with a cup of tea on the terrace, among more chilli plants than one family needs.",
      "Clay and skin have more in common than I expected: both need gentle, steady hands and time. Pushing harder rarely helps either.",
    ].join("\n\n"),
  },
  gallery: [
    { url: `${IMG}/clinic-1.jpg`, alt: "A scalp check with a handheld scalp camera (demo photo)", caption: "Scalp check" },
    { url: `${IMG}/clinic-2.jpg`, alt: "A skin treatment in a clinic treatment room under a magnifying lamp (demo photo)", caption: "Treatment room" },
    { url: `${IMG}/clinic-3.jpg`, alt: "A gloved hand holding a fine treatment pen near a patient's face (demo photo)", caption: "Procedure room" },
    { url: `${IMG}/clinic-4.jpg`, alt: "The face being cleansed before a skin treatment (demo photo)", caption: "Before a peel" },
    { url: `${IMG}/clinic-5.jpg`, alt: "A patient lying back while a gloved hand prepares her forehead (demo photo)", caption: "Preparing for a procedure" },
  ],
  showHealthTips: true,
  inquiries: [
    {
      name: "Ayesha Khan",
      phone: "2000000281",
      email: "ayesha.k@example.com",
      daysAgo: 0,
      preferredInDays: 1,
      preferredTime: "evening",
      clinic: 0,
      message: "Pimples on my chin and jaw that get worse before periods. My gynaecologist mentioned PCOS. Would like a consultation.",
      status: "new",
    },
    {
      name: "Neha Bhosale",
      phone: "2000000282",
      daysAgo: 1,
      preferredInDays: 3,
      preferredTime: "morning",
      clinic: 1,
      message: "Hair fall for four months, mostly at the parting. Can I come to the Kharadi clinic on Thursday?",
      status: "new",
    },
    {
      name: "Sameer Pathan",
      phone: "2000000283",
      email: "sameer.p@example.com",
      daysAgo: 2,
      preferredTime: "afternoon",
      clinic: 0,
      message: "My son, 6 years old, has dry itchy patches behind his knees. Please suggest a time on Saturday.",
      status: "contacted",
    },
    {
      name: "Priyanka Jadhav",
      phone: "2000000284",
      daysAgo: 5,
      preferredInDays: -1,
      preferredTime: "evening",
      clinic: 0,
      message: "Dark patches on my cheeks after my second pregnancy. Is treatment safe while breastfeeding?",
      status: "booked",
    },
    {
      name: "Imran Shaikh",
      phone: "2000000285",
      daysAgo: 12,
      preferredTime: "any",
      message: "Painful swelling around a fingernail for a week. Should I come in or is there something I can do at home?",
      status: "closed",
    },
  ],
  portfolioTemplateId: "t7",
};
