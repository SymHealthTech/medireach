import { demoPhotos } from "@/lib/demo-photos";
import type { DemoClinic } from "./types";

const P = demoPhotos("khushi-dental");

/**
 * FICTIONAL demo family dental clinic for the Sorbet design (dental clinics,
 * Design 3). Every name, number, registration and address is made up; phone
 * numbers are +91 20000 0xxxx, which no real number can be. Photos: Pexels
 * and Unsplash (demo-photos/khushi-dental/CREDITS.md).
 *
 * A clinic that sees a lot of children, to show the design with that kind
 * of practice. The guides are written the way a dentist would write them in
 * the dashboard, for parents. NMC / DCI: no promises of results, no
 * before/after photos, no superlatives, no "painless".
 */
export const KHUSHI_DENTAL: DemoClinic = {
  key: "khushi-dental",
  subdomain: "khushidental",
  siteTemplateId: "t10",
  themeKey: "dental",
  name: "Khushi Dental Care",
  category: { slug: "dental", name: "Dental Clinic", plural: "Dental Clinics" },
  tagline: "A dental clinic for children and their families",
  shortDescription:
    "A family dental clinic in Pimple Saudagar, Pune, with a children's dentist: first check-ups, fluoride and sealants, fillings for milk teeth, braces, and dental care for parents and grandparents.",
  about: [
    "Khushi opened in Pimple Saudagar in 2016. About half of the patients are children, from babies with their first teeth to teenagers with braces, and many of their parents and grandparents come here too.",
    "Dr. Rutuja Pawar is a paediatric dentist, trained to treat children and children with special needs. Dr. Aditya Sawant looks after adults: check-ups, fillings, root canals, crowns and dentures.",
    "The clinic has a small play corner, and children are given time to sit in the chair and meet the dentist before anything is done. Saturday mornings and weekday evenings are kept for school-going children.",
  ],
  yearStarted: 2016,
  languages: ["Marathi", "Hindi", "English"],
  logo: { url: `${P}/logo.jpg`, alt: "Khushi Dental Care logo" },
  cover: { url: `${P}/cover.jpg`, alt: "A dentist and a young patient giving a thumbs up" },
  address: {
    line1: "Shop 12, Ground floor, Rose Icon",
    line2: "Kunal Icon Road",
    area: { slug: "pimple-saudagar", name: "Pimple Saudagar" },
    city: { slug: "pune", name: "Pune", state: "Maharashtra" },
    pincode: "411027",
    landmark: "Opposite the Shivar Garden lane",
    parkingNote: "Parking for two-wheelers and a few cars in front of the building; pram-friendly entrance.",
  },
  geo: { lat: 18.5981, lng: 73.7987 },
  phones: ["2000001201", "2000001202"],
  whatsapp: "2000001201",
  email: "hello@khushidental.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Khushi+Dental+Care+Pimple+Saudagar",
    instagram: "https://www.instagram.com/",
    facebook: "https://www.facebook.com/",
  },
  is24x7: false,
  timings: [
    ...[1, 2, 3, 4, 5].map((day) => ({
      day,
      slots: [
        { open: "10:00", close: "13:00" },
        { open: "16:00", close: "20:30" },
      ],
    })),
    { day: 6, slots: [{ open: "09:00", close: "14:00" }] },
  ],
  appointmentNote: "Children are seen by appointment, so there is no long wait. Saturday mornings and weekday evenings are kept for school-going children.",
  services: [
    { group: "For children", name: "First dental check-up", description: "From the first tooth or the first birthday, with time to get used to the chair." },
    { group: "For children", name: "Fluoride varnish", description: "A quick coating painted on the teeth to help protect them from decay." },
    { group: "For children", name: "Pit and fissure sealants", description: "A thin protective layer on the grooves of back teeth, where decay often starts." },
    { group: "For children", name: "Fillings and pulp treatment for milk teeth", description: "Tooth-coloured fillings, and treatment of the nerve when decay has gone deep." },
    { group: "For children", name: "Space maintainers", description: "A small device that keeps space for an adult tooth when a milk tooth is lost early." },
    { group: "For children", name: "Habit counselling", description: "Help with thumb-sucking, dummy use and other habits that affect the teeth." },
    { group: "Braces", name: "Early bite check", description: "A look at how the jaws and teeth are growing, around age 7." },
    { group: "Braces", name: "Braces for teenagers", description: "Metal and ceramic braces, with regular adjustments." },
    { group: "Check-ups and cleaning", name: "Family check-ups", description: "Check-ups for parents and grandparents, with X-rays only when needed." },
    { group: "Check-ups and cleaning", name: "Scaling and polishing", description: "Tartar and stains removed, with advice on brushing and flossing." },
    { group: "Fillings, root canals and crowns", name: "Tooth-coloured fillings", description: "Composite fillings for decay and small chips." },
    { group: "Fillings, root canals and crowns", name: "Root canal treatment", description: "Cleaning and sealing the inside of an infected tooth, usually in one to three visits." },
    { group: "Fillings, root canals and crowns", name: "Crowns", description: "Caps for weak or root-canal-treated teeth." },
    { group: "Fillings, root canals and crowns", name: "Dentures", description: "Complete and partial dentures for older family members." },
  ],
  facilities: [
    { name: "Play corner", description: "Books, puzzles and a small table for children while they wait." },
    { name: "Child-sized instruments", description: "Smaller mirrors, tips and suction for little mouths." },
    { name: "Sterilisation area", description: "Instruments are cleaned, packed and sterilised in an autoclave after every patient." },
    { name: "Pram-friendly entrance", description: "Ground-floor clinic with a ramp and room for prams." },
  ],
  equipment: [{ name: "RVG digital X-ray" }, { name: "Intraoral camera" }, { name: "Class B autoclave" }, { name: "Rotary endodontic motor" }, { name: "Ultrasonic scaler" }, { name: "Curing light" }],
  doctors: [
    {
      name: "Dr. Rutuja Pawar",
      specialty: "Paediatric dentist",
      qualifications: "BDS, MDS (Paediatric and Preventive Dentistry)",
      role: "Founder",
      photo: { url: `${P}/doctor-1.jpg`, alt: "Dr. Rutuja Pawar, paediatric dentist" },
    },
    {
      name: "Dr. Aditya Sawant",
      specialty: "Dental surgeon",
      qualifications: "BDS, Certificate course in Endodontics",
      photo: { url: `${P}/doctor-2.jpg`, alt: "Dr. Aditya Sawant, dental surgeon" },
    },
  ],
  awards: [
    { title: "Registered dental clinic", awardingBody: "Pimpri Chinchwad Municipal Corporation", year: 2016 },
    { title: "Biomedical waste management authorisation", awardingBody: "Maharashtra Pollution Control Board", year: 2024 },
  ],
  registration: { authority: "Pimpri Chinchwad Municipal Corporation", number: "DEMO-PCMC-2016-0418" },
  insurance: { cashless: false, providers: [] },
  procedures: [
    {
      name: "Your child's first visit",
      photo: { url: `${P}/first-visit.jpg`, alt: "A dentist showing a child how to brush on a model of teeth" },
      description: [
        "A child's first dental visit is due when the first tooth comes in, or by the first birthday. It is short and friendly: the aim is for the clinic to feel familiar long before any treatment is ever needed.",
        "Little ones usually sit on a parent's lap. The dentist counts the teeth, looks at the gums and checks for early signs of decay, then shows you how to brush your child's teeth and how much toothpaste to use. There is time to ask about feeding, dummies, thumb-sucking and teething.",
        "Older children can sit in the chair, ride it up and down and hold the mirror themselves. Nothing is done until your child is ready, and if they are upset, the visit is simply tried again another day.",
        "At home, talk about the visit in a simple, positive way: the dentist is going to count your teeth. Please avoid words like hurt or injection, and try a morning appointment, when children are fresh.",
      ].join("\n\n"),
    },
    {
      name: "Fluoride varnish and sealants",
      photo: { url: `${P}/sealants.jpg`, alt: "A dentist checking a boy's teeth" },
      description: [
        "Fluoride varnish is a thin coating painted on the teeth with a small brush. It sets in seconds and helps make the enamel stronger. Children who get cavities easily may have it two to four times a year. Afterwards, avoid hot drinks and brushing for a few hours.",
        "Sealants are a thin plastic coating placed on the chewing surfaces of the back teeth, which have deep grooves where food and germs collect. They are usually placed on the first adult molars at around age 6 or 7, and on the second molars at around 12.",
        "Neither treatment needs an injection or drilling. The tooth is cleaned and dried, the sealant is painted on and hardened with a blue light, and the whole visit takes about 20 minutes.",
        "Sealants are checked at every visit and touched up if a part wears away. They work alongside brushing twice a day and keeping sweets to mealtimes; they do not replace them.",
      ].join("\n\n"),
    },
    {
      name: "Fillings for milk teeth",
      photo: { url: `${P}/milk-teeth.jpg`, alt: "A dentist examining a boy's teeth" },
      description: [
        "Milk teeth fall out, so parents often ask why a cavity in one needs a filling. Milk teeth hold space for the adult teeth and help children chew and speak, and some of them stay until the age of 11 or 12. A cavity that is left can cause pain, an infection or an abscess.",
        "Small cavities are cleaned and filled with a tooth-coloured filling. The tooth is numbed with a numbing gel first and then a small injection if needed; most children only feel pressure and hear the sound of the instruments.",
        "If decay has reached the nerve, a pulp treatment cleans out the infected part and a crown may be placed to protect the tooth until it falls out on its own.",
        "After a filling, your child can eat once the numbness wears off, usually within two hours. Watch that they do not bite their numb lip or cheek.",
      ].join("\n\n"),
    },
    {
      name: "Braces for children and teens",
      photo: { url: `${P}/braces.jpg`, alt: "A model of teeth with coloured braces" },
      description: [
        "An early bite check at around age 7 shows how the jaws and teeth are growing. Most children do not need anything at that age, but a few problems, such as a crossbite, are easier to treat while the jaws are still growing.",
        "Braces are usually fitted between 11 and 14, when most adult teeth have come in. Small brackets are fixed to the teeth and joined with a wire, which is adjusted every four to six weeks. Teenagers can choose metal or tooth-coloured ceramic brackets, and the elastics come in many colours.",
        "Teeth feel sore for a few days after each adjustment; soft food helps. Avoid hard and sticky food such as toffees and chikki, and brush carefully around every bracket.",
        "Treatment usually takes 18 to 24 months. Afterwards, a retainer keeps the teeth in their new place, and wearing it as advised matters.",
      ].join("\n\n"),
    },
    {
      name: "Dental X-rays for children",
      photo: { url: `${P}/xrays.jpg`, alt: "A girl smiling during a dental X-ray" },
      description: [
        "Some problems cannot be seen by looking: decay between the back teeth, adult teeth growing under the milk teeth, or an infection at the root. A small X-ray shows these early.",
        "X-rays are taken only when they are needed, not at every visit. The clinic uses a digital sensor, which needs a much smaller dose than old film X-rays, and children wear a lead apron with a thyroid collar.",
        "Your child bites gently on a small sensor for a few seconds while the picture is taken, and the image appears on the screen straight away, so the dentist can show it to you.",
        "Please tell the clinic about any X-rays your child has had elsewhere recently, so that they do not need to be repeated.",
      ].join("\n\n"),
    },
  ],
  gallery: [
    { url: `${P}/kids-room.jpg`, alt: "A dentist with a young patient in a bright treatment room", caption: "Children's treatment room" },
    { url: `${P}/treatment-room.jpg`, alt: "A dental treatment room", caption: "Treatment room" },
  ],
  inquiries: [
    {
      name: "Shweta Kale",
      phone: "2000001231",
      daysAgo: 0,
      preferredInDays: 3,
      preferredTime: "morning",
      doctor: "Dr. Rutuja Pawar",
      message: "First check-up for my son, he is 2 and a half.",
      status: "new",
    },
    { name: "Mahesh Patil", phone: "2000001232", daysAgo: 1, preferredTime: "evening", message: "My daughter, 8, has a black spot on a back tooth.", status: "new" },
    {
      name: "Neelam Deshpande",
      phone: "2000001233",
      email: "neelam.d@example.com",
      daysAgo: 4,
      preferredInDays: 5,
      doctor: "Dr. Rutuja Pawar",
      message: "Would like a bite check for my 7-year-old; his front teeth look crowded.",
      status: "contacted",
    },
    { name: "Vasant Joshi", phone: "2000001234", daysAgo: 9, doctor: "Dr. Aditya Sawant", message: "Denture is loose, need an adjustment.", status: "booked" },
  ],
};
