import { demoPhotos } from "@/lib/demo-photos";
import type { DemoDoctor } from "./types";

/**
 * Dr. Kabir Sequeira — FICTIONAL dentist in Wanowrie, Pune. Demo doctor for
 * doctor design "Zest" (slot t9, dentists' design 1). Not a real person,
 * clinic or registration. The portrait is Unsplash stock, the other photos
 * Pexels stock (public/templates/specialty/CREDITS.md); badges and labels in
 * clinic-1, clinic-2 and beyond are blurred.
 */

const IMG = demoPhotos("kabir-sequeira");

export const KABIR_SEQUEIRA: DemoDoctor = {
  key: "kabir-sequeira",
  subdomain: "drkabirsequeira",
  firstName: "Kabir",
  lastName: "Sequeira",
  gender: "male",
  photo: { url: `${IMG}/portrait-square.jpg`, alt: "Dr. Kabir Sequeira, dentist in Wanowrie, Pune (demo photo)" },
  languages: ["English", "Hindi", "Marathi", "Konkani"],
  practiceSinceYear: 2015,
  city: { slug: "pune", name: "Pune", state: "Maharashtra" },
  council: { slug: "maharashtra-state-dental-council", name: "Maharashtra State Dental Council" },
  registration: { number: "DEMO-2011-08216", year: 2011 },
  qualifications: [
    { degree: { slug: "bds", name: "BDS" }, institute: "Government Dental College and Hospital, Mumbai", year: 2011 },
    { degree: { slug: "mds", name: "MDS" }, specialization: "Conservative Dentistry and Endodontics", institute: "Bharati Vidyapeeth Dental College and Hospital, Pune", year: 2015 },
  ],
  practitionerType: "consultant",
  systemOfMedicine: "dental",
  primarySpecialty: { slug: "dentist", name: "Dentist", plural: "Dentists" },
  secondarySpecialties: [{ slug: "endodontist", name: "Endodontist", plural: "Endodontists" }],
  services: [
    { name: "Dental check-up and X-rays", description: "Teeth, gums and bite checked, with digital X-rays when they are needed, and a written note of anything that needs care." },
    { name: "Scaling and polishing", description: "Hardened deposits (tartar) removed from above and below the gum line, then the teeth polished smooth." },
    { name: "Tooth-coloured fillings", description: "Decay cleaned out and the tooth rebuilt with a filling that matches its shade." },
    { name: "Root canal treatment", description: "The infected or inflamed pulp removed, the canals cleaned and sealed, usually in one or two visits, under local anaesthesia." },
    { name: "Crowns and bridges", description: "A cap to protect a weak or root-canal-treated tooth, or a bridge fixed to the teeth beside a gap." },
    { name: "Dental implants", description: "A titanium post placed in the jaw to hold a new tooth, after X-rays and a check that there is enough bone." },
    { name: "Clear aligners and braces", description: "Crooked or crowded teeth moved into place with clear trays or fixed braces, with check-ups along the way." },
    { name: "Wisdom tooth removal", description: "Wisdom teeth that are stuck, decayed or keep the gum swollen taken out under local anaesthesia." },
    { name: "Children's dentistry", description: "First check-ups, fluoride varnish, sealants for back teeth, and fillings for milk teeth, at a pace a child can manage." },
    { name: "Gum treatment", description: "Deep cleaning for bleeding and swollen gums, and a plan to keep them healthy at home." },
    { name: "Teeth whitening", description: "Stains lightened in the clinic or with trays made for home use, after a check that the teeth and gums are healthy." },
  ],
  conditionsTreated: [
    "Tooth decay",
    "Toothache",
    "Sensitive teeth",
    "Broken or chipped teeth",
    "Stained teeth",
    "Wisdom tooth pain",
    "Missing teeth",
    "Bleeding gums",
    "Gum disease",
    "Crooked teeth",
    "Gaps between teeth",
    "Teeth grinding",
    "Mouth ulcers",
    "Bad breath",
  ],
  clinics: [
    {
      name: "Sequeira Dental Studio",
      type: "own_clinic",
      addressLine1: "Shop 3, Ground floor, Rosewood Arcade, Jagtap Chowk",
      addressLine2: "Opposite the Wanowrie bus stop",
      area: { slug: "wanowrie", name: "Wanowrie" },
      pincode: "411040",
      geo: { lat: 18.4896, lng: 73.901 },
      phone: "2000000181",
      timings: [1, 2, 3, 4, 5, 6].map((day) => ({
        day,
        slots:
          day === 6
            ? [{ open: "10:00", close: "15:00" }]
            : day === 4
              ? [{ open: "17:00", close: "21:00" }]
              : [
                  { open: "10:00", close: "14:00" },
                  { open: "17:00", close: "21:00" },
                ],
      })),
      appointmentNote: "Root canals and implants by appointment. In pain? Call and the clinic will fit you in the same day if it can.",
      fee: 400,
      showFee: true,
    },
    {
      name: "Sequeira Dental Studio, Camp",
      type: "own_clinic",
      addressLine1: "First floor, Lakeview Chambers, East Street",
      area: { slug: "camp", name: "Camp" },
      pincode: "411001",
      geo: { lat: 18.5167, lng: 73.8792 },
      phone: "2000000182",
      timings: [
        { day: 4, slots: [{ open: "10:00", close: "13:00" }] },
        { day: 0, slots: [{ open: "10:00", close: "13:00" }] },
      ],
      appointmentNote: "Thursday and Sunday mornings only, by appointment.",
      fee: 400,
      showFee: true,
    },
  ],
  mobile: "2000000181",
  whatsapp: "2000000181",
  email: "hello@sequeiradental.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Sequeira+Dental+Studio+Wanowrie",
    instagram: "https://www.instagram.com/",
  },
  shortBio: "Dentist in Wanowrie and Camp, Pune, for check-ups, fillings, root canals and children's teeth since 2015.",
  fullBio:
    "<p>Dr. Kabir Sequeira is a <strong>dentist</strong> with an MDS in Conservative Dentistry and Endodontics from Bharati Vidyapeeth Dental College and Hospital, Pune. Most of his work is saving teeth: fillings, root canal treatment and crowns, along with regular check-ups and cleaning for families.</p>" +
    "<p>He explains every option with its cost and number of visits before starting, uses digital X-rays only when they are needed, and keeps the first visit for children short and friendly so that they come back without fear.</p>" +
    "<ul><li>Root canal treatment</li><li>Fillings and crowns</li><li>Children's check-ups</li><li>Gum care and cleaning</li></ul>",
  awards: [
    { title: "First prize, case presentation in conservative dentistry", awardingBody: "State postgraduate dental convention", year: 2014 },
    { title: "Volunteer recognition, school dental check-up camps", awardingBody: "Wanowrie residents' association", year: 2023 },
  ],
  memberships: [
    { name: "Indian Dental Association (IDA)", since: 2011 },
    { name: "Indian Endodontic Society", since: 2014 },
  ],
  interests: ["Badminton", "Goan cooking", "Old Hindi film songs", "Chess with my nephews"],
  interestsPhoto: {
    url: `${IMG}/beyond.jpg`,
    alt: "A shuttlecock resting on a badminton racket (demo photo)",
    caption: "Sunday doubles, half past six",
  },
  interestsStory: {
    title: "Doubles at half past six",
    body: [
      "Every Sunday morning I play badminton with the same three friends, at a court near the lake, before the sun gets too strong.",
      "We have played together for almost ten years. Nobody keeps a tally of who won the most games, which is probably why we are still friends.",
      "Badminton is a game of small, quick movements and of watching closely, which is not so different from my work. A good rally, like a good root canal, is mostly patience.",
      "On other days I cook the Goan food my grandmother made, xacuti and sorpotel for anyone who will come over, and listen to old Hindi film songs far too loudly while I do it.",
      "I also lose regularly at chess to my two nephews, who are nine and eleven and have no mercy.",
    ].join("\n\n"),
  },
  gallery: [
    { url: `${IMG}/clinic-1.jpg`, alt: "Dentists going over an X-ray with a patient in the chair (demo photo)", caption: "X-ray review" },
    { url: `${IMG}/clinic-2.jpg`, alt: "Matching the shade of a tooth-coloured filling (demo photo)", caption: "Shade matching" },
    { url: `${IMG}/clinic-3.jpg`, alt: "A young girl having her teeth checked (demo photo)", caption: "Children's check-up" },
    { url: `${IMG}/clinic-4.jpg`, alt: "A dental X-ray on the chair-side screen (demo photo)", caption: "Digital X-ray" },
  ],
  showHealthTips: true,
  inquiries: [
    {
      name: "Rohan Deshmukh",
      phone: "2000000301",
      email: "rohan.d@example.com",
      daysAgo: 0,
      preferredInDays: 0,
      preferredTime: "evening",
      clinic: 0,
      message: "Sharp pain in a lower back tooth when I drink something cold, since last week. Can I come in this evening?",
      status: "new",
    },
    {
      name: "Ayesha Khan",
      phone: "2000000302",
      daysAgo: 1,
      preferredInDays: 3,
      preferredTime: "morning",
      clinic: 1,
      message: "My daughter is 5 and has a brown spot on a back tooth. Her first dental visit. Sunday morning at Camp?",
      status: "new",
    },
    {
      name: "Vikram Joshi",
      phone: "2000000303",
      email: "vikram.j@example.com",
      daysAgo: 3,
      preferredTime: "afternoon",
      clinic: 0,
      message: "I was told I need a root canal on an upper tooth. I would like to understand the options and the cost first.",
      status: "contacted",
    },
    {
      name: "Neha Kulkarni",
      phone: "2000000304",
      daysAgo: 6,
      preferredInDays: -2,
      preferredTime: "evening",
      clinic: 0,
      message: "Gums bleed when I brush and my last cleaning was two years ago.",
      status: "booked",
    },
    {
      name: "Francis D'Souza",
      phone: "2000000305",
      daysAgo: 12,
      preferredTime: "any",
      message: "Missing a back tooth for some years. Is an implant possible for me?",
      status: "closed",
    },
  ],
  portfolioTemplateId: "t9",
};
