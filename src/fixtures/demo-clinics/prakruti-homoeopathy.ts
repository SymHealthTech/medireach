import { demoPhotos } from "@/lib/demo-photos";
import type { DemoClinic } from "./types";

const P = demoPhotos("prakruti-homoeopathy");

/**
 * FICTIONAL demo homoeopathy clinic for the Calendula design (homoeopathy
 * clinics, Design 3). Every name, number, registration and address is made
 * up; phone numbers are +91 20000 0xxxx, which no real number can be.
 * Photos: Pexels and Unsplash (demo-photos/prakruti-homoeopathy/CREDITS.md).
 *
 * Two homoeopaths. The guides are written the way a homoeopath would write
 * them in the dashboard, for patients, on other topics than Amrut's and
 * Saumya's (Designs 1 and 2). NMC / NCH: no promises of results, no "cure",
 * no "no side effects", no superlatives; conditions are listed as what
 * patients come for, and other treatment is never to be stopped.
 */
export const PRAKRUTI_HOMOEOPATHY: DemoClinic = {
  key: "prakruti-homoeopathy",
  subdomain: "prakrutihomoeopathy",
  siteTemplateId: "t13",
  themeKey: "homeopathy",
  name: "Prakruti Homoeopathy Clinic",
  category: { slug: "homeopathy", name: "Homeopathy Clinic", plural: "Homeopathy Clinics" },
  tagline: "Homoeopathy for the whole family, with time to listen",
  shortDescription:
    "A ground-floor homoeopathy clinic in Baner, Pune, with two homoeopathic physicians: long first consultations, care for families from pregnancy to old age, and medicines dispensed at the clinic, alongside your other doctors.",
  about: [
    "Prakruti opened on Baner Road in 2016. Families come for problems that return again and again: monsoon colds in children, allergies, skin and hair problems, period problems, sleep, acidity, and the aches of growing older.",
    "Dr. Kavita Inamdar and Dr. Rohan Mehta are homoeopathic physicians, with MDs in Materia Medica and in Repertory. Every new patient has a long first consultation about their whole health, and sees the same doctor at each follow-up.",
    "The clinic is on the ground floor, with no steps, so it is easy to reach with a pram or a walker. Medicines are dispensed with written instructions. The doctors work alongside your family doctor and specialists, never in place of them.",
  ],
  yearStarted: 2016,
  languages: ["Marathi", "Hindi", "English", "Gujarati"],
  logo: { url: `${P}/logo.jpg`, alt: "Prakruti Homoeopathy Clinic logo" },
  cover: { url: `${P}/cover.jpg`, alt: "Small glass vials, capsules and yellow flowers on a yellow background" },
  address: {
    line1: "Shop 4, ground floor, Sunflower Plaza",
    line2: "Baner Road",
    area: { slug: "baner", name: "Baner" },
    city: { slug: "pune", name: "Pune", state: "Maharashtra" },
    pincode: "411045",
    landmark: "Next to Baner Gaon bus stop",
    parkingNote: "Parking for cars and two-wheelers in front of the building. The clinic is on the ground floor, with no steps.",
  },
  geo: { lat: 18.5596, lng: 73.7868 },
  phones: ["2000001501", "2000001502"],
  whatsapp: "2000001501",
  email: "hello@prakrutihomoeopathy.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Prakruti+Homoeopathy+Clinic+Baner",
    instagram: "https://www.instagram.com/",
    youtube: "https://www.youtube.com/",
  },
  is24x7: false,
  timings: [
    ...[1, 2, 3, 4, 5, 6].map((day) => ({
      day,
      slots: [
        { open: "09:30", close: "13:00" },
        { open: "17:00", close: "20:30" },
      ],
    })),
    { day: 0, slots: [{ open: "10:00", close: "12:30" }] },
  ],
  appointmentNote:
    "First consultations are by appointment and take 45 to 90 minutes. Follow-ups take about 20 minutes. Sunday mornings are for follow-ups only.",
  services: [
    { group: "Consultations", name: "First consultation", description: "Your whole health history, an examination, and the plan explained." },
    { group: "Consultations", name: "Follow-up consultation", description: "To see how you are and adjust the medicine." },
    { group: "Consultations", name: "Online follow-ups", description: "By video call, for patients already seen at the clinic." },
    { group: "Children", name: "Frequent colds and coughs", description: "Children who catch one cold after another, alongside your paediatrician." },
    { group: "Children", name: "Bed-wetting", description: "In children over five, after a check-up with your paediatrician." },
    { group: "Children", name: "Fussy eating", description: "With a check of growth and weight at each visit." },
    { group: "Skin and hair", name: "Eczema", description: "Dry, itchy skin that keeps coming back." },
    { group: "Skin and hair", name: "Warts", description: "On the hands, feet or face." },
    { group: "Skin and hair", name: "Hair fall and dandruff", description: "With a check of iron and thyroid reports when needed." },
    { group: "Allergies", name: "Allergic rhinitis", description: "Sneezing and a blocked nose with the change of seasons." },
    { group: "Allergies", name: "Recurrent sinusitis", description: "Alongside your ENT specialist's care." },
    { group: "Allergies", name: "Asthma", description: "Alongside your inhalers and your chest physician's care." },
    { group: "Women's health", name: "Painful or irregular periods", description: "With your reports and a period diary." },
    { group: "Women's health", name: "PCOS", description: "Alongside your gynaecologist's care." },
    { group: "Women's health", name: "During pregnancy", description: "For nausea and other complaints, alongside your obstetrician's care." },
    { group: "Women's health", name: "Menopause", description: "Hot flushes, sleep and mood changes." },
    { group: "Older adults", name: "Joint pain and stiffness", description: "Knees, back and neck, alongside physiotherapy." },
    { group: "Older adults", name: "Sleep problems", description: "Trouble falling asleep or waking too early." },
    { group: "Older adults", name: "Constipation", description: "With advice on food, water and walking." },
    { group: "Stress and digestion", name: "Acidity and bloating", description: "Heartburn, gas and a heavy stomach after meals." },
    { group: "Stress and digestion", name: "Irritable bowel", description: "Loose motions, constipation or both, with cramps." },
    { group: "Stress and digestion", name: "Stress and anxiety", description: "Alongside counselling when it helps." },
  ],
  facilities: [
    { name: "Ground-floor clinic", description: "No steps from the road, for prams, walkers and wheelchairs." },
    { name: "Private consultation rooms", description: "Two quiet rooms for the long first consultation." },
    { name: "In-house dispensary", description: "Medicines dispensed with written instructions." },
    { name: "Room for nursing mothers", description: "A quiet room to feed or change a baby." },
  ],
  equipment: [{ name: "Digital BP monitor" }, { name: "Pulse oximeter" }, { name: "Glucometer" }, { name: "Digital thermometer" }, { name: "Weighing scale" }],
  doctors: [
    {
      name: "Dr. Kavita Inamdar",
      specialty: "Homoeopathic physician, women's and children's consultations",
      qualifications: "BHMS, MD (Hom.) Materia Medica",
      role: "Founder",
      photo: { url: `${P}/doctor-1.jpg`, alt: "Dr. Kavita Inamdar, homoeopathic physician" },
    },
    {
      name: "Dr. Rohan Mehta",
      specialty: "Homoeopathic physician",
      qualifications: "BHMS, MD (Hom.) Repertory",
      photo: { url: `${P}/doctor-2.jpg`, alt: "Dr. Rohan Mehta, homoeopathic physician" },
    },
  ],
  awards: [
    { title: "Registered homoeopathic practitioner (Dr. Kavita Inamdar)", awardingBody: "Maharashtra Council of Homoeopathy", year: 2008 },
    { title: "Registered homoeopathic practitioner (Dr. Rohan Mehta)", awardingBody: "Maharashtra Council of Homoeopathy", year: 2015 },
    { title: "Registered clinic", awardingBody: "Pune Municipal Corporation", year: 2016 },
  ],
  registration: { authority: "Pune Municipal Corporation", number: "DEMO-PMC-2016-0719" },
  insurance: { cashless: false, providers: [] },
  procedures: [
    {
      name: "Homoeopathy during pregnancy and breastfeeding",
      photo: { url: `${P}/pregnancy.jpg`, alt: "A pregnant woman reading on a sofa" },
      description: [
        "Many women ask whether they can see a homoeopath while pregnant or breastfeeding. Homoeopathic consultations are often used during this time, always alongside the care of your obstetrician.",
        "Tell us at your first visit if you are pregnant, planning a pregnancy or breastfeeding, and bring your antenatal card and recent reports. Please tell your obstetrician that you are seeing a homoeopath, too.",
        "Keep every antenatal check-up, scan and blood test, and keep taking the iron, folic acid and calcium tablets your obstetrician has prescribed. Homoeopathy doesn't replace any of them, or any vaccine advised in pregnancy.",
        "Go to your hospital straight away for bleeding, leaking fluid, a severe headache, swelling of the face or hands, blurred vision, fever, strong abdominal pain, or if the baby is moving less than usual.",
      ].join("\n\n"),
    },
    {
      name: "Keeping your medicines safe at home",
      photo: { url: `${P}/storing-medicines.jpg`, alt: "Medicine bottles, a pill box and a pulse oximeter on a table" },
      description: [
        "Homoeopathic medicines are often small, sweet globules, which makes them easy to take and, for children, easy to mistake for sweets. A little care at home keeps them safe and as they were dispensed.",
        "Keep the bottles closed, in a cool, dry place out of direct sunlight, and away from strong smells such as camphor, perfume and menthol balms. Keep them, like every medicine, out of the reach of children.",
        "Tip the dose into the cap rather than your palm, and don't put back globules that have fallen out. Keep each medicine in its own labelled bottle, and don't mix medicines in one bottle.",
        "If a child swallows medicine that wasn't meant for them, call the clinic or your child's doctor straight away; if it was another family member's tablets, go to the nearest hospital.",
        "Bring your bottles to each follow-up, so the doctor can see what you have taken and what is left.",
      ].join("\n\n"),
    },
    {
      name: "Monsoon colds and coughs in children",
      photo: { url: `${P}/monsoon.jpg`, alt: "A child in a raincoat under a clear umbrella" },
      description: [
        "In the monsoon many children have colds, coughs and fevers one after another, especially in their first years at school or day care.",
        "Simple care helps: plenty of fluids, rest and warm food; a dry towel and a change of clothes after getting wet; hand-washing before meals and after school; and keeping a child with a fever at home until they are well.",
        "Mosquitoes breed in standing water after the rains. Empty coolers, pots and tyres around the house every week, and use nets or repellents, as dengue and malaria are common at this time of year. Drink boiled or filtered water.",
        "Homoeopathy is often used for children who catch colds often, alongside your paediatrician's care, with every vaccination kept on time.",
        "See a doctor the same day for fast or difficult breathing, a fever lasting more than three days, ear pain, a child who won't drink, or unusual sleepiness. A fever with a rash, severe body ache or any bleeding needs a blood test, so please don't wait.",
      ].join("\n\n"),
    },
    {
      name: "Small habits for better sleep",
      photo: { url: `${P}/sleep.jpg`, alt: "A woman asleep beside a small night lamp" },
      description: [
        "Many patients come to the clinic because they sleep badly. Before choosing a medicine, the doctor will ask about your sleep in detail: when you go to bed, how long it takes to fall asleep, how often you wake, and how you feel in the morning.",
        "A few habits help everyone: go to bed and get up at the same time each day, weekends too; keep the bedroom dark, quiet and cool; put phones away an hour before bed; and avoid tea, coffee and cola after the afternoon and heavy meals late at night. A walk in daylight helps, too.",
        "Keep a simple sleep diary for two weeks before your follow-up: the time you went to bed and woke, and how rested you felt.",
        "Loud snoring with pauses in breathing, or falling asleep while driving, needs a check by a physician. If worry or low mood keeps you awake, please say so; counselling can help alongside.",
        "If another doctor has prescribed sleeping tablets, don't stop them suddenly; ask that doctor first.",
      ].join("\n\n"),
    },
    {
      name: "Thyroid, diabetes and blood pressure: keep your tablets",
      photo: { url: `${P}/other-tablets.jpg`, alt: "An older couple checking blood pressure at home" },
      description: [
        "Many patients who come for homoeopathy also take tablets for thyroid, diabetes or blood pressure. Please keep taking them exactly as prescribed.",
        "Stopping them can be dangerous: blood sugar and blood pressure can rise within days, and thyroid levels fall over a few weeks, often without warning signs.",
        "Keep your regular blood tests and check-ups with the doctor who prescribed them, and bring the reports to your homoeopathy follow-ups too. Any change in dose is decided by that doctor, based on your reports.",
        "Bring a list of all your medicines, with their doses, to your first visit, and tell us whenever a dose changes.",
        "Go to a hospital straight away for chest pain, sudden weakness of the face, arm or leg, slurred speech, confusion, or a very high or very low sugar reading with drowsiness.",
      ].join("\n\n"),
    },
  ],
  gallery: [
    { url: `${P}/consultation-room.jpg`, alt: "A doctor taking notes while talking with a patient", caption: "A consultation room" },
    { url: `${P}/waiting-area.jpg`, alt: "A bright waiting area with chairs and a reception desk", caption: "The waiting area" },
  ],
  inquiries: [
    {
      name: "Pooja Kulkarni",
      phone: "2000001531",
      daysAgo: 0,
      preferredInDays: 3,
      preferredTime: "morning",
      doctor: "Dr. Kavita Inamdar",
      message: "First consultation for my daughter, 6, who has had four colds since June.",
      status: "new",
    },
    { name: "Sandeep Rane", phone: "2000001532", daysAgo: 1, preferredTime: "evening", message: "Acidity for a year. Can I come after 6 pm on a weekday?", status: "new" },
    {
      name: "Farida Shaikh",
      phone: "2000001533",
      email: "farida.s@example.com",
      daysAgo: 3,
      preferredInDays: 4,
      doctor: "Dr. Kavita Inamdar",
      message: "I am five months pregnant and have trouble sleeping. My gynaecologist knows I am asking.",
      status: "contacted",
    },
    { name: "Mahesh Patil", phone: "2000001534", daysAgo: 8, doctor: "Dr. Rohan Mehta", message: "Follow-up for knee pain, please; Sunday morning if possible.", status: "booked" },
  ],
};
