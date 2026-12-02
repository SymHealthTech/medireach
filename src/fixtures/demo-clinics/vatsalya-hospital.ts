import { demoPhotos } from "@/lib/demo-photos";
import type { DemoClinic } from "./types";

const P = demoPhotos("vatsalya-hospital");

/**
 * FICTIONAL demo hospital for the Grace Care hospital design: a mother and
 * child hospital. Every name, number, registration and address is made up;
 * phone numbers are +91 20000 0xxxx, which no real number can be. Photos:
 * Pexels and Unsplash (demo-photos/vatsalya-hospital/CREDITS.md).
 */
export const VATSALYA_HOSPITAL: DemoClinic = {
  kind: "hospital",
  key: "vatsalya-hospital",
  subdomain: "vatsalyahospital",
  siteTemplateId: "t3",
  themeKey: "small-hospital",
  name: "Vatsalya Mother and Child Hospital",
  category: { slug: "maternity-hospital", name: "Maternity Hospital", plural: "Maternity Hospitals" },
  tagline: "Pregnancy, delivery and newborn care in Kothrud, with a NICU on site",
  shortDescription: "A 10-bed mother and child hospital in Kothrud, Pune: pregnancy care, normal and caesarean delivery, a 3-bed NICU and children's care since 2014.",
  about: [
    "Dr. Madhavi Patwardhan started Vatsalya in Kothrud in 2014, after twenty years of delivering babies in Pune. The idea was simple: a calm, small hospital where the same team looks after a mother from her first scan to her baby's first vaccines.",
    "Gynaecologists, a fetal medicine specialist, a neonatologist and a paediatrician work here together. The labour room, operation theatre and the three-bed NICU are on the same floor, so a newborn who needs help is never far from the mother.",
    "Antenatal classes run every Saturday, and a lactation counsellor visits every new mother before she goes home.",
  ],
  yearStarted: 2014,
  languages: ["Marathi", "Hindi", "English"],
  logo: { url: `${P}/logo.jpg`, alt: "Vatsalya Mother and Child Hospital logo" },
  cover: { url: `${P}/cover.jpg`, alt: "A mother holding her newborn at the hospital" },
  address: {
    line1: "Vatsalya, Plot 21, Mayur Colony",
    line2: "Paud Road",
    area: { slug: "kothrud", name: "Kothrud" },
    city: { slug: "pune", name: "Pune", state: "Maharashtra" },
    pincode: "411038",
    landmark: "Behind Karishma Society bus stop",
    parkingNote: "Parking for cars in the compound; drop-off at the ramp for wheelchairs and labour emergencies.",
  },
  geo: { lat: 18.5074, lng: 73.8077 },
  phones: ["2000000501", "2000000502"],
  whatsapp: "2000000501",
  email: "care@vatsalyahospital.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Vatsalya+Hospital+Kothrud",
    instagram: "https://www.instagram.com/",
    youtube: "https://www.youtube.com/",
  },
  is24x7: true,
  timings: [1, 2, 3, 4, 5, 6].map((day) => ({
    day,
    slots: [
      { open: "10:00", close: "14:00" },
      { open: "17:30", close: "20:30" },
    ],
  })),
  appointmentNote: "OPD by appointment. Labour and newborn emergencies are seen at any hour.",
  emergencyPhone: "2000000500",
  visitingHours: "12 noon to 1 pm and 6 pm to 8 pm. One family member may stay with the mother at all times. NICU: parents any time, others at 6 pm.",
  beds: {
    total: 10,
    types: [
      { type: "Private room", count: 4 },
      { type: "Twin sharing", count: 3 },
      { type: "NICU", count: 3 },
    ],
  },
  services: [
    { group: "Pregnancy and delivery", name: "Pregnancy check-ups", description: "Regular antenatal visits with blood tests and scans at the right weeks." },
    { group: "Pregnancy and delivery", name: "Normal delivery", description: "Labour room with fetal monitoring and a gynaecologist on call day and night." },
    { group: "Pregnancy and delivery", name: "Caesarean section", description: "Planned and emergency caesareans in our own theatre, with an anaesthetist present." },
    { group: "Pregnancy and delivery", name: "High-risk pregnancy care", description: "Closer follow-up for diabetes, high blood pressure, twins and previous caesareans." },
    { group: "Women's health", name: "Gynaecology consultations", description: "Periods, PCOS, menopause, infections and screening." },
    { group: "Women's health", name: "Laparoscopic gynaecology", description: "Keyhole surgery for fibroids, ovarian cysts and hysterectomy." },
    { group: "Women's health", name: "Fertility guidance", description: "First tests, ovulation tracking and advice for couples trying to conceive." },
    { group: "Newborn and child", name: "NICU care", description: "Three NICU beds for premature and unwell newborns." },
    { group: "Newborn and child", name: "Child health and vaccinations", description: "Growth checks, vaccines and treatment of everyday illnesses." },
    { group: "Scans and tests", name: "Pregnancy scans", description: "Dating, NT, anomaly and growth scans with a fetal medicine specialist." },
    { group: "Scans and tests", name: "Laboratory", description: "Blood and urine tests, with most reports the same day." },
  ],
  facilities: [
    { name: "Labour room", description: "Two labour beds with fetal monitoring." },
    { name: "Operation theatre", description: "For caesareans and gynaecology surgery." },
    { name: "NICU", description: "Three beds with warmers, phototherapy and ventilator support." },
    { name: "Pharmacy", description: "Open 24×7 for admitted mothers and babies." },
    { name: "Lactation support", description: "A counsellor helps every mother with breastfeeding." },
    { name: "Antenatal classes", description: "Saturday classes for parents-to-be." },
  ],
  equipment: [
    { name: "Fetal monitor (CTG)" },
    { name: "Ultrasound with colour Doppler" },
    { name: "Infant warmers" },
    { name: "Phototherapy units" },
    { name: "Neonatal ventilator" },
    { name: "Laparoscopy set" },
  ],
  doctors: [
    {
      name: "Dr. Madhavi Patwardhan",
      specialty: "Obstetrician and Gynaecologist",
      qualifications: "MBBS, MD (Obstetrics and Gynaecology)",
      role: "Founder",
      photo: { url: `${P}/doctor-1.jpg`, alt: "Dr. Madhavi Patwardhan, obstetrician and gynaecologist" },
    },
    {
      name: "Dr. Neha Gokhale",
      specialty: "Gynaecologist and Laparoscopic Surgeon",
      qualifications: "MBBS, MS (Obstetrics and Gynaecology), FMAS",
      photo: { url: `${P}/doctor-2.jpg`, alt: "Dr. Neha Gokhale, gynaecologist" },
    },
    {
      name: "Dr. Shruti Bora",
      specialty: "Fetal Medicine Specialist",
      qualifications: "MBBS, MD (Radiology), Fellowship in Fetal Medicine",
      photo: { url: `${P}/doctor-3.jpg`, alt: "Dr. Shruti Bora, fetal medicine specialist" },
    },
    {
      name: "Dr. Ritika Lalwani",
      specialty: "Neonatologist",
      qualifications: "MBBS, MD (Paediatrics), DM (Neonatology)",
      photo: { url: `${P}/doctor-4.jpg`, alt: "Dr. Ritika Lalwani, neonatologist" },
    },
    {
      name: "Dr. Arjun Kamble",
      specialty: "Paediatrician",
      qualifications: "MBBS, MD (Paediatrics)",
      role: "Visiting consultant",
      photo: { url: `${P}/doctor-5.jpg`, alt: "Dr. Arjun Kamble, paediatrician" },
    },
  ],
  departments: [
    { name: "Obstetrics", description: "Pregnancy care from the first visit to delivery, normal and caesarean.", doctors: ["Dr. Madhavi Patwardhan", "Dr. Neha Gokhale"] },
    { name: "Gynaecology", description: "Women's health at every age, including keyhole surgery.", doctors: ["Dr. Neha Gokhale", "Dr. Madhavi Patwardhan"] },
    { name: "Fetal Medicine and Scans", description: "Pregnancy scans, baby's growth and wellbeing checks.", doctors: ["Dr. Shruti Bora"] },
    { name: "Neonatology (NICU)", description: "Care for premature and unwell newborns in our three-bed NICU.", doctors: ["Dr. Ritika Lalwani"] },
    { name: "Paediatrics", description: "Child health, vaccinations and everyday illnesses.", doctors: ["Dr. Arjun Kamble", "Dr. Ritika Lalwani"] },
  ],
  procedures: [
    {
      name: "Normal delivery",
      description:
        "Most babies are born normally, and our team does everything to make that safe and comfortable. The labour room has fetal monitoring (CTG) so the baby's heartbeat is watched through labour, and a gynaecologist is in the hospital or on call at every hour.\n\nYou can have a family member with you. Pain relief is discussed in advance, including an epidural with our anaesthetist. After the birth, the baby stays with you, and the nurses help with the first feed.\n\nMost mothers go home in two days, with a follow-up visit booked for the first week.",
      photo: { url: `${P}/normal-delivery.jpg`, alt: "A newborn in a bassinet beside the mother" },
    },
    {
      name: "Caesarean section",
      description:
        "A caesarean is advised when it is safer for the mother or the baby, for example when the baby is in the wrong position, labour does not progress, or there is a previous caesarean. Planned caesareans are booked in advance; emergency ones are done in our own theatre at any hour.\n\nThe operation is done under spinal anaesthesia, so you are awake and can see your baby as soon as he or she is born. A paediatrician checks every baby in the theatre.\n\nMost mothers walk the next day and go home on the third or fourth day.",
      photo: { url: `${P}/caesarean.jpg`, alt: "A mother meeting her newborn in the operation theatre" },
    },
    {
      name: "Pregnancy scans and fetal medicine",
      description:
        "Scans at the right weeks show how the baby is growing: a dating scan, the NT scan at 11 to 13 weeks, the anomaly scan at 18 to 20 weeks and growth scans later on.\n\nOur fetal medicine specialist explains each report in person. If something needs a closer look, she plans further tests and follow-up with your gynaecologist.\n\nAs required by law, the sex of the baby is never told.",
      photo: { url: `${P}/sonography.jpg`, alt: "A pregnancy ultrasound scan" },
    },
    {
      name: "NICU care for newborns",
      description:
        "Some babies need extra help after birth: those born early, with a low birth weight, breathing difficulty, infection or jaundice. Our three-bed NICU is next to the labour room and theatre.\n\nEach bed has a warmer or incubator and a monitor, with ventilator support when needed. A neonatologist leads the care, and parents can be with their baby at any time.\n\nBefore going home, parents learn feeding, keeping the baby warm and the warning signs to watch for.",
      photo: { url: `${P}/nicu.jpg`, alt: "A newborn in an incubator in the NICU" },
    },
    {
      name: "Phototherapy for newborn jaundice",
      description:
        "Jaundice is common in the first week. When the bilirubin level is high, the baby lies under a special blue light that helps the body clear it.\n\nThe treatment is painless and usually takes one to three days, with blood tests to check the level. Mothers keep breastfeeding during phototherapy.",
      photo: { url: `${P}/phototherapy.jpg`, alt: "A phototherapy unit for newborns" },
    },
    {
      name: "Child health and vaccinations",
      description:
        "Our paediatricians look after children from birth to their teens: growth and development checks, vaccinations on schedule, and treatment of fever, coughs, stomach upsets and allergies.\n\nVaccination reminders are sent on WhatsApp, and the vaccination card is updated at every visit.",
      photo: { url: `${P}/child-health.jpg`, alt: "A doctor examining a child" },
    },
  ],
  awards: [
    { title: "NABH entry-level certification", awardingBody: "NABH", year: 2022 },
    { title: "Registered nursing home", awardingBody: "Pune Municipal Corporation", year: 2014 },
    { title: "PCPNDT registration", awardingBody: "Pune Municipal Corporation", year: 2014 },
  ],
  registration: { authority: "Pune Municipal Corporation", number: "DEMO-PMC-NH-2014-0389" },
  insurance: {
    cashless: true,
    providers: ["Star Health", "Niva Bupa", "HDFC ERGO", "Care Health", "ICICI Lombard", "Medi Assist (TPA)"],
  },
  gallery: [
    { url: `${P}/newborn.jpg`, alt: "A newborn swaddled in a hospital crib", caption: "Newborn care" },
    { url: `${P}/scan-room.jpg`, alt: "The ultrasound room", caption: "Scan room" },
    { url: `${P}/weighing.jpg`, alt: "A child being weighed", caption: "Child health clinic" },
    { url: `${P}/ultrasound.jpg`, alt: "An ultrasound image on the monitor", caption: "Pregnancy scan" },
  ],
  inquiries: [
    {
      name: "Pooja Kale",
      phone: "2000000531",
      daysAgo: 0,
      preferredInDays: 1,
      preferredTime: "morning",
      doctor: "Dr. Madhavi Patwardhan",
      message: "First pregnancy, 8 weeks. Want to start check-ups.",
      status: "new",
    },
    {
      name: "Rohan Deshpande",
      phone: "2000000532",
      email: "rohan.d@example.com",
      daysAgo: 0,
      preferredInDays: 2,
      doctor: "Dr. Shruti Bora",
      message: "Anomaly scan for my wife, 19 weeks.",
      status: "new",
    },
    { name: "Ayesha Siddiqui", phone: "2000000533", daysAgo: 1, preferredTime: "evening", doctor: "Dr. Arjun Kamble", message: "6-month vaccines for my daughter.", status: "contacted" },
    { name: "Meera Joshi", phone: "2000000534", daysAgo: 3, doctor: "Dr. Neha Gokhale", message: "Fibroid on sonography. Is keyhole surgery possible?", status: "booked" },
    { name: "Sanjay Pawar", phone: "2000000535", daysAgo: 6, message: "Want to see the delivery rooms and know the package cost.", status: "booked" },
  ],
};
