import { demoPhotos } from "@/lib/demo-photos";
import type { DemoClinic } from "./types";

const P = demoPhotos("muskaan-dental");

/**
 * FICTIONAL demo dental clinic for the Pearl design (dental clinics, Design 1).
 * Every name, number, registration and address is made up; phone numbers are
 * +91 20000 0xxxx, which no real number can be. Photos: Pexels and Unsplash
 * (demo-photos/muskaan-dental/CREDITS.md).
 *
 * The treatment guides are written the way a dentist would write them in the
 * dashboard (photo, name and a few paragraphs). NMC / DCI: no promises of
 * results, no before/after photos, no superlatives, no "painless".
 */
export const MUSKAAN_DENTAL: DemoClinic = {
  key: "muskaan-dental",
  subdomain: "muskaandental",
  siteTemplateId: "t8",
  themeKey: "dental",
  name: "Muskaan Dental Care",
  category: { slug: "dental", name: "Dental Clinic", plural: "Dental Clinics" },
  tagline: "Dental care for every age, explained step by step",
  shortDescription:
    "A family dental clinic in Hadapsar, Pune: check-ups and cleaning, fillings, root canal treatment, braces and aligners, implants and children's dentistry.",
  about: [
    "Muskaan opened in Hadapsar in 2015 as a two-chair family practice near Magarpatta. Children come for their first check-ups, parents for fillings and root canals, and grandparents for dentures and implants, often in the same family file.",
    "Dr. Snehal Bhosale and Dr. Rohan Jadhav see every patient themselves. A first visit is a full check-up of the teeth, gums and bite. If something needs treatment, you are shown what was found, on the X-ray or the intraoral camera, and given a written plan with the number of visits and the cost of each step before anything starts.",
    "Instruments are cleaned and sterilised in a separate room after every patient, and single-use items are opened in front of you. Evening and Sunday morning appointments are kept for people who work through the day.",
  ],
  yearStarted: 2015,
  languages: ["Marathi", "Hindi", "English"],
  logo: { url: `${P}/logo.jpg`, alt: "Muskaan Dental Care logo" },
  cover: { url: `${P}/cover.jpg`, alt: "A dental room with a teal chair at Muskaan Dental Care" },
  address: {
    line1: "Shop 4, Ground floor, Aaradhya Heights",
    line2: "Solapur Road",
    area: { slug: "hadapsar", name: "Hadapsar" },
    city: { slug: "pune", name: "Pune", state: "Maharashtra" },
    pincode: "411028",
    landmark: "Opposite the Magarpatta City east gate",
    parkingNote: "Two-wheeler parking in front; car parking in the society lane after 6 pm.",
  },
  geo: { lat: 18.5089, lng: 73.9259 },
  phones: ["2000001001", "2000001002"],
  whatsapp: "2000001001",
  email: "hello@muskaandental.example",
  links: {
    googleBusiness: "https://maps.google.com/?q=Muskaan+Dental+Care+Hadapsar",
    instagram: "https://www.instagram.com/",
    facebook: "https://www.facebook.com/",
  },
  is24x7: false,
  timings: [
    ...[1, 2, 3, 4, 5, 6].map((day) => ({
      day,
      slots: [
        { open: "10:00", close: "14:00" },
        { open: "17:00", close: "21:00" },
      ],
    })),
    { day: 0, slots: [{ open: "10:00", close: "13:00" }] },
  ],
  appointmentNote: "Appointments preferred, so that you are seen on time. Sunday mornings are by appointment only.",
  services: [
    { group: "Check-ups and cleaning", name: "Dental check-up", description: "Teeth, gums and bite examined, with X-rays only when they are needed." },
    { group: "Check-ups and cleaning", name: "Scaling and polishing", description: "Tartar and stains removed from above and below the gum line." },
    { group: "Check-ups and cleaning", name: "Gum treatment", description: "Deep cleaning and care for bleeding, swollen or receding gums." },
    { group: "Fillings and root canals", name: "Tooth-coloured fillings", description: "Composite fillings for cavities and chipped teeth, matched to the tooth." },
    { group: "Fillings and root canals", name: "Root canal treatment", description: "Cleaning and sealing the inside of an infected or badly decayed tooth, usually in one to three visits." },
    { group: "Fillings and root canals", name: "Crowns and bridges", description: "Metal-free and metal-ceramic caps for weak teeth, and bridges for a missing tooth." },
    { group: "Braces and aligners", name: "Metal and ceramic braces", description: "Fixed braces for crowded, spaced or protruding teeth, with monthly adjustments." },
    { group: "Braces and aligners", name: "Clear aligners", description: "Removable, nearly invisible trays for suitable cases, changed every one to two weeks." },
    { group: "Implants and dentures", name: "Dental implants", description: "A titanium post that replaces a missing root, with a crown fixed on top." },
    { group: "Implants and dentures", name: "Complete and partial dentures", description: "Removable teeth for one or both jaws, including implant-supported dentures." },
    { group: "Children's dentistry", name: "Children's check-ups", description: "First visits from the age of one, with time for the child to get used to the chair." },
    { group: "Children's dentistry", name: "Fluoride and sealants", description: "Fluoride varnish and pit-and-fissure sealants that help protect children's teeth from decay." },
    { group: "Children's dentistry", name: "Milk tooth treatment", description: "Fillings, pulp treatment and space maintainers for milk teeth." },
    { group: "Cosmetic dentistry", name: "Teeth whitening", description: "In-clinic whitening after a check-up, when the teeth and gums are healthy." },
    { group: "Cosmetic dentistry", name: "Veneers and bonding", description: "Thin porcelain or composite layers for chipped, worn or discoloured front teeth." },
  ],
  facilities: [
    { name: "Separate sterilisation room", description: "Instruments are cleaned, packed and sterilised in an autoclave after every patient." },
    { name: "Digital X-ray (RVG)", description: "Small sensors with a low dose, and the picture on the screen in seconds." },
    { name: "Intraoral camera", description: "See your own teeth on the screen while the dentist explains." },
    { name: "Wheelchair access", description: "Ground-floor clinic with a ramp at the entrance." },
  ],
  equipment: [
    { name: "Two dental chairs" },
    { name: "Class B autoclave" },
    { name: "RVG digital X-ray" },
    { name: "Intraoral camera" },
    { name: "Rotary endodontic motor" },
    { name: "Ultrasonic scaler" },
    { name: "Apex locator" },
  ],
  doctors: [
    {
      name: "Dr. Snehal Bhosale",
      specialty: "Orthodontist",
      qualifications: "BDS, MDS (Orthodontics and Dentofacial Orthopaedics)",
      role: "Founder",
      photo: { url: `${P}/doctor-1.jpg`, alt: "Dr. Snehal Bhosale, orthodontist" },
    },
    {
      name: "Dr. Rohan Jadhav",
      specialty: "Endodontist",
      qualifications: "BDS, MDS (Conservative Dentistry and Endodontics)",
      photo: { url: `${P}/doctor-2.jpg`, alt: "Dr. Rohan Jadhav, endodontist" },
    },
  ],
  awards: [
    { title: "Registered dental clinic", awardingBody: "Pune Municipal Corporation", year: 2015 },
    { title: "Biomedical waste management authorisation", awardingBody: "Maharashtra Pollution Control Board", year: 2024 },
  ],
  registration: { authority: "Pune Municipal Corporation", number: "DEMO-PMC-2015-1042" },
  insurance: { cashless: false, providers: [] },
  procedures: [
    {
      name: "Root canal treatment",
      photo: { url: `${P}/root-canal.jpg`, alt: "A dentist showing a patient a dental X-ray on a tablet" },
      description: [
        "Inside every tooth is a soft core of nerves and blood vessels, called the pulp. When deep decay, a crack or an old injury lets germs reach it, the pulp gets infected. That can cause a lingering ache, pain on biting, sensitivity to hot food or a swelling on the gum.",
        "Root canal treatment cleans out the infected pulp, shapes and disinfects the canals inside the roots, and seals them. The tooth is numbed first with a local anaesthetic, and an X-ray guides each step. Most teeth need one to three visits of 45 to 90 minutes.",
        "A tooth that has had a root canal is more brittle, so back teeth usually need a crown afterwards to protect them from breaking. The crown is fitted a week or two later.",
        "For a day or two the tooth may feel tender when you bite; this settles on its own. Chew on the other side until the crown is fitted, and keep brushing and cleaning between your teeth as usual.",
      ].join("\n\n"),
    },
    {
      name: "Dental implants",
      photo: { url: `${P}/implants.jpg`, alt: "A model of a dental implant beside a crown" },
      description: [
        "An implant replaces a missing tooth from the root up. A small titanium post is placed in the jawbone, the bone grows around it over a few months, and then a crown is fixed on top. Neighbouring teeth are not cut down, as they are for a bridge.",
        "Planning comes first: an X-ray or a 3D scan shows how much bone there is, and your general health, gums and any medicines are checked. Diabetes, smoking and gum disease affect healing, so these are discussed before deciding.",
        "The post is placed under a local anaesthetic in a visit of about an hour. Some swelling and soreness for a few days is common. The crown is usually fitted three to four months later, after the implant has settled.",
        "Implants need the same care as natural teeth: brushing twice a day, cleaning between the teeth and regular check-ups so the gum around them stays healthy.",
      ].join("\n\n"),
    },
    {
      name: "Braces and clear aligners",
      photo: { url: `${P}/aligners.jpg`, alt: "A woman holding a clear aligner" },
      description: [
        "Crowded, spaced or protruding teeth, and a bite that does not meet properly, can be straightened at most ages. The first visit is a consultation: photos, X-rays and a scan or impression of the teeth are taken, and the options are explained.",
        "Fixed braces use small brackets on each tooth joined by a wire, in metal or tooth-coloured ceramic. They are adjusted every four to six weeks. Clear aligners are a series of removable trays, each worn for one to two weeks for at least 22 hours a day. Not every case suits aligners, and the orthodontist will say which works for yours.",
        "Treatment usually takes 12 to 24 months. Teeth feel sore for a few days after each adjustment or new tray; soft food helps. With braces, avoid hard and sticky food and clean carefully around the brackets.",
        "After treatment a retainer keeps the teeth in their new place. Wearing it as advised matters, because teeth tend to drift back.",
      ].join("\n\n"),
    },
    {
      name: "Scaling and gum care",
      photo: { url: `${P}/scaling.jpg`, alt: "Two dentists cleaning a patient's teeth" },
      description: [
        "Plaque that is not brushed away hardens into tartar, which a toothbrush cannot remove. Tartar irritates the gums, so they bleed when you brush, look red or swollen, and over time can pull away from the teeth.",
        "Scaling removes tartar with an ultrasonic scaler and hand instruments, from above and just below the gum line, and polishing smooths the surfaces so plaque sticks less. A routine cleaning takes 30 to 45 minutes. Your teeth may feel sensitive to cold for a few days afterwards.",
        "Bleeding gums are not normal, even if they do not hurt. If the gums have started to recede, a deeper cleaning under local anaesthetic may be needed, done in two or more visits.",
        "Most people need a cleaning every six months; people with gum disease, diabetes or braces may need one more often.",
      ].join("\n\n"),
    },
    {
      name: "Your child's first dental visit",
      photo: { url: `${P}/kids-dentistry.jpg`, alt: "A girl smiling in a dental chair" },
      description: [
        "A child's first dental visit is due when the first tooth comes in, or by the first birthday. Early visits are short and simple, so that the clinic becomes a familiar place before any treatment is ever needed.",
        "The dentist counts the teeth, checks for early decay and looks at how the jaws are growing. Parents are shown how to brush a small child's teeth, how much toothpaste to use and which feeding and snacking habits lead to decay.",
        "Milk teeth matter: they hold space for the adult teeth and help with eating and speech. Decay in milk teeth can be treated with fillings, and sealants and fluoride varnish help protect the back teeth from cavities.",
        "Please tell your child that the dentist is going to count their teeth, and avoid words like hurt or injection. Morning appointments, when children are fresh, tend to go well.",
      ].join("\n\n"),
    },
  ],
  gallery: [
    { url: `${P}/treatment-room.jpg`, alt: "A treatment room with a blue dental chair", caption: "Treatment room" },
    { url: `${P}/sterilisation.jpg`, alt: "Sterilised instruments laid out beside the autoclave", caption: "Sterilisation" },
  ],
  inquiries: [
    {
      name: "Prasad Kale",
      phone: "2000001031",
      daysAgo: 0,
      preferredInDays: 1,
      preferredTime: "evening",
      doctor: "Dr. Rohan Jadhav",
      message: "Pain in a lower back tooth when I drink something cold.",
      status: "new",
    },
    { name: "Meenal Shinde", phone: "2000001032", daysAgo: 1, preferredTime: "morning", message: "First check-up for my daughter, she is 3.", status: "new" },
    {
      name: "Kunal Mehta",
      phone: "2000001033",
      email: "kunal.m@example.com",
      daysAgo: 4,
      preferredInDays: 6,
      doctor: "Dr. Snehal Bhosale",
      message: "I would like to know about aligners for crowded front teeth.",
      status: "contacted",
    },
    { name: "Sudha Pawar", phone: "2000001034", daysAgo: 8, message: "Denture adjustment.", status: "booked" },
  ],
};
