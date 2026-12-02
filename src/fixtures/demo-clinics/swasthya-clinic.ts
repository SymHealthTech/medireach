import { demoPhotos } from "@/lib/demo-photos";
import type { DemoClinic } from "./types";

const P = demoPhotos("swasthya-clinic");
const week = (days: number[], slots: { open: string; close: string }[]) => days.map((day) => ({ day, slots }));

/**
 * FICTIONAL demo clinic for the Fresh Wellness clinic design. Every name,
 * number, registration and address is made up; phone numbers are
 * +91 20000 0xxxx: a Pune landline format whose local number starts with 0,
 * which no real number does, so Call and WhatsApp never reach anyone. One doctor has no photo, to show how the design
 * draws doctors without one. Photos: Pexels (demo-photos/swasthya-clinic/CREDITS.md).
 */
export const SWASTHYA_CLINIC: DemoClinic = {
  key: "swasthya-clinic",
  subdomain: "swasthyaclinic",
  siteTemplateId: "t3",
  themeKey: "general-opd",
  name: "Swasthya Family Clinic",
  category: { slug: "general-opd", name: "General Clinic", plural: "General Clinics" },
  tagline: "Your family doctor in Wakad, for every age",
  shortDescription: "A family clinic in Wakad, Pune: everyday illness, diabetes and BP care, children's check-ups and vaccines, with tests on site.",
  about: [
    "Swasthya Family Clinic was opened in 2016 by Dr. Meera Iyer, a family physician who wanted the families of Wakad to have one doctor who knows their whole history, from a child's first vaccine to a grandparent's blood pressure.",
    "Today the clinic has a family physician, a consultant physician for diabetes and long-term conditions, a paediatrician, and a gynaecologist who visits twice a week. Blood samples are collected at the clinic and reports come on WhatsApp.",
    "Walk in during clinic hours or book ahead. Children with fever and senior citizens are seen first.",
  ],
  yearStarted: 2016,
  languages: ["English", "Hindi", "Marathi", "Tamil"],
  logo: { url: `${P}/logo.jpg`, alt: "Swasthya Family Clinic logo" },
  cover: { url: `${P}/cover.jpg`, alt: "Consultation room at Swasthya Family Clinic, Wakad" },
  address: {
    line1: "Office 102, First floor, Shubh Arcade",
    line2: "Datta Mandir Road",
    area: { slug: "wakad", name: "Wakad" },
    city: { slug: "pune", name: "Pune", state: "Maharashtra" },
    pincode: "411057",
    landmark: "Opposite the Wakad police chowky lane, above the stationery shop",
    parkingNote: "Two-wheeler parking in front; cars on the service road.",
  },
  geo: { lat: 18.5986, lng: 73.7653 },
  phones: ["2000000251", "2000000252"],
  whatsapp: "2000000251",
  email: "hello@swasthyaclinic.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Swasthya+Family+Clinic+Wakad",
    instagram: "https://www.instagram.com/",
  },
  is24x7: false,
  timings: [
    ...week([1, 2, 3, 4, 5], [
      { open: "09:30", close: "13:30" },
      { open: "17:30", close: "21:30" },
    ]),
    { day: 6, slots: [{ open: "09:30", close: "14:00" }] },
  ],
  appointmentNote: "Walk-ins welcome. Book ahead for a shorter wait.",
  services: [
    { group: "Everyday illness", name: "General consultation", description: "Check-ups and treatment for colds, coughs, stomach upsets, aches and other everyday illnesses." },
    { group: "Everyday illness", name: "Fever and infections", description: "Care for viral fever, dengue, typhoid and infections, with same-day blood tests when needed." },
    { group: "Everyday illness", name: "Minor dressings and injections", description: "Wound dressing, stitches removal and injections prescribed by your doctor." },
    { group: "Long-term care", name: "Diabetes care", description: "Sugar and HbA1c reviews, medicine changes, diet advice and yearly eye, foot and kidney checks." },
    { group: "Long-term care", name: "Blood pressure care", description: "BP checks, home-reading reviews and long-term follow-up." },
    { group: "Long-term care", name: "Thyroid care", description: "Thyroid tests, treatment and follow-up." },
    { group: "Children", name: "Child check-ups and growth", description: "Height, weight and development checks, with feeding and sleep advice." },
    { group: "Children", name: "Vaccinations", description: "Vaccines as per the IAP schedule, with a vaccination card and WhatsApp reminders." },
    { group: "Women's health", name: "Pregnancy check-ups", description: "Antenatal visits with our visiting gynaecologist on Tuesdays and Fridays." },
    { group: "Women's health", name: "PCOS and period problems", description: "Assessment and treatment for irregular or painful periods and PCOS." },
    { group: "Tests", name: "Blood tests at the clinic", description: "Samples collected at the clinic for a partner lab. Reports on WhatsApp, usually the same day." },
    { group: "Tests", name: "ECG", description: "ECG at the clinic, read by the doctor during the visit." },
  ],
  facilities: [
    { name: "Sample collection room", description: "Blood samples collected at the clinic for a partner lab." },
    { name: "ECG", description: "ECG done during the visit." },
    { name: "Vaccination corner", description: "Vaccines stored in a monitored refrigerator." },
    { name: "Wheelchair access", description: "Lift in the building and a ramp at the entrance." },
  ],
  equipment: [
    { name: "12-lead ECG machine" },
    { name: "Glucometer and HbA1c analyser" },
    { name: "Nebuliser" },
    { name: "Digital BP monitors" },
    { name: "Baby weighing scale and height board" },
  ],
  doctors: [
    {
      name: "Dr. Meera Iyer",
      specialty: "Family Physician",
      qualifications: "MBBS, MD (General Medicine)",
      role: "Founder",
      photo: { url: `${P}/doctor-3.jpg`, alt: "Dr. Meera Iyer, family physician" },
    },
    {
      name: "Dr. Rohan Shetty",
      specialty: "Consultant Physician",
      qualifications: "MBBS, MD (Medicine), Fellowship in Diabetology",
      photo: { url: `${P}/doctor-2.jpg`, alt: "Dr. Rohan Shetty, consultant physician" },
    },
    {
      name: "Dr. Ananya Bora",
      specialty: "Paediatrician",
      qualifications: "MBBS, DCH",
      photo: { url: `${P}/doctor-1.jpg`, alt: "Dr. Ananya Bora, paediatrician" },
    },
    {
      name: "Dr. Nitin Gokhale",
      specialty: "Gynaecologist",
      qualifications: "MBBS, MS (Obstetrics and Gynaecology)",
      role: "Visiting consultant",
    },
  ],
  awards: [{ title: "Registered vaccination centre", awardingBody: "Pune Municipal Corporation", year: 2018 }],
  registration: { authority: "Pimpri Chinchwad Municipal Corporation", number: "DEMO-PCMC-2016-1182" },
  insurance: { cashless: false, providers: ["Star Health", "Niva Bupa", "HDFC ERGO", "Care Health"] },
  gallery: [
    { url: `${P}/consultation.jpg`, alt: "Doctor examining a patient with a stethoscope", caption: "Consultation" },
    { url: `${P}/bp-check.jpg`, alt: "Doctor checking a patient's blood pressure", caption: "BP check" },
    { url: `${P}/exam-room.jpg`, alt: "Examination room", caption: "Examination room" },
    { url: `${P}/bp-reading.jpg`, alt: "Blood pressure being measured", caption: "Diabetes and BP clinic" },
    { url: `${P}/prescription.jpg`, alt: "Doctor writing a prescription", caption: "Your prescription, explained" },
  ],
  inquiries: [
    { name: "Kavita Pawar", phone: "2000000271", daysAgo: 0, preferredInDays: 1, preferredTime: "morning", doctor: "Dr. Ananya Bora", message: "Daughter's 18-month vaccines are due.", status: "new" },
    { name: "Suresh Menon", phone: "2000000272", email: "suresh.m@example.com", daysAgo: 1, preferredTime: "evening", doctor: "Dr. Rohan Shetty", message: "HbA1c report review, 7.9.", status: "new" },
    { name: "Pooja Jadhav", phone: "2000000273", daysAgo: 2, preferredInDays: 2, doctor: "Dr. Nitin Gokhale", message: "First pregnancy visit.", status: "contacted" },
    { name: "Arjun Rao", phone: "2000000274", daysAgo: 4, message: "Fever for three days, body ache.", status: "booked" },
    { name: "Lata Kamble", phone: "2000000275", daysAgo: 6, doctor: "Dr. Meera Iyer", message: "BP check for my mother (72).", status: "closed" },
  ],
};
