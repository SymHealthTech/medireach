import { demoPhotos } from "@/lib/demo-photos";
import type { DemoClinic } from "./types";

const P = demoPhotos("sanjeevani-clinic");
const week = (days: number[], slots: { open: string; close: string }[]) => days.map((day) => ({ day, slots }));

/**
 * FICTIONAL demo clinic for clinic design 1 (Bright Care). Every name,
 * number, registration and address is made up; phone numbers are
 * +91 20000 0xxxx: a Pune landline format whose local number starts with 0,
 * which no real number does, so Call and WhatsApp never reach anyone. Photos: Pexels (demo-photos/sanjeevani-clinic/CREDITS.md).
 */
export const SANJEEVANI_CLINIC: DemoClinic = {
  key: "sanjeevani-clinic",
  subdomain: "sanjeevaniclinic",
  siteTemplateId: "t2",
  themeKey: "general-opd",
  name: "Sanjeevani Multispeciality Clinic",
  category: { slug: "multispecialty", name: "Multispecialty Clinic", plural: "Multispecialty Clinics" },
  tagline: "Family doctors and specialists under one roof in Baner",
  shortDescription:
    "A multispeciality clinic in Baner, Pune: family physicians, child, women's, skin, bone and physio care, with an in-house lab and pharmacy.",
  about: [
    "Sanjeevani Multispeciality Clinic was started in 2011 by Dr. Vikram Kulkarni as a small family practice on Baner Road. Today six doctors see patients here every week, so most families in the neighbourhood can see a physician, a child specialist, a gynaecologist or a skin, bone or physiotherapy specialist without leaving Baner.",
    "The clinic has its own pathology lab, ECG room, vaccination room and pharmacy on the same floor, so tests, reports and medicines are usually done in one visit. Reports are shared on WhatsApp the same day.",
    "We see patients by appointment and as walk-ins. Senior citizens and children with fever are seen on priority. If you need a doctor who doesn't practise here, our doctors will tell you whom to see.",
  ],
  yearStarted: 2011,
  languages: ["English", "Hindi", "Marathi", "Kannada"],
  logo: { url: `${P}/logo.jpg`, alt: "Sanjeevani Multispeciality Clinic logo" },
  cover: { url: `${P}/cover.jpg`, alt: "Waiting area at Sanjeevani Multispeciality Clinic, Baner" },
  address: {
    line1: "Shop 4–6, Ground floor, Sai Prasad Complex",
    line2: "Baner Road",
    area: { slug: "baner", name: "Baner" },
    city: { slug: "pune", name: "Pune", state: "Maharashtra" },
    pincode: "411045",
    landmark: "Two buildings after the Baner Gaon bus stop, towards Balewadi",
    parkingNote: "Free car and two-wheeler parking in the complex basement.",
  },
  geo: { lat: 18.5597, lng: 73.7868 },
  phones: ["2000000201", "2000000202"],
  whatsapp: "2000000201",
  email: "care@sanjeevaniclinic.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Sanjeevani+Multispeciality+Clinic+Baner",
    instagram: "https://www.instagram.com/",
    facebook: "https://www.facebook.com/",
  },
  is24x7: false,
  timings: [
    ...week([1, 2, 3, 4, 5, 6], [
      { open: "09:00", close: "13:30" },
      { open: "17:00", close: "21:00" },
    ]),
    { day: 0, slots: [{ open: "10:00", close: "13:00" }] },
  ],
  appointmentNote: "Walk-ins welcome. Booking ahead means a shorter wait.",
  services: [
    { group: "Family medicine", name: "General consultation", description: "Check-ups and treatment for everyday illnesses for adults and seniors, with clear advice on medicines and diet." },
    { group: "Family medicine", name: "Fever and infections", description: "Diagnosis and care for viral fever, dengue, typhoid, throat and chest infections, with same-day tests when needed." },
    { group: "Family medicine", name: "Diabetes and blood pressure care", description: "Regular sugar, HbA1c and BP reviews, medicine changes and yearly checks for the eyes, kidneys and heart." },
    { group: "Family medicine", name: "Thyroid care", description: "Thyroid tests, treatment and follow-up for an under- or over-active thyroid." },
    { group: "Family medicine", name: "Preventive health check-ups", description: "Age-wise check-up packages with blood tests, ECG and a consultation to go through the reports." },
    { group: "Women and children", name: "Child health and growth check-ups", description: "Growth and development checks, feeding advice and care for common childhood illnesses." },
    { group: "Women and children", name: "Vaccinations for children and adults", description: "Vaccines as per the IAP schedule, with a vaccination card and WhatsApp reminders for the next dose." },
    { group: "Women and children", name: "Pregnancy care", description: "Antenatal check-ups, scans and tests planned through each trimester, with advice on diet and exercise." },
    { group: "Women and children", name: "PCOS and period problems", description: "Assessment and treatment for irregular or painful periods, PCOS and menopause symptoms." },
    { group: "Specialist care", name: "Skin, hair and nail care", description: "Treatment for acne, pigmentation, fungal infections, eczema and hair fall." },
    { group: "Specialist care", name: "Joint, back and knee pain", description: "Assessment of joint and back pain, sprains and fractures, with X-ray referrals and follow-up." },
    { group: "Specialist care", name: "Physiotherapy", description: "Exercise-based treatment for back and neck pain, sports injuries and recovery after surgery." },
    { group: "Tests and diagnostics", name: "Blood and urine tests", description: "In-house pathology lab for routine blood, sugar, thyroid and urine tests. Most reports the same day." },
    { group: "Tests and diagnostics", name: "ECG", description: "12-lead ECG done at the clinic and read by our physician during the same visit." },
    { group: "Tests and diagnostics", name: "Home sample collection", description: "Blood samples collected at home in Baner, Balewadi and Pashan for seniors and patients who can't travel." },
  ],
  facilities: [
    { name: "In-house pathology lab", description: "Blood, sugar, thyroid and urine tests on site, reports on WhatsApp." },
    { name: "Pharmacy", description: "Prescribed medicines available at the clinic." },
    { name: "ECG room", description: "Private room for ECG tests." },
    { name: "Vaccination room", description: "Vaccines stored in a monitored refrigerator." },
    { name: "Separate waiting area for children", description: "Away from the general waiting area." },
    { name: "Wheelchair access and lift", description: "Ramp at the entrance and a lift in the complex." },
  ],
  equipment: [
    { name: "12-lead ECG machine" },
    { name: "Semi-automatic biochemistry analyser" },
    { name: "Haematology cell counter (CBC)" },
    { name: "Nebuliser" },
    { name: "Dermatoscope" },
    { name: "Ultrasound therapy and IFT units" },
    { name: "Vaccine refrigerator with temperature log" },
    { name: "Pulse oximeters and digital BP monitors" },
  ],
  doctors: [
    {
      name: "Dr. Vikram Kulkarni",
      specialty: "Consultant Physician",
      qualifications: "MBBS, MD (General Medicine)",
      role: "Medical Director",
      photo: { url: `${P}/doctor-1.jpg`, alt: "Dr. Vikram Kulkarni, consultant physician" },
    },
    {
      name: "Dr. Neha Joshi",
      specialty: "Paediatrician",
      qualifications: "MBBS, MD (Paediatrics)",
      photo: { url: `${P}/doctor-2.jpg`, alt: "Dr. Neha Joshi, paediatrician" },
    },
    {
      name: "Dr. Sunita Deshmukh",
      specialty: "Gynaecologist",
      qualifications: "MBBS, MS (Obstetrics and Gynaecology)",
      photo: { url: `${P}/doctor-4.jpg`, alt: "Dr. Sunita Deshmukh, gynaecologist" },
    },
    {
      name: "Dr. Aditya Patwardhan",
      specialty: "Orthopaedic Surgeon",
      qualifications: "MBBS, MS (Orthopaedics)",
      role: "Visiting consultant",
      photo: { url: `${P}/doctor-3.jpg`, alt: "Dr. Aditya Patwardhan, orthopaedic surgeon" },
    },
    {
      name: "Dr. Rahul Shinde",
      specialty: "Dermatologist",
      qualifications: "MBBS, MD (Dermatology, Venereology and Leprosy)",
      role: "Visiting consultant",
      photo: { url: `${P}/doctor-5.jpg`, alt: "Dr. Rahul Shinde, dermatologist" },
    },
    {
      name: "Dr. Ananya Rai",
      specialty: "Physiotherapist",
      qualifications: "BPT, MPT (Musculoskeletal)",
      photo: { url: `${P}/doctor-6.jpg`, alt: "Dr. Ananya Rai, physiotherapist" },
    },
  ],
  awards: [
    { title: "NABH entry-level certification for small healthcare organisations", awardingBody: "NABH", year: 2022 },
    { title: "Biomedical waste management authorisation", awardingBody: "Maharashtra Pollution Control Board", year: 2024 },
    { title: "Fire safety certificate", awardingBody: "Pune Fire Brigade", year: 2025 },
  ],
  registration: { authority: "Pune Municipal Corporation", number: "DEMO-PMC-2011-0457" },
  insurance: {
    cashless: false,
    providers: ["Star Health", "HDFC ERGO", "ICICI Lombard", "Niva Bupa", "Care Health", "Aditya Birla Health", "Bajaj Allianz", "Medi Assist (TPA)"],
  },
  gallery: [
    { url: `${P}/reception.jpg`, alt: "Reception desk at Sanjeevani Multispeciality Clinic", caption: "Reception" },
    { url: `${P}/waiting.jpg`, alt: "Waiting area with seating", caption: "Waiting area" },
    { url: `${P}/consult-room.jpg`, alt: "Doctor's consultation room", caption: "Consultation room" },
    { url: `${P}/lab.jpg`, alt: "Centrifuge in the pathology lab", caption: "Pathology lab" },
    { url: `${P}/paediatric.jpg`, alt: "Children's check-up room", caption: "Children's check-up room" },
    { url: `${P}/lab-2.jpg`, alt: "Lab technician at the microscope", caption: "Lab" },
    { url: `${P}/corridor.jpg`, alt: "Corridor to the consultation rooms", caption: "Consultation rooms" },
  ],
  inquiries: [
    { name: "Meenal Gokhale", phone: "2000000231", daysAgo: 0, preferredInDays: 1, preferredTime: "morning", doctor: "Dr. Neha Joshi", message: "My son (4 years) has had a cough and mild fever since yesterday.", status: "new" },
    { name: "Prakash Sawant", phone: "2000000232", email: "prakash.s@example.com", daysAgo: 0, preferredInDays: 2, preferredTime: "evening", doctor: "Dr. Vikram Kulkarni", message: "Sugar report review. Fasting was 168.", status: "new" },
    { name: "Ritu Agarwal", phone: "2000000233", daysAgo: 1, preferredInDays: 3, preferredTime: "afternoon", doctor: "Dr. Sunita Deshmukh", message: "First pregnancy check-up, 7 weeks.", status: "contacted" },
    { name: "Sameer Kale", phone: "2000000234", daysAgo: 2, doctor: "Dr. Aditya Patwardhan", message: "Knee pain after running for two weeks.", status: "booked" },
    { name: "Farah Shaikh", phone: "2000000235", email: "farah.s@example.com", daysAgo: 3, preferredTime: "evening", doctor: "Dr. Rahul Shinde", message: "Hair fall and dandruff.", status: "booked" },
    { name: "Anil Pawar", phone: "2000000236", daysAgo: 5, message: "Is home sample collection available in Pashan?", status: "closed" },
  ],
};
