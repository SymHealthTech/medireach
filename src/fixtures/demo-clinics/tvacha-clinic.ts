import { demoPhotos } from "@/lib/demo-photos";
import type { DemoClinic } from "./types";

const P = demoPhotos("tvacha-clinic");

/**
 * FICTIONAL demo skin clinic for the Radiance design (skin clinics, Design 1).
 * Every name, number, registration and address is made up; phone numbers are
 * +91 20000 0xxxx, which no real number can be. Photos: Pexels
 * (demo-photos/tvacha-clinic/CREDITS.md).
 *
 * The treatments are written the way a dermatologist would write them in
 * the dashboard (photo, name and a few paragraphs): what it is, who it is
 * for, how a session goes and what to expect. NMC: no promises of results,
 * no before/after photos, no superlatives.
 */
export const TVACHA_CLINIC: DemoClinic = {
  key: "tvacha-clinic",
  subdomain: "tvachaclinic",
  siteTemplateId: "t5",
  themeKey: "skin",
  name: "Tvacha Skin and Hair Clinic",
  category: { slug: "skin", name: "Skin Clinic", plural: "Skin Clinics" },
  tagline: "Skin, hair and nail care, planned around you",
  shortDescription: "A dermatology clinic in Koregaon Park, Pune: acne, pigmentation, hair fall, skin allergies, chemical peels, lasers and medi-facials.",
  about: [
    "Dr. Shalaka Deshmukh started Tvacha in Koregaon Park in 2014 with one idea: every treatment begins with a diagnosis. Whether you come in for acne, pigmentation, hair fall or a rash that will not settle, the first visit is a full consultation, with the skin or scalp examined under magnification and your routine, medicines and history noted.",
    "Procedures such as chemical peels, lasers and microneedling are done at the clinic by the dermatologists themselves, in a separate procedure room. Each plan is written down for you, with the number of sessions, the gap between them, the cost and the aftercare, so there are no surprises.",
    "Dr. Aditya Bhosale joined in 2019 and looks after hair and scalp conditions. Appointments are preferred so that each consultation gets its time; procedure sessions are always booked in advance.",
  ],
  yearStarted: 2014,
  languages: ["English", "Marathi", "Hindi"],
  logo: { url: `${P}/logo.jpg`, alt: "Tvacha Skin and Hair Clinic logo" },
  cover: { url: `${P}/cover.jpg`, alt: "A facial treatment at Tvacha Skin and Hair Clinic" },
  address: {
    line1: "First floor, Sapphire Court, Lane 6",
    line2: "North Main Road",
    area: { slug: "koregaon-park", name: "Koregaon Park" },
    city: { slug: "pune", name: "Pune", state: "Maharashtra" },
    pincode: "411001",
    landmark: "Above the pharmacy at the corner of Lane 6",
    parkingNote: "Visitor parking in the building; lift to the first floor.",
  },
  geo: { lat: 18.5362, lng: 73.894 },
  phones: ["2000000701", "2000000702"],
  whatsapp: "2000000701",
  email: "care@tvachaclinic.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Tvacha+Skin+and+Hair+Clinic+Koregaon+Park",
    instagram: "https://www.instagram.com/",
    youtube: "https://www.youtube.com/",
  },
  is24x7: false,
  timings: [
    ...[1, 2, 3, 4, 5, 6].map((day) => ({
      day,
      slots: [
        { open: "10:30", close: "14:00" },
        { open: "17:00", close: "20:30" },
      ],
    })),
    { day: 0, slots: [{ open: "10:30", close: "13:30" }] },
  ],
  appointmentNote: "Appointments preferred. Procedure sessions are booked in advance; Sunday mornings for procedures only.",
  services: [
    { group: "Skin", name: "Acne and acne scars", description: "Medicines, peels and procedures for active acne, marks and scars, with a plan that changes as the skin settles." },
    { group: "Skin", name: "Pigmentation and melasma", description: "Diagnosis of the type of pigmentation, sun protection advice, creams, peels and lasers where they suit the skin." },
    { group: "Skin", name: "Eczema, psoriasis and allergies", description: "Care for itchy, dry and inflamed skin, patch testing for allergies and long-term follow-up." },
    { group: "Skin", name: "Skin infections", description: "Fungal, bacterial and viral skin infections diagnosed and treated, with advice to stop them coming back." },
    { group: "Hair", name: "Hair fall and thinning", description: "Scalp check under magnification, blood tests when needed, medicines and PRP therapy." },
    { group: "Hair", name: "Dandruff and scalp conditions", description: "Treatment for dandruff, itchy or flaky scalp and scalp psoriasis." },
    { group: "Hair", name: "Alopecia areata", description: "Treatment for patchy hair loss, including injections at the clinic." },
    { group: "Nails", name: "Nail infections and changes", description: "Fungal nail infections, brittle or discoloured nails and ingrown nails." },
    { group: "Procedures", name: "Chemical peels", description: "Medical-grade peels for acne, marks, pigmentation and dull skin, chosen for your skin type." },
    { group: "Procedures", name: "Laser hair reduction", description: "Diode laser sessions for unwanted hair on the face and body." },
    { group: "Procedures", name: "Microneedling", description: "For acne scars and enlarged pores, alone or with PRP." },
    { group: "Procedures", name: "Medi-facials", description: "Deep cleansing and hydrating facials done under a dermatologist's care." },
    { group: "Procedures", name: "Mole, wart and skin tag removal", description: "Removal with radiofrequency or cautery, with the tissue sent for testing when needed." },
  ],
  facilities: [
    { name: "Separate procedure room", description: "Peels, lasers and microneedling in a private room, away from the consultation area." },
    { name: "Skin and scalp analysis", description: "Dermatoscope and camera to see the skin and scalp up close, with photos kept in your record." },
    { name: "Private changing area", description: "For laser and body treatments." },
    { name: "Wheelchair access", description: "Lift to the first floor and a step-free entrance." },
  ],
  equipment: [
    { name: "Diode laser for hair reduction" },
    { name: "Q-switched Nd:YAG laser" },
    { name: "Fractional CO2 laser" },
    { name: "Digital dermatoscope" },
    { name: "Radiofrequency cautery" },
    { name: "Microneedling pen" },
    { name: "PRP centrifuge" },
  ],
  doctors: [
    {
      name: "Dr. Shalaka Deshmukh",
      specialty: "Consultant Dermatologist",
      qualifications: "MBBS, MD (Dermatology, Venereology and Leprosy)",
      role: "Founder",
      photo: { url: `${P}/doctor-1.jpg`, alt: "Dr. Shalaka Deshmukh, consultant dermatologist" },
    },
    {
      name: "Dr. Aditya Bhosale",
      specialty: "Dermatologist and Trichologist",
      qualifications: "MBBS, DNB (Dermatology), Fellowship in Hair Restoration",
      photo: { url: `${P}/doctor-2.jpg`, alt: "Dr. Aditya Bhosale, dermatologist and trichologist" },
    },
  ],
  awards: [
    { title: "Registered clinic", awardingBody: "Pune Municipal Corporation", year: 2014 },
    { title: "Biomedical waste management authorisation", awardingBody: "Maharashtra Pollution Control Board", year: 2024 },
  ],
  registration: { authority: "Pune Municipal Corporation", number: "DEMO-PMC-2014-0731" },
  insurance: { cashless: false, providers: [] },
  procedures: [
    {
      name: "Acne scar treatment with microneedling",
      photo: { url: `${P}/acne-scars.jpg`, alt: "A microneedling pen used on the forehead" },
      description: [
        "Acne can leave behind two different things: red or brown marks, which fade with time and the right care, and true scars, which are small dips in the skin where the deeper layers were damaged. Microneedling is one of the treatments we use for these dips, especially rolling and boxcar scars on the cheeks and temples.",
        "A pen with very fine sterile needles makes tiny channels in the skin. The skin responds by laying down new collagen over the following weeks, which can soften the edges of the scars. A numbing cream is applied for 40 minutes before the session, so most people feel only a light scratching. The session itself takes about 30 minutes.",
        "Your skin will look pink, like mild sunburn, for one or two days. Use a gentle cleanser and sunscreen, and avoid make-up for 24 hours and scrubs for a week. Most people need 4 to 6 sessions, four weeks apart, and change shows gradually. How much the scars improve depends on their type and depth, which we explain at your consultation.",
        "Active acne must be under control before microneedling. If you still get new pimples, we treat those first.",
      ].join("\n\n"),
    },
    {
      name: "Pigmentation and melasma care",
      photo: { url: `${P}/pigmentation.jpg`, alt: "A facial skin treatment with a handheld device" },
      description: [
        "Dark patches on the face are common in Indian skin and have many causes: melasma, marks left by acne, sun damage, or a reaction to creams. The treatment depends on the cause, so your first visit is a consultation where we examine the patches under a dermatoscope and go through the products you use.",
        "Melasma usually needs a combination: daily sunscreen, a prescribed cream used for a fixed period, and then gentle peels or low-energy laser toning to keep it from returning. Strong home bleaching creams containing steroids can make melasma worse and thin the skin, so please bring any cream you have been using.",
        "Laser toning sessions take about 15 minutes and feel like warm snaps on the skin. There is little downtime: a little redness that settles within hours. Sessions are usually 2 to 4 weeks apart.",
        "Pigmentation tends to return with sun exposure, heat and hormonal changes, so maintenance is part of the plan. We will tell you honestly what to expect for your skin.",
      ].join("\n\n"),
    },
    {
      name: "Chemical peels",
      photo: { url: `${P}/chemical-peel.jpg`, alt: "A chemical peel applied with a brush" },
      description: [
        "A chemical peel is a liquid applied to the skin for a few minutes to loosen the dull top layer and help the skin renew itself. Medical peels are different from salon peels: the type and strength are chosen by the dermatologist for your skin and your concern.",
        "We use glycolic and lactic peels for dull skin and fine texture, salicylic peels for oily and acne-prone skin, and combination peels for marks and pigmentation. You may feel tingling or warmth for a few minutes. The peel is then neutralised or washed off, and a soothing cream and sunscreen are applied. The whole visit takes about 30 minutes.",
        "Afterwards the skin may feel tight and flake lightly for 3 to 5 days. Do not pick at it, avoid waxing, threading and scrubs on the face for a week, and use sunscreen every day. Peels are usually done in a course of 4 to 6 sessions, two to three weeks apart.",
        "Peels are not suitable during pregnancy, with active cold sores, or soon after certain acne medicines. Tell us about everything you take.",
      ].join("\n\n"),
    },
    {
      name: "Laser hair reduction",
      photo: { url: `${P}/laser-hair.jpg`, alt: "A laser hair reduction session on the leg" },
      description: [
        "Laser hair reduction uses light energy that is absorbed by the pigment in the hair root and weakens it. With a course of sessions, hair usually grows back finer, lighter and less dense. We use a diode laser, which is suitable for Indian skin types.",
        "Hair grows in cycles, and the laser works only on hair in its growing phase, so several sessions are needed: usually 6 to 8, four to six weeks apart, with occasional maintenance sessions later. Shave the area a day before your session, and do not wax, thread or bleach for four weeks before.",
        "The laser feels like a quick snap of a rubber band, cooled by the handpiece. Mild redness and small bumps around the hair roots settle within a few hours. Avoid sun exposure and use sunscreen on treated areas.",
        "Laser works poorly on white, grey or very light hair. If unwanted hair has appeared suddenly or is growing fast, we first check for a hormonal cause such as PCOS.",
      ].join("\n\n"),
    },
    {
      name: "Hair fall treatment and PRP therapy",
      photo: { url: `${P}/hair-prp.jpg`, alt: "A scalp examined under a magnifier lamp" },
      description: [
        "Losing 50 to 100 hairs a day is normal. If you notice a wider parting, a thinner ponytail or a receding hairline, it is worth getting checked. Hair fall has many causes: stress or illness a few months ago, low iron or vitamin levels, thyroid problems, hormonal changes and inherited thinning.",
        "At your consultation, Dr. Aditya Bhosale examines the scalp under a trichoscope, may suggest a few blood tests, and explains the likely cause. Treatment can include medicines, scalp solutions and nutrition advice.",
        "PRP (platelet-rich plasma) therapy is offered for suitable patients with thinning hair. A small amount of your blood is taken, spun in a centrifuge to separate the platelet-rich plasma, and injected into the thinning areas of the scalp after a numbing cream. A session takes about an hour. Sessions are usually monthly for 3 to 4 months, then every few months.",
        "The scalp may feel tender for a day; you can wash your hair the next day. Response varies from person to person, and PRP works along with, not instead of, the treatment of the cause.",
      ].join("\n\n"),
    },
    {
      name: "Medi-facials",
      photo: { url: `${P}/medi-facial.jpg`, alt: "A medi-facial with a hydra-dermabrasion device" },
      description: [
        "A medi-facial is a facial done in a clinic, with products and devices chosen by a dermatologist for your skin type. It is a good option before an event, for dull or congested skin, or between peel sessions.",
        "The session starts with a skin check. The skin is then cleansed, gently exfoliated with a water-based dermabrasion device that also clears blocked pores, and treated with a serum suited to your concern, such as hydration, oil control or brightening. It ends with a mask and sunscreen. It takes about 45 minutes and there is no downtime.",
        "Because it is done in a clinic, a medi-facial can be adjusted if you have acne, sensitive skin or are using prescribed creams, which some salon facials may irritate. Once a month is enough for most people.",
      ].join("\n\n"),
    },
  ],
  gallery: [
    { url: `${P}/consultation.jpg`, alt: "A dermatologist going through a skin plan with a patient on a tablet", caption: "Consultation" },
    { url: `${P}/treatment-room.jpg`, alt: "The procedure room", caption: "Procedure room" },
  ],
  inquiries: [
    { name: "Ananya Kulkarni", phone: "2000000731", daysAgo: 0, preferredInDays: 2, preferredTime: "evening", doctor: "Dr. Shalaka Deshmukh", message: "Acne marks on both cheeks, would like to know about peels.", status: "new" },
    { name: "Rohan Shinde", phone: "2000000732", daysAgo: 1, preferredTime: "morning", doctor: "Dr. Aditya Bhosale", message: "Hair fall for the last four months.", status: "new" },
    { name: "Farah Sheikh", phone: "2000000733", email: "farah.s@example.com", daysAgo: 3, preferredInDays: 5, message: "Laser hair reduction for the underarms. What is the cost per session?", status: "contacted" },
    { name: "Meenal Joshi", phone: "2000000734", daysAgo: 6, doctor: "Dr. Shalaka Deshmukh", message: "Melasma follow-up visit.", status: "booked" },
  ],
};
