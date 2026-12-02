import { demoPhotos } from "@/lib/demo-photos";
import type { DemoClinic } from "./types";

const P = demoPhotos("kanti-clinic");

/**
 * FICTIONAL demo skin clinic for the Aura design (skin clinics, Design 3).
 * Every name, number, registration and address is made up; phone numbers are
 * +91 20000 0xxxx, which no real number can be. Photos: Pexels and Unsplash
 * (demo-photos/kanti-clinic/CREDITS.md).
 *
 * The treatment notes are written the way a dermatologist would write them
 * in the dashboard (photo, name and a few paragraphs). NMC: no promises of
 * results, no before/after photos, no superlatives.
 */
export const KANTI_CLINIC: DemoClinic = {
  key: "kanti-clinic",
  subdomain: "kanticlinic",
  siteTemplateId: "t7",
  themeKey: "skin",
  name: "Kanti Skin Clinic",
  category: { slug: "skin", name: "Skin Clinic", plural: "Skin Clinics" },
  tagline: "Friendly skin care for the whole family",
  shortDescription: "A family dermatology clinic in Kothrud, Pune: acne, eczema, pigmentation, hair and scalp problems, peels, lasers and skin checks for all ages.",
  about: [
    "Kanti opened in Kothrud in 2012 as a neighbourhood skin clinic, and that is still what it is: grandparents come for itchy skin and mole checks, parents for pigmentation and hair fall, and teenagers for acne, often in the same week.",
    "Dr. Ritika Kulkarni and Dr. Saurabh Patwardhan see every patient themselves. A first visit is a full consultation: the skin, hair or nails are examined closely, your routine and medicines are noted, and you leave with a written plan that says what to do at home and what, if anything, needs to be done at the clinic.",
    "Peels, laser hair reduction and other procedures are done in the clinic's procedure room by appointment. Children are seen on any day; Saturday mornings are kept for school and college students.",
  ],
  yearStarted: 2012,
  languages: ["Marathi", "Hindi", "English"],
  logo: { url: `${P}/logo.jpg`, alt: "Kanti Skin Clinic logo" },
  cover: { url: `${P}/cover.jpg`, alt: "A skin treatment at Kanti Skin Clinic" },
  address: {
    line1: "Second floor, Mrunmayee Plaza",
    line2: "Paud Road",
    area: { slug: "kothrud", name: "Kothrud" },
    city: { slug: "pune", name: "Pune", state: "Maharashtra" },
    pincode: "411038",
    landmark: "Near the Kothrud bus depot",
    parkingNote: "Basement parking for visitors; lift to the second floor.",
  },
  geo: { lat: 18.5074, lng: 73.8077 },
  phones: ["2000000901", "2000000902"],
  whatsapp: "2000000901",
  email: "namaste@kanticlinic.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Kanti+Skin+Clinic+Kothrud",
    facebook: "https://www.facebook.com/",
    instagram: "https://www.instagram.com/",
  },
  is24x7: false,
  timings: [
    ...[1, 2, 3, 4, 5].map((day) => ({
      day,
      slots: [
        { open: "10:00", close: "13:30" },
        { open: "17:00", close: "20:30" },
      ],
    })),
    { day: 6, slots: [{ open: "09:30", close: "14:00" }] },
  ],
  appointmentNote: "Walk-ins welcome in the morning; evenings by appointment. Saturday mornings are kept for students.",
  services: [
    { group: "Skin", name: "Acne in teens and adults", description: "Creams, tablets when needed and a simple routine, with peels for marks once the pimples settle." },
    { group: "Skin", name: "Eczema and dry, itchy skin", description: "For babies, children and adults: moisturising routines, medicines and help to find triggers." },
    { group: "Skin", name: "Pigmentation and dark patches", description: "Melasma, sun spots and marks, treated by type with sun protection, creams and peels." },
    { group: "Skin", name: "Fungal and skin infections", description: "Ringworm, scabies and other infections diagnosed and treated, with advice to stop them spreading at home." },
    { group: "Skin", name: "Moles and skin checks", description: "Moles and spots that change examined under a dermatoscope, with removal or a biopsy when needed." },
    { group: "Hair and scalp", name: "Hair fall", description: "Scalp check, blood tests when useful, medicines and scalp treatments." },
    { group: "Hair and scalp", name: "Dandruff and itchy scalp", description: "Treatment for flaking, itching and seborrhoeic dermatitis." },
    { group: "Hair and scalp", name: "Patchy hair loss", description: "Alopecia areata treated with creams and in-clinic injections." },
    { group: "Nails", name: "Nail infections", description: "Fungal nail infections and thick or discoloured nails." },
    { group: "Nails", name: "Ingrown toenails", description: "Care for painful ingrown nails, including a minor procedure when needed." },
    { group: "Procedures", name: "Chemical peels", description: "Salicylic, glycolic and lactic peels for acne, marks and dull skin." },
    { group: "Procedures", name: "Laser hair reduction", description: "Diode laser sessions for the face and body." },
    { group: "Procedures", name: "Wart, mole and skin tag removal", description: "Radiofrequency or cautery removal in the procedure room." },
    { group: "Procedures", name: "Care for ageing skin", description: "Sun protection, prescription creams and peels for fine lines and uneven tone." },
    { group: "Procedures", name: "Scalp treatments", description: "In-clinic scalp care alongside treatment for hair fall." },
  ],
  facilities: [
    { name: "Procedure room", description: "A separate room for peels, lasers and minor procedures." },
    { name: "Dermatoscope checks", description: "Moles and spots seen up close, with photos kept in your record." },
    { name: "Child-friendly waiting area", description: "Books and a corner for children while parents wait." },
    { name: "Lift and basement parking", description: "Easy access for older patients." },
  ],
  equipment: [{ name: "Diode laser" }, { name: "Digital dermatoscope" }, { name: "Radiofrequency cautery" }, { name: "Cryotherapy unit" }, { name: "Microneedling pen" }],
  doctors: [
    {
      name: "Dr. Ritika Kulkarni",
      specialty: "Consultant Dermatologist",
      qualifications: "MBBS, MD (Dermatology, Venereology and Leprosy)",
      role: "Founder",
      photo: { url: `${P}/doctor-1.jpg`, alt: "Dr. Ritika Kulkarni, consultant dermatologist" },
    },
    {
      name: "Dr. Saurabh Patwardhan",
      specialty: "Dermatologist",
      qualifications: "MBBS, DDVL, Fellowship in Paediatric Dermatology",
      photo: { url: `${P}/doctor-2.jpg`, alt: "Dr. Saurabh Patwardhan, dermatologist" },
    },
  ],
  awards: [
    { title: "Registered clinic", awardingBody: "Pune Municipal Corporation", year: 2012 },
    { title: "Biomedical waste management authorisation", awardingBody: "Maharashtra Pollution Control Board", year: 2024 },
  ],
  registration: { authority: "Pune Municipal Corporation", number: "DEMO-PMC-2012-0957" },
  insurance: { cashless: false, providers: [] },
  procedures: [
    {
      name: "Chemical peels",
      photo: { url: `${P}/chemical-peel.jpg`, alt: "A peel applied to the cheek with a brush" },
      description: [
        "A chemical peel is a liquid applied to the skin for a few minutes. It loosens the dull top layer and helps the skin renew itself, which can help with acne, marks left by acne, uneven tone and rough texture.",
        "The peel is chosen for your skin: salicylic acid for oily, acne-prone skin, glycolic or lactic acid for dullness and texture, and combinations for pigmentation. Your face is cleansed, the peel is brushed on, and you feel tingling or warmth for a few minutes before it is neutralised or washed off. The visit takes about 30 minutes.",
        "Your skin may feel tight and flake lightly for 3 to 5 days. Do not pick at it, use sunscreen every day, and avoid threading, waxing and scrubs on the face for a week. Peels are usually done as a course of 4 to 6 sessions, two to three weeks apart.",
        "Peels are not done during pregnancy, on sunburnt skin or soon after certain acne tablets. Please tell the doctor about everything you use.",
      ].join("\n\n"),
    },
    {
      name: "Mole and skin checks",
      photo: { url: `${P}/skin-check.jpg`, alt: "A dermatologist looking at the skin through a dermatoscope" },
      description: [
        "Most moles are harmless, but a mole that is new after the age of 30, changing in size, shape or colour, itching or bleeding should be checked. So should a sore that does not heal in a few weeks.",
        "At a skin check the doctor looks at the spot through a dermatoscope, a handheld lens with its own light that shows patterns under the surface of the skin. Photos are taken so the spot can be compared at your next visit. The check is painless and takes 10 to 20 minutes.",
        "If a spot needs a closer look, it can be removed in the procedure room under a small injection of local anaesthetic and sent to a laboratory. Results usually take about a week.",
        "Families with a history of skin cancer, and people with many moles, are advised to have a check once a year.",
      ].join("\n\n"),
    },
    {
      name: "Laser hair reduction",
      photo: { url: `${P}/laser-hair.jpg`, alt: "A laser hair reduction session on the neck" },
      description: [
        "Laser hair reduction uses a diode laser whose light is absorbed by the pigment in the hair root and weakens it. Over a course of sessions, hair usually grows back finer, lighter and thinner.",
        "Hair grows in cycles and the laser works on hair in its growing phase, so 6 to 8 sessions are usually needed, four to six weeks apart. Shave the area a day before each session, and do not wax, thread or bleach for four weeks before.",
        "The laser feels like a quick snap, cooled by the handpiece. Redness and small bumps settle within a few hours. Avoid the sun on treated areas and use sunscreen.",
        "If unwanted hair has appeared suddenly or is increasing quickly, the doctor first checks for a hormonal cause such as PCOS.",
      ].join("\n\n"),
    },
    {
      name: "Care for ageing skin",
      photo: { url: `${P}/ageing-skin.jpg`, alt: "A skin treatment for an older woman" },
      description: [
        "Fine lines, dryness, uneven tone and age spots are a normal part of getting older, and sun exposure speeds them up. Care for ageing skin at Kanti starts with the simplest things: daily sunscreen, a gentle cleanser and a good moisturiser.",
        "Prescription creams such as retinoids can help with fine lines and tone; the doctor explains how to start them slowly so that the skin does not get irritated. Gentle peels can be added for texture and spots.",
        "Older skin is also thinner and slower to heal, so dry, itchy skin, bruising and small growths are common. These are worth showing to the doctor too, especially any spot that is new or changing.",
      ].join("\n\n"),
    },
    {
      name: "Scalp care and hair fall",
      photo: { url: `${P}/scalp-care.jpg`, alt: "A head and scalp treatment" },
      description: [
        "Losing 50 to 100 hairs a day is normal. A wider parting, a thinner ponytail or a receding hairline is worth getting checked, because hair fall has many causes and each is treated differently: stress or illness a few months earlier, low iron, thyroid problems, hormonal changes or inherited thinning.",
        "At the consultation the scalp is examined closely, and a few blood tests may be suggested. Treatment can include medicines, scalp solutions and changes to diet. Dandruff and an itchy scalp are treated as well, since a scalp that stays inflamed adds to hair fall.",
        "In-clinic scalp treatments can be added for some patients, alongside the treatment of the cause. Hair grows slowly, so plans are reviewed every two to three months.",
      ].join("\n\n"),
    },
  ],
  gallery: [
    { url: `${P}/consultation.jpg`, alt: "A doctor examining a patient's neck", caption: "Consultation" },
    { url: `${P}/treatment-room.jpg`, alt: "The procedure room at Kanti Skin Clinic", caption: "Procedure room" },
  ],
  inquiries: [
    {
      name: "Aarti Gokhale",
      phone: "2000000931",
      daysAgo: 0,
      preferredInDays: 1,
      preferredTime: "morning",
      doctor: "Dr. Ritika Kulkarni",
      message: "My son, 15, has acne on the face and back.",
      status: "new",
    },
    { name: "Vinayak Bapat", phone: "2000000932", daysAgo: 1, preferredTime: "evening", message: "A mole on my back has become darker. Can it be checked?", status: "new" },
    {
      name: "Sneha Rane",
      phone: "2000000933",
      email: "sneha.r@example.com",
      daysAgo: 3,
      preferredInDays: 4,
      doctor: "Dr. Saurabh Patwardhan",
      message: "Dry patches on my daughter's elbows and knees.",
      status: "contacted",
    },
    { name: "Mangala Deshpande", phone: "2000000934", daysAgo: 7, message: "Peel session follow-up.", status: "booked" },
  ],
};
