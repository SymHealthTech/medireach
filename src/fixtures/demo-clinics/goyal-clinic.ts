import { demoPhotos } from "@/lib/demo-photos";
import type { DemoClinic } from "./types";

const P = demoPhotos("goyal-clinic");

/**
 * FICTIONAL demo clinic for the Emerald Care clinic design. Every name,
 * number, registration and address is made up; phone numbers are
 * +91 20000 0xxxx, which no real number can be. Photos: Pexels and Unsplash
 * (demo-photos/goyal-clinic/CREDITS.md).
 */
export const GOYAL_CLINIC: DemoClinic = {
  key: "goyal-clinic",
  subdomain: "goyalclinic",
  siteTemplateId: "t4",
  themeKey: "general-opd",
  name: "Goyal Family Clinic",
  category: { slug: "general-opd", name: "General Clinic", plural: "General Clinics" },
  tagline: "A family doctor for three generations in Aundh",
  shortDescription: "A family clinic in Aundh, Pune since 1998: everyday illness, long-term conditions, women's and children's health, and health check-ups.",
  about: [
    "Dr. Ramesh Goyal opened Goyal Family Clinic in Aundh in 1998. Many of the families he first saw still come here, now with their children and grandchildren, and the clinic keeps every patient's history in one place. His son, Dr. Amit Goyal, joined in 2016 and looks after diabetes and long-term conditions.",
    "A gynaecologist and a paediatrician consult here on fixed days, so most of a family's needs are looked after under one roof. Blood tests and ECG are done at the clinic, and the doctors explain every report in person.",
    "Appointments are recommended in the evening. Senior citizens can ask for a home visit when they cannot travel.",
  ],
  yearStarted: 1998,
  languages: ["English", "Hindi", "Punjabi", "Marathi"],
  logo: { url: `${P}/logo.jpg`, alt: "Goyal Family Clinic logo" },
  cover: { url: `${P}/cover.jpg`, alt: "Reception at Goyal Family Clinic, Aundh" },
  address: {
    line1: "Ground floor, Ashirwad Apartments, Plot 14",
    line2: "ITI Road",
    area: { slug: "aundh", name: "Aundh" },
    city: { slug: "pune", name: "Pune", state: "Maharashtra" },
    pincode: "411007",
    landmark: "Lane opposite the Aundh post office",
    parkingNote: "Parking for two-wheelers in front; cars on ITI Road.",
  },
  geo: { lat: 18.5589, lng: 73.8085 },
  phones: ["2000000301", "2000000302"],
  whatsapp: "2000000301",
  email: "care@goyalclinic.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Goyal+Family+Clinic+Aundh",
    facebook: "https://www.facebook.com/",
  },
  is24x7: false,
  timings: [1, 2, 3, 4, 5, 6].map((day) => ({
    day,
    slots: [
      { open: "10:00", close: "14:00" },
      { open: "18:00", close: "21:00" },
    ],
  })),
  appointmentNote: "Evening appointments recommended. Home visits for senior citizens on request.",
  services: [
    { group: "Family medicine", name: "General consultation", description: "Diagnosis and treatment for everyday illnesses for every age, with medicines explained clearly." },
    { group: "Family medicine", name: "Fever and infections", description: "Care for viral fever, dengue, typhoid and infections, with tests at the clinic when needed." },
    { group: "Family medicine", name: "Home visits for seniors", description: "Visits at home for senior citizens who cannot travel, by appointment." },
    { group: "Long-term conditions", name: "Diabetes care", description: "Regular sugar and HbA1c reviews, medicine changes and yearly checks for complications." },
    { group: "Long-term conditions", name: "Blood pressure and heart check-ups", description: "BP reviews, ECG and advice on medicines, diet and activity." },
    { group: "Long-term conditions", name: "Asthma and allergies", description: "Inhaler technique, allergy advice and regular reviews." },
    { group: "Women and children", name: "Pregnancy check-ups", description: "Antenatal visits with our gynaecologist on Mondays and Thursdays." },
    { group: "Women and children", name: "Child health and vaccinations", description: "Growth checks and vaccines with our paediatrician on Wednesdays and Saturdays." },
    { group: "Check-ups and tests", name: "Preventive health check-ups", description: "Age-wise check-ups with blood tests, ECG and a consultation to go through the results." },
    { group: "Check-ups and tests", name: "Blood tests and ECG", description: "Samples collected at the clinic; ECG done and read during your visit." },
  ],
  facilities: [
    { name: "Sample collection", description: "Blood samples collected at the clinic, reports in person or on WhatsApp." },
    { name: "ECG", description: "Done and read during the visit." },
    { name: "Dispensary", description: "Common prescribed medicines available at the clinic." },
  ],
  equipment: [{ name: "12-lead ECG machine" }, { name: "Nebuliser" }, { name: "Glucometer" }, { name: "Digital BP monitor" }, { name: "Peak flow meter" }],
  doctors: [
    {
      name: "Dr. Ramesh Goyal",
      specialty: "Family Physician",
      qualifications: "MBBS, MD (General Medicine)",
      role: "Founder",
      photo: { url: `${P}/doctor-1.jpg`, alt: "Dr. Ramesh Goyal, family physician" },
    },
    {
      name: "Dr. Amit Goyal",
      specialty: "Consultant Physician",
      qualifications: "MBBS, MD (Medicine), Fellowship in Diabetology",
      photo: { url: `${P}/doctor-2.jpg`, alt: "Dr. Amit Goyal, consultant physician" },
    },
    {
      name: "Dr. Kavita Sharma",
      specialty: "Gynaecologist",
      qualifications: "MBBS, MS (Obstetrics and Gynaecology)",
      role: "Visiting consultant",
      photo: { url: `${P}/doctor-3.jpg`, alt: "Dr. Kavita Sharma, gynaecologist" },
    },
    {
      name: "Dr. Harjeet Singh Sethi",
      specialty: "Paediatrician",
      qualifications: "MBBS, MD (Paediatrics)",
      role: "Visiting consultant",
      photo: { url: `${P}/doctor-4.jpg`, alt: "Dr. Harjeet Singh Sethi, paediatrician" },
    },
  ],
  awards: [
    { title: "Registered clinic", awardingBody: "Pune Municipal Corporation", year: 1998 },
    { title: "Biomedical waste management authorisation", awardingBody: "Maharashtra Pollution Control Board", year: 2023 },
  ],
  registration: { authority: "Pune Municipal Corporation", number: "DEMO-PMC-1998-0218" },
  insurance: { cashless: false, providers: ["Star Health", "ICICI Lombard", "Niva Bupa"] },
  gallery: [
    { url: `${P}/reception.jpg`, alt: "Reception desk", caption: "Reception" },
    { url: `${P}/doctor-desk.jpg`, alt: "Doctor writing notes at the desk", caption: "Consultation" },
    { url: `${P}/prescription.jpg`, alt: "Doctor writing a prescription", caption: "Prescriptions explained" },
    { url: `${P}/consult-room.jpg`, alt: "Examination room", caption: "Examination room" },
  ],
  inquiries: [
    { name: "Gurpreet Kaur", phone: "2000000331", daysAgo: 0, preferredInDays: 1, preferredTime: "evening", doctor: "Dr. Amit Goyal", message: "Sugar review for my father (68).", status: "new" },
    { name: "Rahul Deshpande", phone: "2000000332", daysAgo: 1, preferredTime: "morning", doctor: "Dr. Harjeet Singh Sethi", message: "Son's 5-year vaccines.", status: "new" },
    { name: "Sneha Patil", phone: "2000000333", email: "sneha.p@example.com", daysAgo: 2, preferredInDays: 3, doctor: "Dr. Kavita Sharma", message: "Pregnancy check-up, 12 weeks.", status: "contacted" },
    { name: "Mohan Iyer", phone: "2000000334", daysAgo: 5, message: "Home visit for my mother, she has a fever.", status: "booked" },
  ],
};
