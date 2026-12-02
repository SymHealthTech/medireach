import { demoPhotos } from "@/lib/demo-photos";
import type { DemoClinic } from "./types";

const P = demoPhotos("aabha-clinic");

/**
 * FICTIONAL demo skin clinic for the Velvet design (skin clinics, Design 2):
 * a single-doctor clinic, so the design shows its one-doctor layout. Every
 * name, number, registration and address is made up; phone numbers are
 * +91 20000 0xxxx, which no real number can be. Photos: Pexels
 * (demo-photos/aabha-clinic/CREDITS.md).
 *
 * The treatments are written the way a dermatologist would write them in
 * the dashboard (photo, name and a few paragraphs). NMC: no promises of
 * results, no before/after photos, no superlatives.
 */
export const AABHA_CLINIC: DemoClinic = {
  key: "aabha-clinic",
  subdomain: "aabhaclinic",
  siteTemplateId: "t6",
  themeKey: "skin",
  name: "Aabha Skin Clinic",
  category: { slug: "skin", name: "Skin Clinic", plural: "Skin Clinics" },
  tagline: "Clear answers for your skin, hair and nails",
  shortDescription: "A dermatology clinic in Kalyani Nagar, Pune: acne, pigmentation, hair loss, skin analysis, laser toning, Hydrafacial and LED therapy.",
  about: [
    "Aabha is a dermatology clinic in Kalyani Nagar run by Dr. Anjali Rao since 2017. It is a small clinic on purpose: one doctor, unhurried consultations, and the same person seeing you at every follow-up, so nothing about your skin has to be explained twice.",
    "Every plan starts with a skin analysis. Your skin or scalp is examined under magnification and photographed, the products you use are reviewed, and the treatment is written down with the number of sessions, the gap between them, the cost and the aftercare.",
    "Procedures such as laser toning, microneedling, peels and Hydrafacial are done by Dr. Rao in the clinic's procedure room. Consultations are by appointment, and evening slots are kept for working patients.",
  ],
  yearStarted: 2017,
  languages: ["English", "Hindi", "Marathi", "Kannada"],
  logo: { url: `${P}/logo.jpg`, alt: "Aabha Skin Clinic logo" },
  cover: { url: `${P}/cover.jpg`, alt: "A facial treatment at Aabha Skin Clinic" },
  address: {
    line1: "Shop 4, Ground floor, Indigo Heights",
    line2: "Lane 7",
    area: { slug: "kalyani-nagar", name: "Kalyani Nagar" },
    city: { slug: "pune", name: "Pune", state: "Maharashtra" },
    pincode: "411006",
    landmark: "Opposite the Kalyani Nagar garden",
    parkingNote: "Two-wheeler parking in front; cars on Lane 7.",
  },
  geo: { lat: 18.5468, lng: 73.9033 },
  phones: ["2000000801"],
  whatsapp: "2000000801",
  email: "hello@aabhaclinic.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Aabha+Skin+Clinic+Kalyani+Nagar",
    instagram: "https://www.instagram.com/",
  },
  is24x7: false,
  timings: [
    ...[1, 2, 3, 4, 5].map((day) => ({
      day,
      slots: [
        { open: "11:00", close: "14:00" },
        { open: "17:30", close: "21:00" },
      ],
    })),
    { day: 6, slots: [{ open: "10:00", close: "16:00" }] },
  ],
  appointmentNote: "By appointment. Evening slots till 9 pm on weekdays; Saturdays for procedures and long consultations.",
  services: [
    {
      group: "Skin",
      name: "Acne",
      description: "Active acne, blackheads and painful pimples treated with medicines, skin care and peels, with a plan that changes as the skin settles.",
    },
    { group: "Skin", name: "Acne scars", description: "Microneedling, peels and lasers for the dips and marks acne leaves, after active acne is under control." },
    { group: "Skin", name: "Pigmentation", description: "Melasma, sun spots and dark patches diagnosed by type, then treated with creams, peels or laser toning." },
    { group: "Skin", name: "Dull and dry skin", description: "A routine built around your skin type, with medi-facials or Hydrafacial where they help." },
    { group: "Skin", name: "Rashes and allergies", description: "Eczema, hives and contact allergies, with patch testing when the cause is unclear." },
    { group: "Hair", name: "Hair loss", description: "Scalp check under a trichoscope, blood tests when needed, medicines and scalp therapies." },
    { group: "Hair", name: "Dandruff", description: "Treatment for flaky, itchy or oily scalp and seborrhoeic dermatitis." },
    { group: "Nails", name: "Nail problems", description: "Fungal infections, brittle, discoloured or ingrown nails." },
    { group: "Procedures", name: "Laser toning", description: "Q-switched Nd:YAG laser sessions for pigmentation and uneven tone." },
    { group: "Procedures", name: "Hydrafacial", description: "Cleansing, exfoliation and hydration with a water-based device, with no downtime." },
    { group: "Procedures", name: "LED light therapy", description: "Blue and red light sessions alongside acne and skin care plans." },
    { group: "Procedures", name: "Microneedling", description: "For acne scars and enlarged pores, alone or with PRP." },
  ],
  facilities: [
    { name: "Skin analysis", description: "Dermatoscope and camera to see the skin and scalp up close; photos are kept in your record." },
    { name: "Procedure room", description: "A separate room for lasers, peels and facials." },
    { name: "Evening appointments", description: "Consultations till 9 pm on weekdays." },
    { name: "Step-free entrance", description: "Ground-floor clinic with no steps at the door." },
  ],
  equipment: [
    { name: "Q-switched Nd:YAG laser" },
    { name: "Digital dermatoscope" },
    { name: "Trichoscope" },
    { name: "Hydra-dermabrasion device" },
    { name: "LED light therapy panel" },
    { name: "Microneedling pen" },
  ],
  doctors: [
    {
      name: "Dr. Anjali Rao",
      specialty: "Consultant Dermatologist",
      qualifications: "MBBS, MD (Dermatology, Venereology and Leprosy), Fellowship in Aesthetic Dermatology",
      role: "Founder",
      photo: { url: `${P}/doctor-1.jpg`, alt: "Dr. Anjali Rao, consultant dermatologist" },
    },
  ],
  awards: [
    { title: "Registered clinic", awardingBody: "Pune Municipal Corporation", year: 2017 },
    { title: "Biomedical waste management authorisation", awardingBody: "Maharashtra Pollution Control Board", year: 2025 },
  ],
  registration: { authority: "Pune Municipal Corporation", number: "DEMO-PMC-2017-0846" },
  insurance: { cashless: false, providers: [] },
  procedures: [
    {
      name: "Skin analysis",
      photo: { url: `${P}/skin-analysis.jpg`, alt: "A dermatologist looking at a magnified skin photo on a tablet" },
      description: [
        "Most skin problems look alike at first glance. Dark patches can be melasma, marks left by acne or a reaction to a cream; hair fall can come from stress, low iron, thyroid problems or inherited thinning. Treating the wrong cause wastes time and money, so every new patient at Aabha starts with a skin analysis.",
        "Dr. Rao examines the skin or scalp under a dermatoscope, which magnifies the surface and the layers just beneath it. Photos are taken in the same light and position, so later visits can be compared with this one. She also asks about the products you use, your medicines, your periods if relevant, and your family history.",
        "Please come with a clean face if possible, and bring the creams, serums and shampoos you use, or photos of their labels. The analysis takes about 30 minutes and is part of your first consultation.",
        "At the end you get a written plan: what the doctor thinks the cause is, what to use at home, and whether a procedure would help, with how many sessions and what each costs.",
      ].join("\n\n"),
    },
    {
      name: "Laser toning for pigmentation",
      photo: { url: `${P}/laser-toning.jpg`, alt: "A laser session in a bright treatment room" },
      description: [
        "Laser toning uses a Q-switched Nd:YAG laser at low energy, passed over the skin many times, to break up excess pigment gradually. It is used for melasma, uneven tone and some kinds of dark marks, usually together with sunscreen and a prescribed cream.",
        "Before the session your eyes are covered with protective goggles. The laser feels like warm snaps on the skin and takes 15 to 20 minutes for the face. There is no need to take the day off: the skin may look a little pink for an hour or two.",
        "Sessions are usually two to three weeks apart, and most plans need six to eight. Change is gradual. Pigmentation can return with sun exposure, heat and hormonal changes, so daily sunscreen and occasional maintenance sessions are part of the plan.",
        "Laser toning is not started on tanned or irritated skin, or while you are using certain medicines. Tell the doctor about everything you take.",
      ].join("\n\n"),
    },
    {
      name: "Acne and acne scar care",
      photo: { url: `${P}/acne-care.jpg`, alt: "A microneedling procedure on the cheek" },
      description: [
        "Acne is treated in two stages. First, active acne: medicines applied to the skin, sometimes tablets, a simple routine and, where useful, salicylic peels or LED light therapy. New pimples have to settle before anything is done for scars.",
        "Then, the marks and scars. Red and brown marks fade with time, sun protection and the right creams. True scars, the small dips in the skin, may soften with microneedling: a pen with fine sterile needles makes tiny channels that prompt the skin to lay down new collagen over the following weeks.",
        "Microneedling is done after a numbing cream. The skin looks pink, like mild sunburn, for a day or two. Sessions are about four weeks apart, usually four to six in all. How much scars improve depends on their type and depth, which is discussed at the consultation.",
        "Please do not squeeze pimples or use steroid creams bought over the counter: both can leave more marks behind.",
      ].join("\n\n"),
    },
    {
      name: "Hydrafacial",
      photo: { url: `${P}/hydrafacial.jpg`, alt: "A Hydrafacial handpiece used on the neck" },
      description: [
        "A Hydrafacial cleans, exfoliates and hydrates the skin with a water-based device that also gently clears blocked pores. It suits dull, congested or dehydrated skin, and is often used between peel or laser sessions or before an event.",
        "The session takes about 45 minutes: a skin check, cleansing, exfoliation, pore clearing with gentle suction, then a serum chosen for your skin, such as hydration, oil control or brightening, and sunscreen to finish. There is no downtime and you can wear make-up the next day.",
        "Because it is done in a clinic, the facial can be adjusted for acne-prone or sensitive skin, or if you use prescribed creams that make salon facials sting. Once a month is enough for most people.",
      ].join("\n\n"),
    },
    {
      name: "LED light therapy",
      photo: { url: `${P}/led-therapy.jpg`, alt: "An LED light therapy session on the face" },
      description: [
        "LED therapy shines light of particular colours onto the skin. Blue light is used alongside acne treatment, and red light alongside care for sensitive or recovering skin, for example after a peel.",
        "You lie back with eye protection while the panel sits a few centimetres from your face for about 20 minutes. It is painless, there is no heat and no downtime.",
        "LED therapy is a support, not a treatment on its own: it is added to a plan that already includes the right medicines and skin care. Sessions are usually once or twice a week for a few weeks.",
      ].join("\n\n"),
    },
    {
      name: "Hair loss and scalp care",
      photo: { url: `${P}/hair-scalp.jpg`, alt: "A scalp serum applied to the hair roots with a dropper" },
      description: [
        "Losing 50 to 100 hairs a day is normal. A wider parting, a thinner ponytail or a receding hairline is worth a check, because hair loss has many causes and each is treated differently.",
        "At the consultation the scalp is examined under a trichoscope, which shows the thickness of the hairs and the health of the roots. Blood tests for iron, vitamin levels and thyroid may be suggested. Treatment can include medicines, scalp solutions, nutrition advice and, for suitable patients, microneedling or PRP for the scalp.",
        "Dandruff and itchy or oily scalp are treated too, since a scalp that stays inflamed can add to hair fall.",
        "Hair grows slowly, so plans are reviewed every two to three months. Response varies from person to person.",
      ].join("\n\n"),
    },
  ],
  gallery: [
    { url: `${P}/procedure-room.jpg`, alt: "The procedure room at Aabha Skin Clinic", caption: "Procedure room" },
    { url: `${P}/laser.jpg`, alt: "The Nd:YAG laser used for laser toning", caption: "Laser" },
  ],
  inquiries: [
    {
      name: "Sneha Patil",
      phone: "2000000831",
      daysAgo: 0,
      preferredInDays: 1,
      preferredTime: "evening",
      doctor: "Dr. Anjali Rao",
      message: "Melasma on both cheeks, would like to know about laser toning.",
      status: "new",
    },
    { name: "Karan Mehta", phone: "2000000832", daysAgo: 1, preferredTime: "evening", message: "Acne on the forehead and back for six months.", status: "new" },
    {
      name: "Ritu Agarwal",
      phone: "2000000833",
      email: "ritu.a@example.com",
      daysAgo: 4,
      preferredInDays: 6,
      message: "Hydrafacial before my sister's wedding next month. Is one session enough?",
      status: "contacted",
    },
    { name: "Pallavi Desai", phone: "2000000834", daysAgo: 8, doctor: "Dr. Anjali Rao", message: "Hair fall follow-up with blood reports.", status: "booked" },
  ],
};
