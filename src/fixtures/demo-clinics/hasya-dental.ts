import { demoPhotos } from "@/lib/demo-photos";
import type { DemoClinic } from "./types";

const P = demoPhotos("hasya-dental");

/**
 * FICTIONAL demo dental studio for the Frost design (dental clinics, Design 2).
 * Every name, number, registration and address is made up; phone numbers are
 * +91 20000 0xxxx, which no real number can be. Photos: Pexels
 * (demo-photos/hasya-dental/CREDITS.md).
 *
 * A studio that does a lot of implants, aligners and cosmetic work, to show
 * the design with that kind of practice. The treatment guides are written
 * the way a dentist would write them in the dashboard. NMC / DCI: no promises
 * of results, no before/after photos, no superlatives, no "painless".
 */
export const HASYA_DENTAL: DemoClinic = {
  key: "hasya-dental",
  subdomain: "hasyadental",
  siteTemplateId: "t9",
  themeKey: "dental",
  name: "Hasya Dental Studio",
  category: { slug: "dental", name: "Dental Clinic", plural: "Dental Clinics" },
  tagline: "Implants, aligners and everyday dentistry, planned on screen with you",
  shortDescription:
    "A dental studio in Kharadi, Pune: check-ups and cleaning, root canals, crowns, dental implants, clear aligners, whitening and veneers, with X-rays done in the clinic.",
  about: [
    "Hasya opened in Kharadi in 2018, a short walk from the EON IT Park. Many patients come in before or after work, so the studio is open until 9 pm on weekdays and on Saturday afternoons.",
    "Dr. Amol Deshmukh, a prosthodontist, looks after implants, crowns and replacement teeth; Dr. Nikhil Shirke, an orthodontist, looks after braces and aligners. Both see general patients for check-ups, fillings and root canals too.",
    "Panoramic X-rays and photos of your teeth are taken in the clinic, so the dentist can show you what they found on a screen and talk through the options. You get a written plan with the number of visits and the cost of each step before any treatment starts.",
  ],
  yearStarted: 2018,
  languages: ["English", "Hindi", "Marathi"],
  logo: { url: `${P}/logo.jpg`, alt: "Hasya Dental Studio logo" },
  cover: { url: `${P}/cover.jpg`, alt: "A treatment room at Hasya Dental Studio" },
  address: {
    line1: "Office 108, First floor, Kalpataru Square",
    line2: "Kharadi Bypass Road",
    area: { slug: "kharadi", name: "Kharadi" },
    city: { slug: "pune", name: "Pune", state: "Maharashtra" },
    pincode: "411014",
    landmark: "Next to the Kharadi bypass flyover",
    parkingNote: "Visitor parking in the building basement; lift to the first floor.",
  },
  geo: { lat: 18.5515, lng: 73.94 },
  phones: ["2000001101", "2000001102"],
  whatsapp: "2000001101",
  email: "smile@hasyadental.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Hasya+Dental+Studio+Kharadi",
    instagram: "https://www.instagram.com/",
    youtube: "https://www.youtube.com/",
  },
  is24x7: false,
  timings: [
    ...[1, 2, 3, 4, 5].map((day) => ({
      day,
      slots: [
        { open: "09:30", close: "13:30" },
        { open: "16:30", close: "21:00" },
      ],
    })),
    { day: 6, slots: [{ open: "10:00", close: "18:00" }] },
  ],
  appointmentNote: "By appointment, so that the chair and the X-ray room are ready for you. Saturdays are open all day.",
  services: [
    { group: "Check-ups and cleaning", name: "Examination with digital X-rays", description: "Teeth, gums, bite and jaw joints checked, with photos and X-rays taken in the clinic when needed." },
    { group: "Check-ups and cleaning", name: "Scaling and polishing", description: "Tartar and stains removed, with advice on brushing and cleaning between the teeth." },
    { group: "Check-ups and cleaning", name: "Tooth-coloured fillings", description: "Composite fillings for decay and small chips, matched to the shade of the tooth." },
    { group: "Root canals and crowns", name: "Root canal treatment", description: "Rotary instruments and an apex locator, usually in one or two visits." },
    { group: "Root canals and crowns", name: "Zirconia and ceramic crowns", description: "Metal-free caps for root-canal-treated and broken teeth." },
    { group: "Root canals and crowns", name: "Bridges", description: "A fixed replacement for one or two missing teeth, supported by the teeth on either side." },
    { group: "Implants and replacement teeth", name: "Single-tooth implants", description: "A titanium post and a crown to replace one missing tooth." },
    { group: "Implants and replacement teeth", name: "Implant-supported dentures", description: "Dentures that clip on to two or four implants, so they stay in place." },
    { group: "Implants and replacement teeth", name: "Complete and partial dentures", description: "Removable teeth for one or both jaws." },
    { group: "Aligners and braces", name: "Clear aligners", description: "Removable trays for suitable cases, planned from a 3D scan of the teeth." },
    { group: "Aligners and braces", name: "Ceramic and metal braces", description: "Fixed braces for teenagers and adults, adjusted every four to six weeks." },
    { group: "Smile design", name: "Teeth whitening", description: "In-clinic whitening after a check-up, when the teeth and gums are healthy." },
    { group: "Smile design", name: "Porcelain veneers", description: "Thin porcelain shells for chipped, worn or discoloured front teeth." },
    { group: "Smile design", name: "Composite bonding", description: "Tooth-coloured resin to close small gaps and repair chips in one visit." },
  ],
  facilities: [
    { name: "Panoramic X-ray in the clinic", description: "A full view of the teeth and jaws taken in a few seconds, without going to a lab." },
    { name: "Sterilisation area", description: "Instruments are cleaned, packed and sterilised in an autoclave after every patient." },
    { name: "Treatment planning on screen", description: "Photos and X-rays of your teeth shown on a screen while the dentist explains the options." },
    { name: "Lift and basement parking", description: "First-floor studio with a lift from the parking." },
  ],
  equipment: [
    { name: "Panoramic X-ray (OPG)" },
    { name: "RVG digital X-ray" },
    { name: "Intraoral camera" },
    { name: "Class B autoclave" },
    { name: "Implant motor" },
    { name: "Rotary endodontic motor" },
    { name: "Apex locator" },
    { name: "Ultrasonic scaler" },
  ],
  doctors: [
    {
      name: "Dr. Amol Deshmukh",
      specialty: "Prosthodontist and implantologist",
      qualifications: "BDS, MDS (Prosthodontics and Crown and Bridge), Fellowship in Oral Implantology",
      role: "Founder",
      photo: { url: `${P}/doctor-1.jpg`, alt: "Dr. Amol Deshmukh, prosthodontist" },
    },
    {
      name: "Dr. Nikhil Shirke",
      specialty: "Orthodontist",
      qualifications: "BDS, MDS (Orthodontics and Dentofacial Orthopaedics)",
      photo: { url: `${P}/doctor-2.jpg`, alt: "Dr. Nikhil Shirke, orthodontist" },
    },
  ],
  awards: [
    { title: "Registered dental clinic", awardingBody: "Pune Municipal Corporation", year: 2018 },
    { title: "X-ray installation registration", awardingBody: "Atomic Energy Regulatory Board (eLORA)", year: 2018 },
    { title: "Biomedical waste management authorisation", awardingBody: "Maharashtra Pollution Control Board", year: 2024 },
  ],
  registration: { authority: "Pune Municipal Corporation", number: "DEMO-PMC-2018-1105" },
  insurance: { cashless: false, providers: [] },
  procedures: [
    {
      name: "Dental implants",
      photo: { url: `${P}/implants.jpg`, alt: "A transparent jaw model with dental implants" },
      description: [
        "A dental implant is a small titanium post placed in the jawbone where a tooth is missing. Over two to four months the bone grows around it, and a crown is then fixed on top. The teeth on either side are left untouched.",
        "Planning comes first. A panoramic X-ray, and for some cases a 3D scan, shows how much bone there is and where the nerves and sinuses lie. Your general health, gums and medicines are checked, because diabetes, smoking and gum disease affect healing.",
        "The implant is placed under a local anaesthetic, usually in about an hour for one tooth. Expect some swelling and soreness for two or three days; the clinic gives you written aftercare and a number to call. If there is not enough bone, a bone graft may be advised first, which adds a few months.",
        "Look after implants like natural teeth: brush twice a day, clean between the teeth and come for check-ups, so the gum around them stays healthy.",
      ].join("\n\n"),
    },
    {
      name: "Clear aligners",
      photo: { url: `${P}/aligners.jpg`, alt: "Hands holding a pair of clear aligners" },
      description: [
        "Clear aligners are thin, removable plastic trays that move the teeth a little at a time. They suit many cases of crowding, spacing and mild bite problems in teenagers and adults; for some bites, fixed braces work better, and the orthodontist will tell you which.",
        "The first visit is a consultation with photos, X-rays and a 3D scan of the teeth. From the scan, the planned movement is shown to you on screen, along with the number of trays and the expected length of treatment.",
        "Each set of trays is worn for one to two weeks, at least 22 hours a day, and taken out only to eat, drink anything other than water and brush. Small tooth-coloured bumps may be bonded to some teeth to help the trays grip. Check-ups are every six to eight weeks.",
        "When the teeth are in place, a retainer keeps them there. Wearing it as advised matters, because teeth tend to move back.",
      ].join("\n\n"),
    },
    {
      name: "Teeth whitening",
      photo: { url: `${P}/whitening.jpg`, alt: "An in-clinic whitening session with a light" },
      description: [
        "Teeth darken with age and with tea, coffee, tobacco and some foods. Whitening uses a peroxide gel to lighten the colour of natural teeth. It does not change the colour of fillings, crowns or veneers.",
        "A check-up and cleaning come first, because whitening is not done over decay, gum problems or very sensitive teeth. In the clinic, the gums are protected and the gel is applied to the teeth in short cycles over about an hour. Some people are given trays and a milder gel to finish at home.",
        "Sensitivity to cold for a day or two is common and settles on its own. For 48 hours afterwards, avoid tea, coffee, turmeric-heavy food and tobacco, which stain more easily while the teeth are freshly whitened.",
        "How much lighter the teeth become varies from person to person, and the colour slowly darkens again over time. The shade of your teeth is noted at the first visit and again at the end, so you can see the change.",
      ].join("\n\n"),
    },
    {
      name: "Porcelain veneers",
      photo: { url: `${P}/veneers.jpg`, alt: "A dentist checking a veneer on a patient's front tooth" },
      description: [
        "A veneer is a thin shell of porcelain bonded to the front of a tooth. Veneers are used for front teeth that are chipped, worn, discoloured or slightly uneven, when whitening or bonding is not enough.",
        "At the planning visit the dentist takes photos and a scan, and talks through the shape and shade you would like. A thin layer of enamel, usually less than a millimetre, is then removed from the front of each tooth so that the veneer sits flush. This cannot be undone, which is why the plan is discussed carefully first.",
        "Temporary veneers are worn while the porcelain ones are made, usually for one to two weeks. At the fitting visit, each veneer is checked for fit and colour before it is bonded in place.",
        "Veneers need the same care as natural teeth. Avoid biting very hard things such as ice or bones with your front teeth, and ask about a night guard if you grind your teeth.",
      ].join("\n\n"),
    },
    {
      name: "Crowns and bridges",
      photo: { url: `${P}/crowns.jpg`, alt: "A model of a dental bridge" },
      description: [
        "A crown is a cap that covers a tooth weakened by a large filling, a crack or a root canal. A bridge replaces a missing tooth with a false tooth held by crowns on the teeth either side.",
        "The tooth is shaped under a local anaesthetic, and a scan or impression is taken. A temporary crown protects the tooth while the permanent one is made, usually in a week. At the second visit, the bite and fit are checked before the crown is fixed.",
        "Zirconia and ceramic crowns are tooth-coloured and contain no metal; metal-ceramic crowns are still used for some back teeth. The dentist explains which suits your tooth and why.",
        "Clean around crowns and under bridges every day; a floss threader or an interdental brush helps under a bridge.",
      ].join("\n\n"),
    },
  ],
  gallery: [
    { url: `${P}/studio.jpg`, alt: "A treatment room with a dental chair and screen", caption: "Treatment room" },
    { url: `${P}/xray-room.jpg`, alt: "A patient at the panoramic X-ray machine", caption: "X-ray room" },
  ],
  inquiries: [
    {
      name: "Rahul Joshi",
      phone: "2000001131",
      daysAgo: 0,
      preferredInDays: 2,
      preferredTime: "evening",
      doctor: "Dr. Amol Deshmukh",
      message: "I lost a lower back tooth last year and would like to know about an implant.",
      status: "new",
    },
    {
      name: "Priya Nair",
      phone: "2000001132",
      email: "priya.n@example.com",
      daysAgo: 1,
      preferredTime: "evening",
      doctor: "Dr. Nikhil Shirke",
      message: "Interested in aligners for slightly crowded front teeth.",
      status: "new",
    },
    { name: "Sanket Kulkarni", phone: "2000001133", daysAgo: 3, preferredInDays: 5, message: "Check-up and cleaning on a Saturday, please.", status: "contacted" },
    { name: "Ananya Rao", phone: "2000001134", daysAgo: 6, message: "Whitening follow-up.", status: "booked" },
  ],
};
