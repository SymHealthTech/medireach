import { demoPhotos } from "@/lib/demo-photos";
import type { DemoClinic } from "./types";

const P = demoPhotos("jeevandeep-hospital");

/**
 * FICTIONAL demo hospital for the Prime Care hospital design. Every name,
 * number, registration and address is made up; phone numbers are
 * +91 20000 0xxxx, which no real number can be. Photos: Pexels and Unsplash
 * (demo-photos/jeevandeep-hospital/CREDITS.md).
 */
export const JEEVANDEEP_HOSPITAL: DemoClinic = {
  kind: "hospital",
  key: "jeevandeep-hospital",
  subdomain: "jeevandeephospital",
  siteTemplateId: "t2",
  themeKey: "small-hospital",
  name: "Jeevandeep Hospital",
  category: { slug: "multispecialty-hospital", name: "Multi-speciality Hospital", plural: "Multi-speciality Hospitals" },
  tagline: "24×7 emergency, surgery and maternity care in Wakad",
  shortDescription: "A 10-bed multi-speciality hospital in Wakad, Pune: 24×7 emergency, ICU, surgery, maternity, orthopaedics and children's care since 2011.",
  about: [
    "Dr. Vikram Deshmukh started Jeevandeep Hospital in Wakad in 2011 so that families in the area would not have to cross the city for an emergency or an operation. The hospital has grown into a 10-bed multi-speciality hospital with seven consultants, a two-bed ICU and its own operation theatre.",
    "Specialists in medicine, surgery, gynaecology, orthopaedics, paediatrics, radiology and anaesthesia work as one team, so a patient admitted at night is seen by the right doctor in the morning. Digital X-ray, sonography and a laboratory are in the building, and reports are explained in person.",
    "The emergency room and the ambulance run around the clock. OPD consultations are by appointment, and cashless treatment is available with most insurers and TPAs.",
  ],
  yearStarted: 2011,
  languages: ["Marathi", "Hindi", "English"],
  logo: { url: `${P}/logo.jpg`, alt: "Jeevandeep Hospital logo" },
  cover: { url: `${P}/cover.jpg`, alt: "Doctor and nurse with a patient on the ward" },
  address: {
    line1: "Jeevandeep House, Survey No. 112/4",
    line2: "Dange Chowk Road",
    area: { slug: "wakad", name: "Wakad" },
    city: { slug: "pune", name: "Pune", state: "Maharashtra" },
    pincode: "411057",
    landmark: "Two buildings after the Wakad police chowky",
    parkingNote: "Parking for patients' cars and two-wheelers in the basement; ambulance bay at the front.",
  },
  geo: { lat: 18.5975, lng: 73.7707 },
  phones: ["2000000401", "2000000402"],
  whatsapp: "2000000401",
  email: "care@jeevandeephospital.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Jeevandeep+Hospital+Wakad",
    facebook: "https://www.facebook.com/",
    instagram: "https://www.instagram.com/",
  },
  is24x7: true,
  // OPD hours; the emergency room and admissions are open 24×7.
  timings: [1, 2, 3, 4, 5, 6].map((day) => ({
    day,
    slots: [
      { open: "09:00", close: "13:00" },
      { open: "17:00", close: "20:30" },
    ],
  })),
  appointmentNote: "OPD by appointment. Emergency patients are seen at any hour, without an appointment.",
  emergencyPhone: "2000000400",
  visitingHours: "11 am to 12 noon and 5 pm to 7 pm, one visitor per patient. ICU: 15 minutes at 6 pm.",
  beds: {
    total: 10,
    types: [
      { type: "General ward", count: 4 },
      { type: "Semi-private", count: 2 },
      { type: "Private room", count: 2 },
      { type: "ICU", count: 2 },
    ],
  },
  services: [
    { group: "Emergency and critical care", name: "24×7 emergency", description: "Doctors on duty round the clock for accidents, chest pain, breathlessness, fever and poisoning." },
    {
      group: "Emergency and critical care",
      name: "Intensive care (ICU)",
      description: "Two ICU beds with monitors, ventilator support and a doctor on call all night.",
    },
    { group: "Emergency and critical care", name: "Ambulance", description: "Our own ambulance with oxygen, for pick-ups and transfers." },
    { group: "Surgery", name: "General and laparoscopic surgery", description: "Appendix, gall bladder, hernia and other operations, most of them keyhole." },
    { group: "Surgery", name: "Fracture and joint surgery", description: "Fracture fixation, arthroscopy and knee and hip replacement." },
    { group: "Mother and child", name: "Pregnancy care and delivery", description: "Antenatal check-ups, normal and caesarean delivery, and care after birth." },
    { group: "Mother and child", name: "Children's care", description: "OPD, vaccinations and admission for children, with a paediatrician on call." },
    { group: "Medicine", name: "General medicine", description: "Fever, infections, diabetes, blood pressure, thyroid and heart check-ups." },
    { group: "Diagnostics", name: "Digital X-ray and sonography", description: "X-ray and ultrasound in the building, read by our radiologist." },
    { group: "Diagnostics", name: "Laboratory", description: "Blood and urine tests with reports the same day." },
  ],
  facilities: [
    { name: "Operation theatre", description: "Modular operation theatre with laparoscopy and C-arm." },
    { name: "ICU", description: "Two beds with monitors and ventilator support." },
    { name: "Ambulance", description: "Ambulance with oxygen, 24×7." },
    { name: "Pharmacy", description: "Open 24×7 for admitted and emergency patients." },
    { name: "Laboratory", description: "Blood and urine tests, reports the same day." },
    { name: "Cashless insurance desk", description: "Help with pre-authorisation and claims." },
  ],
  equipment: [
    { name: "Ventilator" },
    { name: "Multipara monitors" },
    { name: "Defibrillator" },
    { name: "Laparoscopy set" },
    { name: "C-arm" },
    { name: "Digital X-ray" },
    { name: "Ultrasound (sonography)" },
    { name: "Fetal monitor (CTG)" },
  ],
  doctors: [
    {
      name: "Dr. Vikram Deshmukh",
      specialty: "Physician",
      qualifications: "MBBS, MD (General Medicine)",
      role: "Medical Director",
      photo: { url: `${P}/doctor-1.jpg`, alt: "Dr. Vikram Deshmukh, physician" },
    },
    {
      name: "Dr. Sunanda Kulkarni",
      specialty: "Obstetrician and Gynaecologist",
      qualifications: "MBBS, MS (Obstetrics and Gynaecology)",
      photo: { url: `${P}/doctor-2.jpg`, alt: "Dr. Sunanda Kulkarni, gynaecologist" },
    },
    {
      name: "Dr. Sameer Bhosale",
      specialty: "General and Laparoscopic Surgeon",
      qualifications: "MBBS, MS (General Surgery), FMAS",
      photo: { url: `${P}/doctor-3.jpg`, alt: "Dr. Sameer Bhosale, surgeon" },
    },
    {
      name: "Dr. Aniket Pawar",
      specialty: "Orthopaedic Surgeon",
      qualifications: "MBBS, MS (Orthopaedics)",
      photo: { url: `${P}/doctor-4.jpg`, alt: "Dr. Aniket Pawar, orthopaedic surgeon" },
    },
    {
      name: "Dr. Rohit Joshi",
      specialty: "Paediatrician",
      qualifications: "MBBS, MD (Paediatrics)",
      photo: { url: `${P}/doctor-5.jpg`, alt: "Dr. Rohit Joshi, paediatrician" },
    },
    {
      name: "Dr. Meera Apte",
      specialty: "Radiologist",
      qualifications: "MBBS, DMRD",
      role: "Visiting consultant",
      photo: { url: `${P}/doctor-6.jpg`, alt: "Dr. Meera Apte, radiologist" },
    },
    {
      name: "Dr. Pooja Shinde",
      specialty: "Anaesthetist and Intensivist",
      qualifications: "MBBS, MD (Anaesthesiology)",
      photo: { url: `${P}/doctor-7.jpg`, alt: "Dr. Pooja Shinde, anaesthetist" },
    },
  ],
  departments: [
    { name: "General Medicine", description: "Fever, infections, diabetes, BP, thyroid and admissions for medical illness.", doctors: ["Dr. Vikram Deshmukh"] },
    { name: "Obstetrics and Gynaecology", description: "Pregnancy care, normal and caesarean delivery, and women's health.", doctors: ["Dr. Sunanda Kulkarni"] },
    { name: "General and Laparoscopic Surgery", description: "Keyhole and open operations for appendix, gall bladder, hernia and more.", doctors: ["Dr. Sameer Bhosale"] },
    { name: "Orthopaedics", description: "Fractures, sports injuries, joint pain and joint replacement.", doctors: ["Dr. Aniket Pawar"] },
    { name: "Paediatrics", description: "Care for newborns and children, vaccinations and admissions.", doctors: ["Dr. Rohit Joshi"] },
    { name: "Radiology", description: "Digital X-ray and sonography, reported by a radiologist.", doctors: ["Dr. Meera Apte"] },
    { name: "Anaesthesia and Critical Care", description: "Safe anaesthesia for every operation and round-the-clock ICU care.", doctors: ["Dr. Pooja Shinde", "Dr. Vikram Deshmukh"] },
  ],
  procedures: [
    {
      name: "Laparoscopic surgery",
      description:
        "Laparoscopic (keyhole) surgery is done through three or four small cuts instead of one long opening. A thin camera shows the inside of the abdomen on a screen, and the surgeon works with fine instruments through the other cuts.\n\nAt Jeevandeep Hospital it is used for gall bladder stones, appendicitis, hernias and ovarian cysts. You meet the surgeon and the anaesthetist before the day, with blood tests and a sonography if needed. Most patients walk the same evening and go home in one or two days; desk work can usually start again in about a week.\n\nThe surgeon explains whether keyhole surgery suits you, what the other options are, and the expected cost before you decide. Cashless treatment is available with most insurers.",
      photo: { url: `${P}/laparoscopy.jpg`, alt: "Operation theatre prepared for laparoscopic surgery" },
    },
    {
      name: "Fracture and joint replacement surgery",
      description:
        "Broken bones are set and fixed in our operation theatre with a C-arm, a live X-ray that lets the surgeon see the bone while fixing it with plates, nails or screws. Many fractures can be fixed through small cuts.\n\nFor worn-out knees and hips, the orthopaedic surgeon first tries medicines, exercises and injections. When pain stops you from walking, a knee or hip replacement may be advised. Arthroscopy (keyhole joint surgery) is used for torn ligaments and cartilage in the knee and shoulder.\n\nPhysiotherapy starts the next day in the ward, and the physiotherapist gives you exercises to continue at home. Follow-up visits are booked before you leave.",
      photo: { url: `${P}/joint-replacement.jpg`, alt: "Operating table in the orthopaedic theatre" },
    },
    {
      name: "Intensive care (ICU)",
      description:
        "Our two-bed intensive care unit looks after patients who need close watching: after a major operation, with a severe infection, breathing trouble, a heart rhythm problem or after an accident.\n\nEach bed has a multipara monitor, oxygen and suction, and a ventilator is available. Trained nurses stay with the patients round the clock, and the anaesthetist and physician see them on rounds and whenever needed at night.\n\nFamilies get an update from the doctor every day and can meet the patient for 15 minutes at 6 pm. If a patient needs a facility we don't have, such as dialysis or a cath lab, the team arranges a safe transfer by ambulance.",
      photo: { url: `${P}/icu.jpg`, alt: "Nurse checking a patient monitor in the ICU" },
    },
    {
      name: "Normal and caesarean delivery",
      description:
        "Our gynaecologist follows you through pregnancy with regular check-ups, sonography and the routine blood tests, and plans the delivery with you.\n\nThe labour room has fetal monitoring (CTG), so the baby's heartbeat is watched during labour. A normal delivery is always the first aim; when a caesarean is safer for the mother or the baby, it is done in our own operation theatre with an anaesthetist present. A paediatrician checks every newborn.\n\nAfter delivery, mother and baby stay together in the room. The nurses help with breastfeeding, and the first vaccines and the newborn check are done before you go home.",
      photo: { url: `${P}/nursing.jpg`, alt: "Nurse caring for a mother after delivery" },
    },
    {
      name: "24×7 emergency and ambulance",
      description:
        "Our emergency room is open 24 hours a day, every day. A doctor is always on duty for accidents, chest pain, breathlessness, high fever, fits, poisoning and other emergencies, and the specialists are on call.\n\nOur own ambulance carries oxygen and a trained attendant for pick-ups in Wakad, Hinjawadi, Pimple Saudagar and nearby, and for transfers to other hospitals when needed.\n\nIn an emergency, please call before you set out so the team is ready when you arrive. Bring any old reports and the list of medicines the patient takes.",
      photo: { url: `${P}/ambulance.jpg`, alt: "The hospital ambulance on a road near Pune" },
    },
  ],
  awards: [
    { title: "NABH entry-level certification", awardingBody: "NABH", year: 2021 },
    { title: "Registered nursing home", awardingBody: "Pimpri Chinchwad Municipal Corporation", year: 2011 },
    { title: "Biomedical waste management authorisation", awardingBody: "Maharashtra Pollution Control Board", year: 2024 },
  ],
  registration: { authority: "Pimpri Chinchwad Municipal Corporation", number: "DEMO-PCMC-NH-2011-0457" },
  insurance: {
    cashless: true,
    providers: ["Star Health", "HDFC ERGO", "ICICI Lombard", "Niva Bupa", "Care Health", "Bajaj Allianz", "Medi Assist (TPA)", "Paramount (TPA)", "CGHS", "Mahatma Jyotirao Phule Jan Arogya Yojana"],
  },
  gallery: [
    { url: `${P}/building.jpg`, alt: "Jeevandeep Hospital building at dusk", caption: "Our building" },
    { url: `${P}/private-room.jpg`, alt: "Private room with an attached bathroom", caption: "Private room" },
    { url: `${P}/corridor.jpg`, alt: "Ward corridor", caption: "Ward" },
  ],
  inquiries: [
    {
      name: "Prakash Gaikwad",
      phone: "2000000431",
      daysAgo: 0,
      preferredInDays: 1,
      preferredTime: "morning",
      doctor: "Dr. Aniket Pawar",
      message: "Knee pain for two years, want to discuss knee replacement for my mother (64).",
      status: "new",
    },
    {
      name: "Snehal Jagtap",
      phone: "2000000432",
      email: "snehal.j@example.com",
      daysAgo: 0,
      preferredInDays: 2,
      preferredTime: "evening",
      doctor: "Dr. Sunanda Kulkarni",
      message: "Pregnancy check-up, 20 weeks. Want to plan delivery here.",
      status: "new",
    },
    {
      name: "Imran Shaikh",
      phone: "2000000433",
      daysAgo: 1,
      preferredTime: "morning",
      doctor: "Dr. Sameer Bhosale",
      message: "Gall bladder stones on sonography. Is keyhole surgery possible? Cashless with Star Health?",
      status: "new",
    },
    { name: "Lata More", phone: "2000000434", daysAgo: 2, doctor: "Dr. Rohit Joshi", message: "Son has fever for 3 days, 6 years old.", status: "contacted" },
    { name: "Vinayak Patil", phone: "2000000435", daysAgo: 4, preferredInDays: 1, doctor: "Dr. Vikram Deshmukh", message: "Diabetes and BP review for my father.", status: "booked" },
    { name: "Ayesha Khan", phone: "2000000436", daysAgo: 9, message: "Health check-up package for two people.", status: "booked" },
  ],
};
