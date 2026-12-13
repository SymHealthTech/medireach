import { demoPhotos } from "@/lib/demo-photos";
import type { DemoDoctor } from "./types";

/**
 * Dr. Anirudh Bapat — FICTIONAL homoeopathic physician in Kondhwa and
 * Shivajinagar, Pune. Demo doctor for doctor design "Cobalt" (slot t15,
 * homoeopathic doctors' design 1). Not a real person, clinic or
 * registration. Photos are Pexels / Unsplash stock (public/templates/specialty/CREDITS.md).
 */

const IMG = demoPhotos("anirudh-bapat");

export const ANIRUDH_BAPAT: DemoDoctor = {
  key: "anirudh-bapat",
  subdomain: "dranirudhbapat",
  firstName: "Anirudh",
  lastName: "Bapat",
  gender: "male",
  photo: { url: `${IMG}/portrait-square.jpg`, alt: "Dr. Anirudh Bapat, homoeopathic physician in Kondhwa, Pune (demo photo)" },
  languages: ["English", "Hindi", "Marathi"],
  practiceSinceYear: 2016,
  city: { slug: "pune", name: "Pune", state: "Maharashtra" },
  council: { slug: "maharashtra-council-of-homoeopathy", name: "Maharashtra Council of Homoeopathy" },
  registration: { number: "DEMO-H-2016-47215", year: 2016 },
  qualifications: [
    { degree: { slug: "bhms", name: "BHMS" }, institute: "Bharati Vidyapeeth Homoeopathic Medical College, Pune", year: 2015 },
    { degree: { slug: "md-homoeopathy", name: "MD (Homoeopathy)" }, specialization: "Materia Medica", institute: "Dr. D. Y. Patil Homoeopathic Medical College, Pimpri, Pune", year: 2019 },
  ],
  practitionerType: "consultant",
  systemOfMedicine: "homeopathy",
  primarySpecialty: { slug: "homoeopathic-doctor", name: "Homoeopathic Doctor", plural: "Homoeopathic Doctors" },
  secondarySpecialties: [],
  services: [
    { name: "First homoeopathic consultation", description: "Your complaint and your whole history, taken in detail and written down. About an hour." },
    { name: "Follow-up consultation", description: "Every two to six weeks, to see what has changed and review the medicine." },
    { name: "Online consultation", description: "A video consultation, for follow-ups and for patients who cannot come to the clinic." },
    { name: "Care for colds, coughs and fevers", description: "Seen the same day where possible, with clear advice on when to go to a hospital." },
    { name: "Children's homoeopathy", description: "Recurrent colds, allergies, poor appetite and skin problems, alongside the child's paediatrician and vaccinations." },
    { name: "Skin and hair care", description: "Eczema, psoriasis, acne, warts and hair fall, followed up with photos you take at home." },
    { name: "Allergy and sinus care", description: "Allergic colds, sinusitis and asthma, alongside your inhalers and other medicines." },
    { name: "Women's health", description: "Irregular periods, PCOS and menopause, with your gynaecologist's reports." },
    { name: "Joint and back pain care", description: "Arthritis, back and neck pain, with advice on movement and posture." },
    { name: "Stress, sleep and migraine care", description: "A detailed history of the pattern, with a headache and sleep diary to keep." },
    { name: "Biochemic tissue salts", description: "The twelve tissue salts, prescribed where they suit you." },
    { name: "Diet and lifestyle advice", description: "Simple changes to food, sleep and routine, written down for you." },
  ],
  conditionsTreated: [
    "Eczema and dermatitis",
    "Psoriasis",
    "Acne",
    "Hair fall and dandruff",
    "Warts",
    "Allergic rhinitis and sinusitis",
    "Asthma, alongside your inhalers",
    "Acidity and IBS",
    "PCOS and irregular periods",
    "Recurrent colds in children",
    "Bed-wetting in children",
    "Joint pain and arthritis",
    "Migraine",
    "Anxiety and poor sleep",
  ],
  clinics: [
    {
      name: "Bapat Homoeopathy Clinic",
      type: "own_clinic",
      addressLine1: "Shop 4, Shree Heights, NIBM Road",
      addressLine2: "Opposite Kondhwa Khurd post office",
      area: { slug: "kondhwa", name: "Kondhwa" },
      pincode: "411048",
      geo: { lat: 18.4776, lng: 73.8913 },
      phone: "2000000189",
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
      name: "Bapat Homoeopathy, Shivajinagar",
      type: "own_clinic",
      addressLine1: "First floor, Sai Chambers, Jangli Maharaj Road",
      area: { slug: "shivajinagar", name: "Shivajinagar" },
      pincode: "411005",
      geo: { lat: 18.5229, lng: 73.8445 },
      phone: "2000000190",
      timings: [1, 3, 5].map((day) => ({ day, slots: [{ open: "11:00", close: "14:00" }] })),
      appointmentNote: "Monday, Wednesday and Friday mornings, by appointment.",
      fee: 600,
      showFee: true,
    },
  ],
  mobile: "2000000189",
  whatsapp: "2000000189",
  email: "care@bapathomoeopathy.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Bapat+Homoeopathy+Kondhwa",
    instagram: "https://www.instagram.com/",
  },
  shortBio: "Homoeopathic physician in Kondhwa and Shivajinagar, Pune, with an MD in Materia Medica: skin, allergies, children's health and long-standing problems, since 2016.",
  fullBio:
    "<p>Dr. Anirudh Bapat is a <strong>homoeopathic physician</strong> with a BHMS from Bharati Vidyapeeth Homoeopathic Medical College, Pune, and an MD in Materia Medica from Dr. D. Y. Patil Homoeopathic Medical College. He sees children and adults for skin problems, allergies, digestion, women's health, joint pain, stress and sleep.</p>" +
    "<p>Every first consultation is a long one: he takes the whole history, writes it down and explains the medicine and how to take it. Patients are asked to keep seeing their other doctors, to keep taking what they prescribe, and to bring their reports to every visit.</p>" +
    "<ul><li>Materia Medica</li><li>Children's homoeopathy</li><li>Skin and allergies</li><li>Long-standing problems</li></ul>",
  awards: [{ title: "Prize for Materia Medica, final-year BHMS", awardingBody: "Bharati Vidyapeeth", year: 2015 }],
  memberships: [
    { name: "Homoeopathic Medical Association of India (HMAI)", since: 2016 },
    { name: "Indian Institute of Homoeopathic Physicians (IIHP)", since: 2019 },
  ],
  interests: ["Sunday cricket", "Marathi poetry", "Birdwatching at Pashan lake", "Teaching first-year students"],
  interestsPhoto: {
    url: `${IMG}/beyond.jpg`,
    alt: "A cricket bat and a red ball on the grass (demo photo)",
    caption: "Sunday mornings",
  },
  interestsStory: {
    title: "Sunday mornings on the maidan",
    body: [
      "I grew up in Camp, two lanes from my grandfather's dispensary. He kept the medicines in rows of little brown bottles behind a glass counter, and on Saturday afternoons I was allowed to fill the globule tins and write the labels in my neatest handwriting.",
      "On Sundays a group of us, doctors, a few teachers and one retired umpire who still takes it very seriously, play tennis-ball cricket on a ground near Kondhwa. I bowl slow off-spin and argue about every lbw.",
      "In the evenings I read Marathi poetry, mostly Kusumagraj and Bahinabai, often out loud and usually to people who did not ask for it.",
      "When the winter birds come to Pashan lake I go early in the morning with an old pair of binoculars. I am not very good at telling the warblers apart, but it is the quietest hour of my week.",
    ].join("\n\n"),
  },
  gallery: [
    { url: `${IMG}/clinic-1.jpg`, alt: "Glass vials and a dropper bottle with cork stoppers (demo photo)", caption: "Remedies" },
    { url: `${IMG}/clinic-2.jpg`, alt: "Amber glass bottles on a marble table (demo photo)", caption: "The dispensary" },
    { url: `${IMG}/clinic-3.jpg`, alt: "Frosted and amber bottles with corked vials on a yellow table (demo photo)", caption: "Dilutions" },
    { url: `${IMG}/clinic-4.jpg`, alt: "An amber dropper bottle with small flowers and pills on a yellow table (demo photo)", caption: "Medicines" },
  ],
  showHealthTips: true,
  inquiries: [
    {
      name: "Sana Qureshi",
      phone: "2000000361",
      email: "sana.q@example.com",
      daysAgo: 0,
      preferredInDays: 2,
      preferredTime: "evening",
      clinic: 0,
      message: "My son is 6 and gets a cold every few weeks, with a cough at night. His paediatrician is following up; can we also see you?",
      status: "new",
    },
    {
      name: "Rohit Deshmukh",
      phone: "2000000362",
      daysAgo: 1,
      preferredInDays: 3,
      preferredTime: "morning",
      clinic: 1,
      message: "Eczema on both hands for two years. Is the Shivajinagar clinic open on Wednesday morning?",
      status: "new",
    },
    {
      name: "Priya Nair",
      phone: "2000000363",
      email: "priya.nair@example.com",
      daysAgo: 4,
      preferredTime: "evening",
      clinic: 0,
      message: "Migraines about twice a month. I take tablets from my neurologist when they come. Would like a first consultation.",
      status: "contacted",
    },
    {
      name: "Farhan Ansari",
      phone: "2000000364",
      daysAgo: 9,
      preferredInDays: -1,
      preferredTime: "morning",
      clinic: 0,
      message: "Follow-up for my allergic cold, four weeks after the first visit.",
      status: "booked",
    },
    {
      name: "Neha Kulkarni",
      phone: "2000000365",
      daysAgo: 18,
      preferredTime: "any",
      message: "Do you have online consultations for patients in Mumbai?",
      status: "closed",
    },
  ],
  portfolioTemplateId: "t15",
};
