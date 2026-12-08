import { demoPhotos } from "@/lib/demo-photos";
import type { DemoDoctor } from "./types";

/**
 * Dr. Rohan Mehendale — FICTIONAL dentist and prosthodontist in Baner, Pune.
 * Demo doctor for doctor design "Mint" (slot t11, dentists' design 3). Not a
 * real person, clinic or registration. All photos are Pexels stock
 * (public/templates/specialty/CREDITS.md); the name embroidered on the tunic
 * in the portrait is painted out, and brand names in clinic-1/clinic-2 blurred.
 */

const IMG = demoPhotos("rohan-mehendale");

export const ROHAN_MEHENDALE: DemoDoctor = {
  key: "rohan-mehendale",
  subdomain: "drrohanmehendale",
  firstName: "Rohan",
  lastName: "Mehendale",
  gender: "male",
  photo: { url: `${IMG}/portrait-square.jpg`, alt: "Dr. Rohan Mehendale, dentist and prosthodontist in Baner, Pune (demo photo)" },
  languages: ["English", "Marathi", "Hindi"],
  practiceSinceYear: 2013,
  city: { slug: "pune", name: "Pune", state: "Maharashtra" },
  council: { slug: "maharashtra-state-dental-council", name: "Maharashtra State Dental Council" },
  registration: { number: "DEMO-2009-03381", year: 2009 },
  qualifications: [
    { degree: { slug: "bds", name: "BDS" }, institute: "Government Dental College and Hospital, Nagpur", year: 2009 },
    { degree: { slug: "mds", name: "MDS" }, specialization: "Prosthodontics and Crown and Bridge", institute: "Bharati Vidyapeeth Dental College and Hospital, Pune", year: 2013 },
  ],
  practitionerType: "consultant",
  systemOfMedicine: "dental",
  primarySpecialty: { slug: "dentist", name: "Dentist", plural: "Dentists" },
  secondarySpecialties: [{ slug: "prosthodontist", name: "Prosthodontist", plural: "Prosthodontists" }],
  services: [
    { name: "Dental check-up and cleaning", description: "Teeth, gums and bite checked, tartar removed and the teeth polished, with X-rays only when they are needed." },
    { name: "Tooth-coloured fillings", description: "Decay cleaned out and the tooth rebuilt with a filling that matches its shade." },
    { name: "Root canal treatment", description: "The infected or inflamed pulp removed and the canals cleaned and sealed, under local anaesthesia, usually followed by a crown." },
    { name: "Crowns and bridges", description: "A crown to cover and protect a weak or broken tooth, or a bridge to fill a gap using the teeth either side, made in metal-free ceramic or metal-ceramic." },
    { name: "Dental implants", description: "A small post placed in the jawbone to hold a crown, a bridge or a denture, planned on an X-ray or 3D scan." },
    { name: "Complete and partial dentures", description: "Removable dentures for one, several or all missing teeth, made to fit and adjusted at review visits." },
    { name: "Implant-supported dentures", description: "A denture that clips onto two or more implants, so it stays in place while eating and speaking." },
    { name: "Veneers and smile design", description: "Thin ceramic shells for chipped, worn or discoloured front teeth, planned on photos and a trial smile first." },
    { name: "Night guards for teeth grinding", description: "A thin, made-to-fit guard worn at night to protect the teeth from grinding and clenching." },
    { name: "Wisdom tooth removal", description: "Wisdom teeth that are stuck, decayed or keep the gum swollen taken out under local anaesthesia." },
  ],
  conditionsTreated: [
    "Missing teeth",
    "Loose or ill-fitting dentures",
    "Broken or chipped teeth",
    "Worn teeth",
    "Tooth decay",
    "Toothache",
    "Sensitive teeth",
    "Discoloured teeth",
    "Bleeding gums",
    "Receding gums",
    "Teeth grinding",
    "Jaw pain and clicking",
    "Uneven bite",
    "Dry mouth",
    "Mouth ulcers",
    "Bad breath",
  ],
  clinics: [
    {
      name: "Mehendale Dental Studio",
      type: "own_clinic",
      addressLine1: "Office 104, First floor, Sai Krupa Plaza, Baner Road",
      addressLine2: "Opposite the Baner telephone exchange",
      area: { slug: "baner", name: "Baner" },
      pincode: "411045",
      geo: { lat: 18.559, lng: 73.7868 },
      phone: "2000000193",
      timings: [1, 2, 3, 4, 5, 6].map((day) => ({
        day,
        slots:
          day === 6
            ? [{ open: "09:30", close: "14:00" }]
            : [
                { open: "09:30", close: "13:30" },
                { open: "16:30", close: "20:30" },
              ],
      })),
      appointmentNote: "Implant and denture visits by appointment. Bring any old dentures and X-rays to the first visit.",
      fee: 600,
      showFee: true,
    },
    {
      name: "Mehendale Dental Studio, Bavdhan",
      type: "own_clinic",
      addressLine1: "Shop 3, Ground floor, Shubham Residency, Chandani Chowk Road",
      area: { slug: "bavdhan", name: "Bavdhan" },
      pincode: "411021",
      geo: { lat: 18.5122, lng: 73.7787 },
      phone: "2000000194",
      timings: [1, 3, 5].map((day) => ({ day, slots: [{ open: "17:00", close: "20:30" }] })),
      appointmentNote: "Monday, Wednesday and Friday evenings, by appointment.",
      fee: 600,
      showFee: true,
    },
  ],
  mobile: "2000000193",
  whatsapp: "2000000193",
  email: "hello@mehendaledental.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Mehendale+Dental+Studio+Baner",
    instagram: "https://www.instagram.com/",
  },
  shortBio: "Dentist and prosthodontist in Baner and Bavdhan, Pune, for crowns, implants, dentures and everyday family dental care since 2013.",
  fullBio:
    "<p>Dr. Rohan Mehendale is a <strong>dentist and prosthodontist</strong> with an MDS in Prosthodontics and Crown and Bridge from Bharati Vidyapeeth Dental College and Hospital, Pune. Much of his work is rebuilding and replacing teeth: crowns, bridges, implants and dentures that look natural and are comfortable to eat with.</p>" +
    "<p>He also looks after the everyday dental care of families in Baner and Bavdhan. Every plan is explained on the patient's own X-rays and photos, with the choices side by side, the number of visits and the cost of each, before anything starts.</p>" +
    "<ul><li>Crowns and bridges</li><li>Implants</li><li>Dentures</li><li>Check-ups and cleaning</li></ul>",
  awards: [{ title: "Table clinic prize, state prosthodontics conference", awardingBody: "Indian Prosthodontic Society, Maharashtra branch", year: 2012 }],
  memberships: [
    { name: "Indian Dental Association (IDA)", since: 2009 },
    { name: "Indian Prosthodontic Society", since: 2011 },
  ],
  interests: ["Cycling", "Photography", "Marathi theatre", "Growing chillies on the balcony"],
  interestsPhoto: {
    url: `${IMG}/beyond.jpg`,
    alt: "A cyclist riding up an empty mountain road at sunset (demo photo)",
    caption: "Sunday mornings on the bike",
  },
  interestsStory: {
    title: "Sixty kilometres before breakfast",
    body: [
      "Most Sundays I am on the bike by six, riding out past Pashan towards the hills with a small group of friends from Baner.",
      "I started cycling after a back strain from long hours bent over the chair. It fixed the back and gave me something I did not expect: three quiet hours a week with no phone.",
      "The climbs taught me patience, which turns out to be useful when a denture needs a fourth small adjustment before it feels right.",
      "When I am not riding I take photographs, mostly of old wadas in the city, and go to Marathi plays at Balgandharva whenever my wife can get tickets.",
    ].join("\n\n"),
  },
  gallery: [
    { url: `${IMG}/clinic-1.jpg`, alt: "The dental chair and stool in a white treatment room (demo photo)", caption: "Treatment room" },
    { url: `${IMG}/clinic-2.jpg`, alt: "A crown being designed on a computer screen (demo photo)", caption: "Designing a crown" },
    { url: `${IMG}/clinic-3.jpg`, alt: "Artificial teeth being shaped by hand in a dental lab (demo photo)", caption: "In the lab" },
    { url: `${IMG}/clinic-4.jpg`, alt: "Dental models of crowns and a full set of teeth (demo photo)", caption: "Models we explain with" },
  ],
  showHealthTips: true,
  inquiries: [
    {
      name: "Prakash Joshi",
      phone: "2000000321",
      email: "prakash.j@example.com",
      daysAgo: 0,
      preferredInDays: 2,
      preferredTime: "morning",
      clinic: 0,
      message: "My father's lower denture keeps coming loose when he eats. Would implants help, and how many visits would it take?",
      status: "new",
    },
    {
      name: "Neha Kulkarni",
      phone: "2000000322",
      daysAgo: 1,
      preferredInDays: 3,
      preferredTime: "evening",
      clinic: 1,
      message: "A front tooth chipped last week. Can it be fixed with a crown or a veneer?",
      status: "new",
    },
    {
      name: "Sameer Patwardhan",
      phone: "2000000323",
      email: "sameer.p@example.com",
      daysAgo: 3,
      preferredTime: "evening",
      clinic: 0,
      message: "I have a gap where a back tooth was taken out two years ago. I would like to know my options.",
      status: "contacted",
    },
    {
      name: "Anita Deshmukh",
      phone: "2000000324",
      daysAgo: 8,
      preferredInDays: -1,
      preferredTime: "afternoon",
      clinic: 0,
      message: "Review after my crown was fitted. It feels slightly high when I bite.",
      status: "booked",
    },
    {
      name: "Vikram Shinde",
      phone: "2000000325",
      daysAgo: 16,
      preferredTime: "any",
      message: "Do you make night guards? I grind my teeth and my jaw aches in the morning.",
      status: "closed",
    },
  ],
  portfolioTemplateId: "t11",
};
