import { demoPhotos } from "@/lib/demo-photos";
import type { DemoDoctor } from "./types";

/**
 * Dr. Nikhil Panicker — FICTIONAL Ayurveda physician in Wakad and Pimple
 * Nilakh, Pune, trained in Kerala. Demo doctor for doctor design "Tamra"
 * (slot t14, Ayurveda doctors' design 3). Not a real person, clinic or
 * registration. All photos are Pexels stock (public/templates/specialty/CREDITS.md).
 */

const IMG = demoPhotos("nikhil-panicker");

export const NIKHIL_PANICKER: DemoDoctor = {
  key: "nikhil-panicker",
  subdomain: "drnikhilpanicker",
  firstName: "Nikhil",
  lastName: "Panicker",
  gender: "male",
  photo: { url: `${IMG}/portrait-square.jpg`, alt: "Dr. Nikhil Panicker, Ayurveda physician in Wakad, Pune (demo photo)" },
  languages: ["English", "Malayalam", "Hindi", "Marathi"],
  practiceSinceYear: 2017,
  city: { slug: "pune", name: "Pune", state: "Maharashtra" },
  council: { slug: "maharashtra-council-of-indian-medicine", name: "Maharashtra Council of Indian Medicine" },
  registration: { number: "DEMO-I-2017-31842", year: 2017 },
  qualifications: [
    { degree: { slug: "bams", name: "BAMS" }, institute: "Vaidyaratnam Ayurveda College, Ollur, Thrissur", year: 2013 },
    { degree: { slug: "md-ayurveda", name: "MD (Ayurveda)" }, specialization: "Kayachikitsa", institute: "Government Ayurveda College, Thiruvananthapuram", year: 2017 },
  ],
  practitionerType: "consultant",
  systemOfMedicine: "ayurveda",
  primarySpecialty: { slug: "ayurvedic-doctor", name: "Ayurvedic Doctor", plural: "Ayurvedic Doctors" },
  secondarySpecialties: [],
  services: [
    { name: "Ayurvedic consultation and prakriti assessment", description: "Your history, the eight-fold examination and your constitution, with a written plan you take home." },
    { name: "Follow-up consultation", description: "Every two to four weeks, to see how the plan is working and adjust it." },
    { name: "Diet and seasonal routine plan", description: "Meals, sleep and exercise written down for you, and changed with the season." },
    { name: "Panchakarma assessment", description: "Whether a course suits you, and which therapies, after an examination and your reports." },
    { name: "Virechana", description: "Therapeutic purgation, with preparation beforehand and a graded diet after." },
    { name: "Kashaya basti course", description: "Herbal decoction enemas alternated with oil enemas, over a set number of days." },
    { name: "Nasya", description: "Medicated oil given through the nose, as a short course." },
    { name: "Abhyanga", description: "Full-body massage with warm medicated oil, chosen for you." },
    { name: "Elakizhi", description: "Warm bundles of herbal leaves pressed over painful joints and muscles." },
    { name: "Njavarakizhi", description: "Warm bundles of njavara rice cooked in milk and herbs, after an oil massage." },
    { name: "Pizhichil", description: "Warm oil poured from cloths over the body by two therapists." },
    { name: "Shirodhara", description: "A steady stream of warm oil poured over the forehead." },
  ],
  conditionsTreated: [
    "Joint and back pain",
    "Neck pain and spondylosis",
    "Sciatica",
    "Frozen shoulder",
    "Acidity and indigestion",
    "Constipation and bloating",
    "Psoriasis and eczema",
    "Stress and poor sleep",
    "Migraine",
    "Allergic cold and sinusitis",
    "Diabetes and weight",
    "Recovery after an illness",
  ],
  clinics: [
    {
      name: "Panicker Ayurveda Clinic",
      type: "own_clinic",
      addressLine1: "Ground floor, Shubham Arcade, Datta Mandir Road",
      addressLine2: "Near the Wakad Chowk bus stop",
      area: { slug: "wakad", name: "Wakad" },
      pincode: "411057",
      geo: { lat: 18.5993, lng: 73.7625 },
      phone: "2000000199",
      timings: [1, 2, 3, 4, 5, 6].map((day) => ({
        day,
        slots:
          day === 6
            ? [{ open: "09:30", close: "14:00" }]
            : [
                { open: "09:30", close: "13:00" },
                { open: "17:00", close: "20:30" },
              ],
      })),
      appointmentNote: "The first consultation takes about 45 minutes. Kerala therapies and Panchakarma by appointment, with men and women therapists.",
      fee: 700,
      showFee: true,
    },
    {
      name: "Panicker Ayurveda, Pimple Nilakh",
      type: "own_clinic",
      addressLine1: "Office 3, Ganga Residency, Vishal Nagar Road",
      area: { slug: "pimple-nilakh", name: "Pimple Nilakh" },
      pincode: "411027",
      geo: { lat: 18.5806, lng: 73.7884 },
      phone: "2000000200",
      timings: [2, 4].map((day) => ({ day, slots: [{ open: "17:30", close: "20:30" }] })),
      appointmentNote: "Tuesday and Thursday evenings, consultations only.",
      fee: 700,
      showFee: true,
    },
  ],
  mobile: "2000000199",
  whatsapp: "2000000199",
  email: "care@panickerayurveda.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Panicker+Ayurveda+Wakad",
    instagram: "https://www.instagram.com/",
  },
  shortBio: "Kerala-trained Ayurveda physician in Wakad and Pimple Nilakh, Pune, with an MD in Kayachikitsa: joint, spine, skin and digestive care, and Kerala therapies, since 2017.",
  fullBio:
    "<p>Dr. Nikhil Panicker is an <strong>Ayurveda physician</strong> trained in Kerala, with a BAMS from Vaidyaratnam Ayurveda College, Ollur, and an MD in Kayachikitsa, Ayurveda's internal medicine, from Government Ayurveda College, Thiruvananthapuram. He sees patients for joint and spine problems, skin conditions, digestion, sleep and lifestyle diseases.</p>" +
    "<p>He brings the Kerala therapies he learnt at home, such as elakizhi, njavarakizhi and pizhichil, to his clinic in Wakad, given by trained therapists and only after a consultation. Every plan is written down, and patients are asked to keep seeing their other doctors and to bring their reports.</p>" +
    "<ul><li>Kayachikitsa</li><li>Kerala therapies</li><li>Panchakarma</li><li>Joint and spine care</li></ul>",
  awards: [{ title: "Gold medal, final-year BAMS", awardingBody: "Kerala University of Health Sciences", year: 2013 }],
  memberships: [
    { name: "Ayurveda Medical Association of India (AMAI)", since: 2013 },
    { name: "National Integrated Medical Association (NIMA)", since: 2018 },
  ],
  interests: ["Kalaripayattu", "Carnatic violin", "Monsoon treks in the Sahyadris", "Cooking a Kerala sadya"],
  interestsPhoto: {
    url: `${IMG}/beyond.jpg`,
    alt: "The backwaters seen through the window of a wooden boat (demo photo)",
    caption: "Home, on the backwaters",
  },
  interestsStory: {
    title: "Between two monsoons",
    body: [
      "I grew up in a village near Alappuzha, where the backwaters come right up to the house and the monsoon arrives in June like a train on time. My grandfather was a vaidyan who made his own oils in a big bronze uruli in the courtyard, and I spent most of my school holidays stirring it.",
      "Pune has its own monsoon, softer and greener, and I have come to love it. On Sunday mornings in July and August a few of us walk up one of the forts near the city, slowly, and come back soaked and very hungry.",
      "I learnt kalaripayattu as a boy and still practise twice a week at a small kalari in Pimple Saudagar. It taught me more about the body, and about breathing, than any textbook.",
      "Every December I go home for two weeks. We cook a full sadya on a banana leaf for the family, I play the violin badly for my mother, and I come back to Pune with a suitcase of fresh curry leaves.",
    ].join("\n\n"),
  },
  gallery: [
    { url: `${IMG}/clinic-1.jpg`, alt: "Bottles of herbal oils on a wooden table (demo photo)", caption: "Medicated oils" },
    { url: `${IMG}/clinic-2.jpg`, alt: "A copper water vessel on a stone wall (demo photo)", caption: "Copper vessel" },
    { url: `${IMG}/clinic-3.jpg`, alt: "Hands grinding dried herbs in a stone mortar (demo photo)", caption: "Preparing herbs" },
    { url: `${IMG}/clinic-4.jpg`, alt: "Jars of dried herbs on a small wooden table among green plants (demo photo)", caption: "Dried herbs" },
  ],
  showHealthTips: true,
  inquiries: [
    {
      name: "Rahul Kulkarni",
      phone: "2000000356",
      email: "rahul.k@example.com",
      daysAgo: 0,
      preferredInDays: 2,
      preferredTime: "evening",
      clinic: 0,
      message: "Lower back pain for three months, worse after long hours at the desk. My orthopaedic doctor suggested physiotherapy; can I also see you?",
      status: "new",
    },
    {
      name: "Anjali Thomas",
      phone: "2000000357",
      daysAgo: 1,
      preferredInDays: 3,
      preferredTime: "morning",
      clinic: 0,
      message: "I would like to know if njavarakizhi is suitable for my mother, who is 68 and has knee pain.",
      status: "new",
    },
    {
      name: "Vikram Joshi",
      phone: "2000000358",
      email: "vikram.joshi@example.com",
      daysAgo: 4,
      preferredTime: "evening",
      clinic: 1,
      message: "Psoriasis on the elbows for some years. Is the Pimple Nilakh clinic open on Thursday?",
      status: "contacted",
    },
    {
      name: "Meera Iyer",
      phone: "2000000359",
      daysAgo: 9,
      preferredInDays: -1,
      preferredTime: "morning",
      clinic: 0,
      message: "Follow-up after the first course of therapies for my shoulder.",
      status: "booked",
    },
    {
      name: "Sachin Pawar",
      phone: "2000000360",
      daysAgo: 18,
      preferredTime: "any",
      message: "Do you give Shirodhara on Sundays?",
      status: "closed",
    },
  ],
  portfolioTemplateId: "t14",
};
