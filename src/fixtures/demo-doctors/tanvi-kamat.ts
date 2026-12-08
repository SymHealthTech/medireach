import { demoPhotos } from "@/lib/demo-photos";
import type { DemoDoctor } from "./types";

/**
 * Dr. Tanvi Kamat — FICTIONAL dentist and orthodontist in Model Colony, Pune.
 * Demo doctor for doctor design "Coral" (slot t10, dentists' design 2). Not a
 * real person, clinic or registration. All photos are Pexels stock
 * (public/templates/specialty/CREDITS.md); the sign behind the portrait is
 * painted over and the names and labels in it and clinic-1/clinic-3 blurred.
 */

const IMG = demoPhotos("tanvi-kamat");

export const TANVI_KAMAT: DemoDoctor = {
  key: "tanvi-kamat",
  subdomain: "drtanvikamat",
  firstName: "Tanvi",
  lastName: "Kamat",
  gender: "female",
  photo: { url: `${IMG}/portrait-square.jpg`, alt: "Dr. Tanvi Kamat, dentist and orthodontist in Model Colony, Pune (demo photo)" },
  languages: ["English", "Marathi", "Hindi", "Kannada"],
  practiceSinceYear: 2014,
  city: { slug: "pune", name: "Pune", state: "Maharashtra" },
  council: { slug: "maharashtra-state-dental-council", name: "Maharashtra State Dental Council" },
  registration: { number: "DEMO-2010-05172", year: 2010 },
  qualifications: [
    { degree: { slug: "bds", name: "BDS" }, institute: "Goa Dental College and Hospital, Bambolim", year: 2010 },
    { degree: { slug: "mds", name: "MDS" }, specialization: "Orthodontics and Dentofacial Orthopaedics", institute: "Dr. D. Y. Patil Dental College and Hospital, Pune", year: 2014 },
  ],
  practitionerType: "consultant",
  systemOfMedicine: "dental",
  primarySpecialty: { slug: "dentist", name: "Dentist", plural: "Dentists" },
  secondarySpecialties: [{ slug: "orthodontist", name: "Orthodontist", plural: "Orthodontists" }],
  services: [
    { name: "Braces (metal and tooth-coloured)", description: "Fixed braces to straighten crooked or crowded teeth and correct the bite, adjusted every few weeks until the teeth are in place." },
    { name: "Clear aligners", description: "A series of clear, removable trays that move the teeth a little at a time, for adults and teenagers who prefer not to have braces." },
    { name: "Retainers", description: "A fixed wire or a removable retainer after braces or aligners, so the teeth stay where they were moved to." },
    { name: "Dental check-up and cleaning", description: "Teeth, gums and bite checked, tartar removed and the teeth polished, with X-rays only when they are needed." },
    { name: "Children's dentistry and early orthodontic check", description: "Check-ups for milk teeth and a look at how the jaws are growing, from about age 7, to see early whether braces may be needed later." },
    { name: "Tooth-coloured fillings", description: "Decay cleaned out and the tooth rebuilt with a filling that matches its shade." },
    { name: "Root canal treatment", description: "The infected or inflamed pulp removed, the canals cleaned and sealed, usually in one or two visits, under local anaesthesia." },
    { name: "Dentures", description: "Full or partial dentures for missing teeth, made to fit and adjusted at review visits." },
    { name: "Wisdom tooth removal", description: "Wisdom teeth that are stuck, decayed or keep the gum swollen taken out under local anaesthesia." },
    { name: "Teeth whitening", description: "Stains lightened in the clinic or with trays made for home use, after a check that the teeth and gums are healthy." },
  ],
  conditionsTreated: [
    "Crooked teeth",
    "Crowded teeth",
    "Gaps between teeth",
    "Overbite and underbite",
    "Jaw pain and clicking",
    "Teeth grinding",
    "Tooth decay",
    "Toothache",
    "Sensitive teeth",
    "Broken or chipped teeth",
    "Bleeding gums",
    "Gum disease",
    "Mouth ulcers",
    "Dry mouth",
  ],
  clinics: [
    {
      name: "Kamat Dental and Braces Clinic",
      type: "own_clinic",
      addressLine1: "Second floor, Shree Niwas, Lane 3",
      addressLine2: "Near the Chittaranjan Vatika garden",
      area: { slug: "model-colony", name: "Model Colony" },
      pincode: "411016",
      geo: { lat: 18.5293, lng: 73.837 },
      phone: "2000000191",
      timings: [1, 2, 3, 4, 5, 6].map((day) => ({
        day,
        slots:
          day === 6
            ? [{ open: "10:00", close: "14:00" }]
            : [
                { open: "10:00", close: "13:30" },
                { open: "17:00", close: "20:30" },
              ],
      })),
      appointmentNote: "Braces and aligner adjustments by appointment. School-going children can be seen on Saturday mornings.",
      fee: 500,
      showFee: true,
    },
    {
      name: "Kamat Dental, Sahakar Nagar",
      type: "own_clinic",
      addressLine1: "Shop 7, Ground floor, Parvati Heights, Sahakar Nagar No. 2",
      area: { slug: "sahakar-nagar", name: "Sahakar Nagar" },
      pincode: "411009",
      geo: { lat: 18.4847, lng: 73.8494 },
      phone: "2000000192",
      timings: [2, 4].map((day) => ({ day, slots: [{ open: "17:30", close: "20:30" }] })),
      appointmentNote: "Tuesday and Thursday evenings only, by appointment.",
      fee: 500,
      showFee: true,
    },
  ],
  mobile: "2000000191",
  whatsapp: "2000000191",
  email: "hello@kamatdental.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Kamat+Dental+and+Braces+Clinic+Model+Colony",
    instagram: "https://www.instagram.com/",
  },
  shortBio: "Dentist and orthodontist in Model Colony and Sahakar Nagar, Pune, for braces, clear aligners and family dental care since 2014.",
  fullBio:
    "<p>Dr. Tanvi Kamat is a <strong>dentist and orthodontist</strong> with an MDS in Orthodontics and Dentofacial Orthopaedics from Dr. D. Y. Patil Dental College and Hospital, Pune. Most of her work is straightening teeth and correcting the bite, with braces or clear aligners, for children, teenagers and adults.</p>" +
    "<p>Alongside braces she looks after the everyday care of whole families, from a child's first check-up to dentures. Before any treatment she shows the plan on the patient's own photos and X-rays, with how long it may take and what it costs.</p>" +
    "<ul><li>Braces and clear aligners</li><li>Early checks for children</li><li>Check-ups and cleaning</li><li>Fillings and root canals</li></ul>",
  awards: [{ title: "Poster prize, national orthodontic postgraduate convention", awardingBody: "Indian Orthodontic Society", year: 2013 }],
  memberships: [
    { name: "Indian Dental Association (IDA)", since: 2010 },
    { name: "Indian Orthodontic Society", since: 2012 },
  ],
  interests: ["Pottery", "Konkani cooking", "Morning walks on the hill", "Reading to my niece"],
  interestsPhoto: {
    url: `${IMG}/beyond.jpg`,
    alt: "Hands shaping a clay bowl on a potter's wheel (demo photo)",
    caption: "Saturday afternoons at the wheel",
  },
  interestsStory: {
    title: "Clay on Saturday afternoons",
    body: [
      "Five years ago a patient's mother told me about a pottery class near Pashan, and I have gone almost every Saturday since.",
      "Most of what I make is lopsided. A bowl collapses if you push too hard or too fast, which is exactly how teeth behave with braces: small, steady pressure, and patience.",
      "The cupboard at home is full of mugs that do not quite stand straight. My family uses them anyway, which I take as a kindness.",
      "On weekday mornings I walk up the hill behind the university before the clinic opens, and on Sundays I cook the Konkani food I grew up with in Goa, usually far too much of it.",
    ].join("\n\n"),
  },
  gallery: [
    { url: `${IMG}/clinic-1.jpg`, alt: "The treatment room with the dental chair and a desk (demo photo)", caption: "Treatment room" },
    { url: `${IMG}/clinic-2.jpg`, alt: "A patient's teeth being checked with a mirror and probe (demo photo)", caption: "Check-up" },
    { url: `${IMG}/clinic-3.jpg`, alt: "A dentist at the chair beside a patient, with the X-ray screen behind (demo photo)", caption: "At the chair" },
    { url: `${IMG}/clinic-4.jpg`, alt: "The dental chair in a bright room (demo photo)", caption: "The chair" },
  ],
  showHealthTips: true,
  inquiries: [
    {
      name: "Sneha Patil",
      phone: "2000000311",
      email: "sneha.p@example.com",
      daysAgo: 0,
      preferredInDays: 2,
      preferredTime: "evening",
      clinic: 0,
      message: "My son is 11 and his upper front teeth stick out. Can you check whether he needs braces?",
      status: "new",
    },
    {
      name: "Arjun Mehta",
      phone: "2000000312",
      daysAgo: 1,
      preferredInDays: 4,
      preferredTime: "evening",
      clinic: 1,
      message: "I am 29 and would like to know if clear aligners would work for my crowded lower teeth, and roughly how long it takes.",
      status: "new",
    },
    {
      name: "Meera Joshi",
      phone: "2000000313",
      email: "meera.j@example.com",
      daysAgo: 4,
      preferredTime: "morning",
      clinic: 0,
      message: "A filling came out of a back tooth yesterday. It is a bit sensitive to cold.",
      status: "contacted",
    },
    {
      name: "Rahul Gokhale",
      phone: "2000000314",
      daysAgo: 7,
      preferredInDays: -2,
      preferredTime: "afternoon",
      clinic: 0,
      message: "Retainer check after my braces came off last year. It feels a little loose.",
      status: "booked",
    },
    {
      name: "Shobha Kulkarni",
      phone: "2000000315",
      daysAgo: 15,
      preferredTime: "any",
      message: "My mother's dentures hurt when she eats. Can they be adjusted?",
      status: "closed",
    },
  ],
  portfolioTemplateId: "t10",
};
