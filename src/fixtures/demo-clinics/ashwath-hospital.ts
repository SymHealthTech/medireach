import { demoPhotos } from "@/lib/demo-photos";
import type { DemoClinic } from "./types";

const P = demoPhotos("ashwath-hospital");

/**
 * FICTIONAL demo hospital for the Serene Care hospital design: a bone and
 * joint (orthopaedic) hospital. Every name, number, registration and address
 * is made up; phone numbers are +91 20000 0xxxx, which no real number can be.
 * Photos: Pexels and Unsplash (demo-photos/ashwath-hospital/CREDITS.md).
 */
export const ASHWATH_HOSPITAL: DemoClinic = {
  kind: "hospital",
  key: "ashwath-hospital",
  subdomain: "ashwathhospital",
  siteTemplateId: "t4",
  themeKey: "small-hospital",
  name: "Ashwath Bone and Joint Hospital",
  category: { slug: "orthopaedic-hospital", name: "Orthopaedic Hospital", plural: "Orthopaedic Hospitals" },
  tagline: "Joint replacement, spine surgery, fractures and sports injuries in Baner, with physiotherapy under one roof",
  shortDescription: "A 10-bed orthopaedic hospital in Baner, Pune: 24×7 trauma care, knee and hip replacement, spine surgery, sports injuries and physiotherapy since 2016.",
  about: [
    "Dr. Nikhil Ashwath Rao started the hospital in Baner in 2016 with one aim: that a person with a broken bone or a painful joint should get the right treatment quickly, from a team that also helps them walk again.",
    "Joint replacement, spine and sports surgeons work alongside an anaesthetist and a team of physiotherapists. Digital X-ray, a modular operation theatre with a C-arm and a physiotherapy gym are in the same building, so most patients go from diagnosis to rehabilitation without leaving the hospital.",
    "The trauma desk is open day and night for accidents and falls, and most planned operations are covered by cashless insurance.",
  ],
  yearStarted: 2016,
  languages: ["Marathi", "Hindi", "English", "Kannada"],
  logo: { url: `${P}/logo.jpg`, alt: "Ashwath Bone and Joint Hospital logo" },
  cover: { url: `${P}/cover.jpg`, alt: "A physiotherapist guiding a patient through a shoulder exercise" },
  address: {
    line1: "Ashwath, Survey No. 48/2, Baner Road",
    line2: "Near Balewadi Phata",
    area: { slug: "baner", name: "Baner" },
    city: { slug: "pune", name: "Pune", state: "Maharashtra" },
    pincode: "411045",
    landmark: "Opposite the Baner bus depot",
    parkingNote: "Parking in the basement; a ramp and wheelchairs at the entrance.",
  },
  geo: { lat: 18.5642, lng: 73.7769 },
  phones: ["2000000601", "2000000602"],
  whatsapp: "2000000601",
  email: "care@ashwathhospital.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Ashwath+Bone+and+Joint+Hospital+Baner",
    youtube: "https://www.youtube.com/",
    facebook: "https://www.facebook.com/",
  },
  is24x7: true,
  timings: [1, 2, 3, 4, 5, 6].map((day) => ({
    day,
    slots: [
      { open: "09:30", close: "13:30" },
      { open: "17:00", close: "20:00" },
    ],
  })),
  appointmentNote: "OPD by appointment. Accident and fracture patients are seen at any hour.",
  emergencyPhone: "2000000600",
  visitingHours: "11 am to 1 pm and 5 pm to 7 pm, two visitors per patient. One attendant may stay overnight.",
  beds: {
    total: 10,
    types: [
      { type: "Private room", count: 4 },
      { type: "Twin sharing", count: 4 },
      { type: "Recovery (HDU)", count: 2 },
    ],
  },
  services: [
    { group: "Joint replacement", name: "Knee replacement", description: "Total and partial knee replacement, with walking on the same or next day." },
    { group: "Joint replacement", name: "Hip replacement", description: "Total hip replacement for arthritis and hip fractures." },
    { group: "Spine", name: "Back and neck pain clinic", description: "Diagnosis and treatment of slipped disc, sciatica and neck pain, mostly without surgery." },
    { group: "Spine", name: "Spine surgery", description: "Microdiscectomy, decompression and fixation for nerve compression and fractures." },
    { group: "Trauma and fractures", name: "24×7 trauma care", description: "Accidents, falls and fractures seen at any hour by an orthopaedic surgeon." },
    { group: "Trauma and fractures", name: "Fracture fixation", description: "Plaster, plates, nails and screws, with a C-arm in the theatre." },
    { group: "Sports medicine", name: "Arthroscopy", description: "Keyhole surgery for ligament and cartilage injuries of the knee and shoulder." },
    { group: "Sports medicine", name: "Sports injury clinic", description: "Sprains, tendon injuries and return-to-sport plans." },
    { group: "Rehabilitation", name: "Physiotherapy", description: "Exercise programmes after surgery and for back, neck and joint pain." },
    { group: "Rehabilitation", name: "Osteoporosis care", description: "Bone density checks and treatment to prevent fractures." },
  ],
  facilities: [
    { name: "Modular operation theatre", description: "With C-arm, laminar air flow and arthroscopy set." },
    { name: "Physiotherapy gym", description: "Exercise equipment and electrotherapy on the ground floor." },
    { name: "Digital X-ray", description: "X-ray in the building, read the same hour." },
    { name: "Recovery unit (HDU)", description: "Two beds for close monitoring after surgery." },
    { name: "Pharmacy", description: "Open 24×7 for admitted and emergency patients." },
    { name: "Cashless insurance desk", description: "Help with pre-authorisation and claims." },
  ],
  equipment: [
    { name: "C-arm" },
    { name: "Arthroscopy set" },
    { name: "Digital X-ray" },
    { name: "Bone density (DEXA) scanner" },
    { name: "Multipara monitors" },
    { name: "Continuous passive motion (CPM) machine" },
  ],
  doctors: [
    {
      name: "Dr. Nikhil Ashwath Rao",
      specialty: "Joint Replacement Surgeon",
      qualifications: "MBBS, MS (Orthopaedics), Fellowship in Arthroplasty",
      role: "Founder",
      photo: { url: `${P}/doctor-1.jpg`, alt: "Dr. Nikhil Ashwath Rao, joint replacement surgeon" },
    },
    {
      name: "Dr. Imran Pathan",
      specialty: "Spine Surgeon",
      qualifications: "MBBS, MS (Orthopaedics), Fellowship in Spine Surgery",
      photo: { url: `${P}/doctor-2.jpg`, alt: "Dr. Imran Pathan, spine surgeon" },
    },
    {
      name: "Dr. Kunal Jadhav",
      specialty: "Arthroscopy and Sports Surgeon",
      qualifications: "MBBS, DNB (Orthopaedics), Fellowship in Sports Medicine",
      photo: { url: `${P}/doctor-3.jpg`, alt: "Dr. Kunal Jadhav, arthroscopy and sports surgeon" },
    },
    {
      name: "Dr. Priya Fernandes",
      specialty: "Anaesthetist",
      qualifications: "MBBS, MD (Anaesthesiology)",
      photo: { url: `${P}/doctor-4.jpg`, alt: "Dr. Priya Fernandes, anaesthetist" },
    },
    {
      name: "Dr. Tanvi Mehta",
      specialty: "Physiotherapist",
      qualifications: "BPT, MPT (Musculoskeletal)",
      role: "Head of rehabilitation",
      photo: { url: `${P}/doctor-5.jpg`, alt: "Dr. Tanvi Mehta, physiotherapist" },
    },
  ],
  departments: [
    {
      name: "Joint Replacement",
      description: "Knee and hip replacement for arthritis, with walking from the next day and a clear plan back home.",
      doctors: ["Dr. Nikhil Ashwath Rao", "Dr. Priya Fernandes"],
    },
    { name: "Spine Care", description: "Back and neck pain, slipped disc and spine surgery.", doctors: ["Dr. Imran Pathan"] },
    { name: "Arthroscopy and Sports Medicine", description: "Ligament, cartilage and sports injuries.", doctors: ["Dr. Kunal Jadhav"] },
    { name: "Trauma and Emergency", description: "Accidents, falls and fractures, 24×7.", doctors: ["Dr. Nikhil Ashwath Rao", "Dr. Kunal Jadhav"] },
    { name: "Anaesthesia and Critical Care", description: "Safe anaesthesia and close monitoring after surgery.", doctors: ["Dr. Priya Fernandes"] },
    { name: "Physiotherapy and Rehabilitation", description: "Getting you moving again after surgery or injury.", doctors: ["Dr. Tanvi Mehta"] },
  ],
  procedures: [
    {
      name: "Knee and hip replacement",
      description:
        "When arthritis has worn away the cartilage and pain stops you from walking, sleeping or climbing stairs, a joint replacement can give you a smooth, painless joint again.\n\nThe surgeon replaces only the worn surfaces with metal and medical-grade plastic parts. Spinal anaesthesia is used, so most patients are awake but comfortable. You stand and take your first steps with the physiotherapist the same evening or the next morning.\n\nMost patients go home in three to four days, walk with a stick in three weeks and drive again in about six weeks. The surgeon explains the type of implant and the expected cost before you decide.",
      photo: { url: `${P}/joint-replacement.jpg`, alt: "Surgeons operating on a leg" },
    },
    {
      name: "Spine surgery",
      description:
        "Most back and neck pain gets better with medicines, posture changes and physiotherapy, and that is always tried first.\n\nSurgery is advised when a slipped disc or narrowing presses on a nerve and causes weakness, numbness or pain that does not settle. Microdiscectomy and decompression are done through a small cut with a microscope; fixation with screws is used for fractures and unstable spines.\n\nPatients usually walk the next day and go home in two to three days, with a physiotherapy plan for the weeks after.",
      photo: { url: `${P}/spine-surgery.jpg`, alt: "Spine surgery in the operation theatre" },
    },
    {
      name: "Fracture and trauma care",
      description:
        "Our trauma desk is open 24 hours. An orthopaedic surgeon sees every fracture, and digital X-ray is done on the spot.\n\nSimple fractures are set and put in a plaster or brace. Fractures that are displaced or involve a joint are fixed in the theatre with plates, nails or screws, using a C-arm so the surgeon can see the bone while fixing it.\n\nFollow-up X-rays check that the bone is healing, and physiotherapy starts as soon as it is safe.",
      photo: { url: `${P}/fracture-care.jpg`, alt: "A doctor reading a leg X-ray" },
    },
    {
      name: "Arthroscopy and sports injuries",
      description:
        "Arthroscopy is keyhole surgery for joints. Through two or three small cuts, the surgeon uses a camera to repair torn ligaments (such as the ACL), menisci and shoulder injuries.\n\nRecovery is quicker than with open surgery, and most patients go home the same or the next day. A sports physiotherapy plan follows, with clear milestones for returning to running and sport.",
      photo: { url: `${P}/sports-injury.jpg`, alt: "A shoulder examination" },
    },
    {
      name: "Physiotherapy and rehabilitation",
      description:
        "Good physiotherapy is half of a good recovery. Our physiotherapists start working with you on the day after surgery and continue in our gym once you go home.\n\nPrograms are made for knee and hip replacement, spine surgery, fractures and sports injuries, as well as for back, neck and shoulder pain without surgery. Home exercise sheets and video calls help you keep going between visits.",
      photo: { url: `${P}/physiotherapy.jpg`, alt: "A physiotherapist exercising a patient's leg" },
    },
  ],
  awards: [
    { title: "NABH entry-level certification", awardingBody: "NABH", year: 2023 },
    { title: "Registered nursing home", awardingBody: "Pune Municipal Corporation", year: 2016 },
    { title: "Biomedical waste management authorisation", awardingBody: "Maharashtra Pollution Control Board", year: 2024 },
  ],
  registration: { authority: "Pune Municipal Corporation", number: "DEMO-PMC-NH-2016-0512" },
  insurance: {
    cashless: true,
    providers: ["Star Health", "HDFC ERGO", "ICICI Lombard", "Niva Bupa", "Bajaj Allianz", "Care Health", "Medi Assist (TPA)", "CGHS"],
  },
  gallery: [
    { url: `${P}/xray-room.jpg`, alt: "The digital X-ray room", caption: "Digital X-ray" },
    { url: `${P}/knee-xray.jpg`, alt: "A knee X-ray", caption: "Joint assessment" },
    { url: `${P}/waiting-area.jpg`, alt: "Crutches in the waiting area", caption: "OPD waiting area" },
  ],
  inquiries: [
    {
      name: "Sunil Kale",
      phone: "2000000631",
      daysAgo: 0,
      preferredInDays: 1,
      preferredTime: "morning",
      doctor: "Dr. Nikhil Ashwath Rao",
      message: "Both knees painful for 5 years, doctor said replacement. Want a second opinion.",
      status: "new",
    },
    {
      name: "Ritu Sharma",
      phone: "2000000632",
      email: "ritu.s@example.com",
      daysAgo: 0,
      preferredTime: "evening",
      doctor: "Dr. Kunal Jadhav",
      message: "Twisted my knee playing football, swelling for a week.",
      status: "new",
    },
    { name: "Abdul Khan", phone: "2000000633", daysAgo: 1, doctor: "Dr. Imran Pathan", message: "Back pain going down the left leg for 2 months.", status: "contacted" },
    { name: "Shobha Pawar", phone: "2000000634", daysAgo: 4, doctor: "Dr. Tanvi Mehta", message: "Physiotherapy after my mother's hip fracture surgery.", status: "booked" },
  ],
};
