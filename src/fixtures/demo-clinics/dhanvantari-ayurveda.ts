import { demoPhotos } from "@/lib/demo-photos";
import type { DemoClinic } from "./types";

const P = demoPhotos("dhanvantari-ayurveda");

/**
 * FICTIONAL demo Ayurveda clinic for the Tulsi design (Ayurveda clinics,
 * Design 1). Every name, number, registration and address is made up; phone
 * numbers are +91 20000 0xxxx, which no real number can be. Photos: Pexels
 * and Unsplash (demo-photos/dhanvantari-ayurveda/CREDITS.md).
 *
 * Two physicians: the founder (Kayachikitsa) and a Panchakarma physician,
 * with Panchakarma rooms, so the design's Panchakarma section shows. The
 * notes are written the way an Ayurvedic physician would write them in the
 * dashboard, for patients. NMC / NCISM: no promises of results, no "cure",
 * no "no side effects" or "100% natural / safe", no superlatives;
 * conditions are listed as what patients come for, and other treatment is
 * never to be stopped.
 */
export const DHANVANTARI_AYURVEDA: DemoClinic = {
  key: "dhanvantari-ayurveda",
  subdomain: "dhanvantariayurveda",
  siteTemplateId: "t14",
  themeKey: "ayurveda",
  name: "Dhanvantari Ayurveda Clinic",
  category: { slug: "ayurveda", name: "Ayurveda Clinic", plural: "Ayurveda Clinics" },
  tagline: "Classical Ayurveda, explained simply and practised with care",
  shortDescription:
    "An Ayurveda clinic and Panchakarma centre in Sadashiv Peth, Pune: unhurried consultations, diet and routine advice through the seasons, and therapies planned by the physician, alongside your other doctors.",
  about: [
    "Dhanvantari opened in an old wada on Tilak Road in 2009. Patients come for joint and back pain, acidity and digestion, skin problems, stress and sleep, period problems, and for advice on food and routine through the seasons.",
    "Dr. Vasudha Kulkarni, the founder, is an Ayurvedic physician with an MD in Kayachikitsa. Dr. Aniket Deshpande has an MD in Panchakarma and plans and supervises every therapy course at the clinic.",
    "Every new patient has a long first consultation, with the pulse and the traditional examination alongside blood pressure, weight and reports. Medicines come from licensed Ayurvedic pharmacies, and the clinic works alongside your family doctor and specialists, never in place of them.",
  ],
  yearStarted: 2009,
  languages: ["Marathi", "Hindi", "English", "Kannada"],
  logo: { url: `${P}/logo.jpg`, alt: "Dhanvantari Ayurveda Clinic logo" },
  cover: { url: `${P}/cover.jpg`, alt: "A therapist pressing warm herbal compresses during a therapy" },
  address: {
    line1: "Ground floor, Kelkar Wada, 1142 Sadashiv Peth",
    line2: "Tilak Road",
    area: { slug: "sadashiv-peth", name: "Sadashiv Peth" },
    city: { slug: "pune", name: "Pune", state: "Maharashtra" },
    pincode: "411030",
    landmark: "Near Hirabaug Chowk",
    parkingNote: "Two-wheeler parking in the wada courtyard; car parking on the lane behind. The clinic is on the ground floor.",
  },
  geo: { lat: 18.5048, lng: 73.8517 },
  phones: ["2000001601", "2000001602"],
  whatsapp: "2000001601",
  email: "namaste@dhanvantariayurveda.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Dhanvantari+Ayurveda+Clinic+Sadashiv+Peth",
    instagram: "https://www.instagram.com/",
    youtube: "https://www.youtube.com/",
  },
  is24x7: false,
  timings: [
    ...[1, 2, 3, 4, 5, 6].map((day) => ({
      day,
      slots: [
        { open: "09:00", close: "13:00" },
        { open: "17:00", close: "20:00" },
      ],
    })),
  ],
  appointmentNote:
    "First consultations are by appointment and take 45 to 60 minutes. Therapies and Panchakarma are booked after a consultation, in the morning slots.",
  services: [
    { group: "Consultations", name: "First consultation", description: "Your history, prakriti and the traditional examination, with the plan explained." },
    { group: "Consultations", name: "Follow-up consultation", description: "Every two to four weeks, to adjust medicines, food and routine." },
    { group: "Consultations", name: "Diet and routine advice", description: "A written plan for meals, sleep and exercise, adapted to the season." },
    { group: "Panchakarma", name: "Panchakarma assessment", description: "Whether a course suits you, and which therapies, after an examination." },
    { group: "Panchakarma", name: "Virechana", description: "Therapeutic purgation, with preparation beforehand and a graded diet after." },
    { group: "Panchakarma", name: "Basti course", description: "Medicated oil and herbal enemas, given over a set number of days." },
    { group: "Panchakarma", name: "Nasya", description: "Medicated oil given through the nose, as a short course." },
    { group: "Therapies", name: "Abhyanga", description: "Full-body massage with warm medicated oil." },
    { group: "Therapies", name: "Shirodhara", description: "A steady stream of warm oil poured over the forehead." },
    { group: "Therapies", name: "Swedana", description: "Herbal steam, usually after an oil massage." },
    { group: "Therapies", name: "Kati basti and Janu basti", description: "Warm oil held over the lower back or the knee in a ring of dough." },
    { group: "Therapies", name: "Patra pinda sweda", description: "Warm compresses of herbal leaves, pressed over aching joints and muscles." },
    { group: "What patients come for", name: "Joint and back pain", description: "Alongside your orthopaedic surgeon's or physiotherapist's care." },
    { group: "What patients come for", name: "Acidity and digestive problems", description: "Acidity, bloating, constipation and irregular appetite." },
    { group: "What patients come for", name: "Skin problems", description: "Eczema, acne and psoriasis, alongside your dermatologist's care." },
    { group: "What patients come for", name: "Stress and sleep", description: "Trouble sleeping, tiredness and feeling on edge." },
    { group: "What patients come for", name: "Period problems and PCOS", description: "Alongside your gynaecologist's care and reports." },
    { group: "What patients come for", name: "Weight and lifestyle", description: "Food, exercise and routine, with regular checks of weight and reports." },
    { group: "What patients come for", name: "Migraine", description: "With a headache diary to follow what sets it off." },
  ],
  facilities: [
    { name: "Panchakarma rooms", description: "Separate rooms for men and women, each with its own bath." },
    { name: "In-house dispensary", description: "Medicines from licensed Ayurvedic pharmacies, labelled with how to take them." },
    { name: "Quiet consultation room", description: "A private room for the long first consultation." },
    { name: "Courtyard waiting area", description: "Seating in the wada's courtyard, beside the tulsi vrindavan." },
  ],
  equipment: [
    { name: "Panchakarma table (droni)" },
    { name: "Shirodhara stand" },
    { name: "Steam chamber (Swedana)" },
    { name: "Digital BP monitor" },
    { name: "Weighing scale and height chart" },
  ],
  doctors: [
    {
      name: "Dr. Vasudha Kulkarni",
      specialty: "Ayurvedic physician",
      qualifications: "BAMS, MD (Ayurveda) Kayachikitsa",
      role: "Founder",
      photo: { url: `${P}/doctor-1.jpg`, alt: "Dr. Vasudha Kulkarni, Ayurvedic physician" },
    },
    {
      name: "Dr. Aniket Deshpande",
      specialty: "Panchakarma physician",
      qualifications: "BAMS, MD (Ayurveda) Panchakarma",
      photo: { url: `${P}/doctor-2.jpg`, alt: "Dr. Aniket Deshpande, Panchakarma physician" },
    },
  ],
  awards: [
    { title: "Registered Ayurvedic practitioners", awardingBody: "Maharashtra Council of Indian Medicine", year: 2006 },
    { title: "Registered clinic", awardingBody: "Pune Municipal Corporation", year: 2009 },
  ],
  registration: { authority: "Pune Municipal Corporation", number: "DEMO-PMC-2009-0418" },
  insurance: { cashless: false, providers: [] },
  procedures: [
    {
      name: "Your first Ayurvedic consultation",
      photo: { url: `${P}/first-consultation.jpg`, alt: "A cup of tulsi tea with tulsi leaves and lime slices" },
      description: [
        "The first consultation takes 45 minutes to an hour. Ayurveda plans care for the person as well as the complaint, so the physician needs to know how you live as well as what is wrong.",
        "You will be asked about the problem in your own words, and then about your appetite and digestion, sleep, energy, bowel habits, the foods you like, the seasons that trouble you, your work and your family's health. These answers help the physician understand your prakriti, your natural constitution.",
        "The examination includes the pulse, the tongue, the eyes and the skin, alongside blood pressure, weight and a look at your reports. Please bring every report and prescription, and the medicines you take in their boxes. If you can, come with a light stomach: the pulse is easiest to read before a meal.",
        "At the end, the physician explains the plan in three parts: what to eat, how to set your routine, and any medicines or therapies, with how long to take them and when to come back.",
      ].join("\n\n"),
    },
    {
      name: "Panchakarma: what it involves, and who it is for",
      photo: { url: `${P}/panchakarma.jpg`, alt: "Warm herbal oil being poured during a therapy" },
      description: [
        "Panchakarma means 'five actions': five cleansing therapies described in the classical texts. It is not a massage package or a spa visit, but a course of treatment planned by a physician after an examination.",
        "A course has three stages. First comes preparation, with medicated ghee taken for a few days, oil massage and herbal steam. Then come the main therapies chosen for you, such as virechana or a basti course. Last is a graded diet, from thin rice gruel back to ordinary meals over several days.",
        "Not every therapy suits everyone. Pregnancy, some heart and kidney conditions, a recent illness or frailty can rule some of them out, and children and older people need special care. The physician will explain what is planned, and why, before you agree to it.",
        "Plan for the course: some days need you at the clinic in the morning, with a light routine at home and no travel. Please keep taking medicines other doctors have prescribed, and tell us about them.",
      ].join("\n\n"),
    },
    {
      name: "Eating with the seasons",
      photo: { url: `${P}/seasons.jpg`, alt: "Fresh amla in a woven basket" },
      description: [
        "Ayurveda divides the year into six seasons, and suggests that food and routine change with them. The idea is simple: eat what helps the body cope with the weather of the moment.",
        "In the cold months, from mid-November to mid-March, digestion is usually strong. Warm, freshly cooked meals, seasonal vegetables, a little ghee and fruits such as amla suit most people, with an oil massage before the bath.",
        "Spring is a time for lighter meals and more exercise. In the heat of summer, choose light, cooling food such as buttermilk and fruit, drink enough water and avoid the midday sun.",
        "In the monsoon, digestion is weak and infections spread easily: eat freshly cooked, warm food, drink boiled water and go easy on raw salads and street food. In autumn, after the rains, keep meals simple and less spicy.",
        "These are general suggestions. If you have diabetes, kidney disease or another condition, your physician will adjust them for you.",
      ].join("\n\n"),
    },
    {
      name: "Turmeric, ginger and kitchen herbs: what to know",
      photo: { url: `${P}/kitchen-herbs.jpg`, alt: "A glass of turmeric milk beside ginger, cinnamon and spices" },
      description: [
        "Many Indian kitchens already hold herbs that Ayurveda uses: turmeric, ginger, tulsi, cumin, ajwain, fennel and cinnamon. In everyday cooking, in the amounts used in food, they are part of a normal diet.",
        "Taken in larger amounts, as powders, capsules or home remedies, they act more like medicines. Turmeric and ginger in large doses can upset the stomach and can add to the effect of blood thinners. Some herbs are not advised in pregnancy, before an operation or with certain medicines.",
        "So please ask before taking herbs as remedies, especially if you take medicines for blood pressure, diabetes, thyroid or blood thinning, or are pregnant or breastfeeding. Tell your other doctors too.",
        "A cup of turmeric milk at night or a little ginger in tea is fine for most people. It is the large, regular doses taken without advice that need care.",
      ].join("\n\n"),
    },
    {
      name: "Taking Ayurvedic medicines safely",
      photo: { url: `${P}/medicines.jpg`, alt: "Glass jars of dried herbs and a marble mortar and pestle" },
      description: [
        "Ayurvedic medicines are medicines. They are made under licence, and the label on each pack should carry the maker's licence number, a batch number and an expiry date. Please buy them only from licensed pharmacies or the clinic's dispensary.",
        "Take the dose and the course your physician gives you, at the times written on the label. Some medicines are taken before food and some after, with warm water, honey or ghee as advised. Come back for a review rather than continuing a medicine on your own.",
        "Some classical preparations, called rasa medicines, contain processed minerals or metals. They are prescribed only after an examination, for a set period, and sometimes with blood tests. Never take them without a physician's advice, and never give them to children on your own.",
        "Do not stop medicines another doctor has prescribed, such as insulin, blood pressure or thyroid tablets. Tell every doctor what you take, and bring all your medicines to each follow-up.",
      ].join("\n\n"),
    },
  ],
  gallery: [
    { url: `${P}/therapy-room.jpg`, alt: "A footbath of milk and rose petals in a brass basin", caption: "Padabhyanga in the therapy room" },
    { url: `${P}/reception.jpg`, alt: "A brass bowl of water with a flower floating in it", caption: "Welcome at the reception" },
  ],
  inquiries: [
    {
      name: "Madhuri Apte",
      phone: "2000001631",
      daysAgo: 0,
      preferredInDays: 2,
      preferredTime: "morning",
      doctor: "Dr. Vasudha Kulkarni",
      message: "First consultation for acidity and poor sleep. I also take thyroid tablets.",
      status: "new",
    },
    { name: "Shrikant Pawar", phone: "2000001632", daysAgo: 1, preferredTime: "evening", message: "Knee pain for two years. Would like to ask about Janu basti.", status: "new" },
    {
      name: "Neha Gokhale",
      phone: "2000001633",
      email: "neha.g@example.com",
      daysAgo: 3,
      preferredInDays: 5,
      doctor: "Dr. Aniket Deshpande",
      message: "Would like to know if a Panchakarma course suits me, and how many days it takes.",
      status: "contacted",
    },
    { name: "Prakash Joshi", phone: "2000001634", daysAgo: 9, doctor: "Dr. Vasudha Kulkarni", message: "Follow-up, please; my medicines are almost over.", status: "booked" },
  ],
};
