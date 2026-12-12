/**
 * All marketing copy in one place (homepage, pricing, hospitals, designs, contact).
 * Rules (DESIGN_BRIEF.md §4): short sentences, no exclamation marks, no
 * superlatives or claims about MediReach either. A test runs every string
 * here through the NMC phrase scanner.
 *
 * Prices are never written here — they come from Settings.
 */

export type Audience = "doctor" | "clinic" | "hospital";

/**
 * Brand line, as on the printed brochure: the homepage H1, the footer, the
 * link preview image and page descriptions.
 */
export const BRAND = {
  tagline: ["Your practice.", "Your identity.", "Your digital presence."],
  line: "A complete digital presence solution for doctors, clinics and hospitals.",
};

/**
 * How ordering works, the same everywhere: homepage, product pages, pricing,
 * the form's thank-you screen and the confirmation email. There is no online
 * payment: the preview link carries our UPI details, and we publish once the
 * payment is received. The delivery promise is always 24 to 48 hours after we
 * have complete details.
 */
export const ORDER = {
  /** The one delivery promise. */
  promise: "24 to 48 hours after we receive your complete details",
  steps: [
    {
      title: "Fill the online form",
      text: "About 10 minutes, from anywhere in India. Save and finish later if you like. We email you as soon as it is submitted.",
    },
    {
      title: "We review and design it",
      text: "We check your details, call you if anything is missing, and design your website and visiting card in 24 to 48 hours after we receive your complete details.",
    },
    {
      title: "Check your preview, then pay",
      text: "We send you a private preview link with our UPI QR code and number. Approve it on WhatsApp and pay. Nothing is paid before you see your website.",
    },
    {
      title: "Your website goes live",
      text: "Once the payment is received, we publish it and send you its link and your login. Update it yourself, anytime.",
    },
  ],
  /** After a form is submitted: the thank-you screen and the confirmation email. */
  submitted: {
    title: "Your form is submitted successfully",
    review: "We will review it and get back to you within 24 to 48 hours.",
    next: [
      "We review your details and get back to you within 24 to 48 hours. If anything is missing, we call or message you.",
      "We send you a private preview link of your website and visiting card, with our UPI QR code and number for the setup payment.",
      "Check the preview. Ask for changes, or approve it on WhatsApp and make the payment.",
      "We publish your website once the payment is received, and send you its live link and your login.",
    ],
  },
};

/**
 * Homepage (2026-12 redesign): real screenshots of the demo websites. Design
 * names, colours and counts come from the design registries; prices from Settings.
 */
export const HOME = {
  hero: {
    /** The hero's top pill: a link to the appointment app section. */
    badgeNew: "New",
    badgeLink: "Appointment app for you and your receptionist",
    /** The H1 is BRAND.tagline, then BRAND.line, then this. */
    sub: "A professional website and digital visiting card, plus an appointment app to run your daily queue with your receptionist. Ready in 24 to 48 hours after we receive your complete details.",
    /** `{price}` = lowest setup price. */
    price: "From {price} setup · no monthly fees",
    primary: "Get my website",
    secondary: "See live demos",
    whatsapp: "Ask us on WhatsApp",
    trust: ["Built for NMC guidelines", "Visiting card included", "Pay after you see your preview"],
    /** Floating cards around the screenshots (demo details). */
    request: { title: "New appointment request", who: "Meera K. · Wed, morning" },
    open: "Open now",
    designLabel: "Live demo",
  },
  facts: [
    { suffix: "", label: "website designs to choose from", key: "designs" },
    { suffix: "", label: "digital visiting card in every plan", key: "card" },
    { text: "24–48", suffix: " hrs", label: "after your details are complete", key: "hours" },
    { prefix: "₹", suffix: "", label: "monthly fees", key: "monthly" },
  ],
  audiences: {
    eyebrow: "Who it's for",
    title: "One website partner for every kind of practice",
    more: "Learn more",
    items: {
      doctor: {
        title: "Doctors",
        text: "A personal website that shows your qualifications, clinics, timings and services.",
        points: ["Your own web address", "Visiting card in your design", "Appointment app with a token queue"],
        href: "/for-doctors",
      },
      clinic: {
        title: "Clinics",
        text: "A clinic website with all your doctors, services, facilities and opening hours.",
        points: ["Single or multi-doctor", "Designs for your specialty", "Appointment app with receptionist logins"],
        href: "/for-clinics",
      },
      hospital: {
        title: "Small hospitals",
        text: "Departments, doctors, facilities and 24×7 contact, for hospitals up to 10 beds.",
        points: ["Emergency bar on every page", "Find a doctor by department", "OPD queue app for your front desk"],
        href: "/for-hospitals",
      },
    },
  },
  gallery: {
    eyebrow: "Live demo websites",
    title: "Pick a design you like. We make it yours.",
    text: "These are real, working demo websites. Yours gets your own name, photos, doctors, timings and colours of the design you choose.",
    tabsLabel: "Show designs for",
    tabs: { doctor: "Doctors", clinic: "Clinics", hospital: "Hospitals" },
    design: "Design {n}",
    demo: "Live demo",
    choose: "Choose this design",
    hover: "Point at a design to scroll through it",
    swipe: "Swipe to see more designs",
    comingSoon: "Coming soon",
    comingSoonText: "A new design is on its way.",
    specialty: {
      title: "Specialty clinic designs",
      text: "Designs made for each specialty clinic are on their way. Until then, any clinic can choose one of the clinic designs here.",
    },
    specialtyDoctor: {
      title: "Designs for specialists",
      text: "Designs made for each specialty are on their way. Until then, any doctor can choose one of the designs here: it shows your own specialty and photos that suit it.",
    },
    all: "See all designs",
    help: {
      title: "Not sure which one?",
      text: "Tell us about your practice on WhatsApp and we will suggest a design that suits it. You can change it later.",
      cta: "Help me choose",
      whatsappText: "Hi, I'd like help choosing a MediReach website design.",
    },
  },
  features: {
    eyebrow: "On every website",
    title: "Everything patients look for, on any phone",
    text: "Most patients open your website on their phone, often while on the way. Every design puts the important things one tap away.",
    left: [
      { icon: "phone", title: "One-tap call and WhatsApp", text: "Patients reach your clinic without saving a number." },
      { icon: "clock", title: "Timings and “Open now”", text: "Clear hours for every clinic, with today's status." },
      { icon: "map", title: "Directions", text: "A map and a directions button for each place you practise." },
      { icon: "calendar", title: "Appointment requests", text: "Requests join your appointment queue and come to your email." },
    ],
    right: [
      { icon: "users", title: "Doctors and services", text: "Qualifications, specialties and what you treat, in plain words." },
      { icon: "search", title: "Made for Google", text: "Your name, area and specialty set up the way search engines read them." },
      { icon: "book", title: "Health tips", text: "Short, general articles for patients, if you want them." },
      { icon: "card", title: "Visiting card and QR", text: "A digital card in the same design, ready to share and print." },
    ],
  },
  dashboard: {
    eyebrow: "Your own dashboard",
    title: "Update your website yourself, from your phone",
    text: "The same login as your appointment app. Change your website whenever you like, with no waiting for anyone.",
    points: [
      "See appointment requests and call or WhatsApp back in one tap",
      "Change timings, services, fees and photos, and it shows straight away",
      "Turn health tips on or off",
      "Download your visiting card as an image or PDF",
    ],
    toast: { title: "Timings updated", text: "Live on your website now" },
    cta: "Open the demo dashboard",
    href: "/sample/arnav-deshpande/admin",
    url: "medireach.co.in/account",
  },
  finalSub: "Fill the online form, or share your details on WhatsApp. We design your website and send you a preview to check. You pay only after you have seen it.",
};

/** "Get found on Google" (§4.4). The illustration carries no search-engine branding. */
export const FOUND = {
  title: "When patients search, your website shows up",
  points: [
    { title: "Your name", text: "Patients who heard about you from a friend find your page, not someone else's listing." },
    { title: "Your area", text: "Each page names your area and city, so local searches can find you." },
    { title: "Your specialty", text: "Your specialty and services are written the way patients search for them." },
  ],
  note: "Results take time and no search position can be promised. We build every page the way search engines prefer.",
  caption: "Illustration",
  searchLabel: "Search",
  /** All fictional. */
  queries: [
    { q: "dr amit kulkarni andheri", kind: "Doctor", title: "Dr. Amit Kulkarni – General Physician in Andheri West, Mumbai", url: "dr-amit-kulkarni.medireach.co.in", text: "MBBS, MD (Medicine). Clinic timings, directions and one-tap call." },
    { q: "skin clinic in indiranagar", kind: "Clinic", title: "Sample Skin & Hair Clinic – Skin Clinic in Indiranagar, Bengaluru", url: "sampleskin.medireach.co.in", text: "Dermatology consultations, timings, doctors and directions." },
    { q: "hospital in gomti nagar", kind: "Hospital", title: "Sample Care Hospital – 10-bed Hospital in Gomti Nagar, Lucknow", url: "samplecare.medireach.co.in", text: "Departments, doctors, facilities and 24×7 emergency contact." },
  ],
};

/**
 * The appointment app (the owner dashboard's queue, patients, fees and
 * receptionist logins; lib/appointments). Homepage band, the same band on the
 * three product pages, and its own page /appointment-app. Must match what the
 * app does: no medical data, up to LIMITS.deskUsers receptionists, website
 * requests join the queue as Online, monthly Excel email, RETENTION_YEARS.
 */
export const APPOINTMENTS = {
  path: "/appointment-app",
  nav: "Appointment app",
  badge: "Included with every website",
  eyebrow: "Appointment app",
  title: "Run your daily queue from your phone",
  text: "Every MediReach website comes with an appointment app for you and your receptionist. Tokens, the day's queue, fees and returning patients, on the phone or computer you already use.",
  /** One extra line per audience on the product pages. */
  kindLine: {
    doctor: "Appointment requests from your portfolio website land in the queue for the day the patient asked for.",
    clinic: "For multi-doctor clinics, pick the doctor for each patient; the queue shows who is waiting for whom.",
    hospital: "Your OPD front desk adds patients for each consultant, and the queue shows who is waiting for whom.",
  },
  roles: [
    {
      key: "doctor" as const,
      title: "For the doctor",
      points: [
        "See who is next, with their token, age and visit type",
        "Tap Checked after each patient; the desk's screen updates by itself",
        "Fees, payments and income by day, month and year",
        "Add receptionists and decide if they can enter fees",
      ],
    },
    {
      key: "desk" as const,
      title: "For your receptionist",
      points: [
        "Own login name and password, on their own phone",
        "Add walk-in patients and give tokens in seconds",
        "Find returning patients by name, mobile or patient number",
        "Sees only the queue and patient search",
      ],
    },
  ],
  /** Short feature tiles (homepage shows the first four; the page shows all). */
  features: [
    { icon: "ticket", title: "Token queue", text: "Tokens in order for each day, with the next patient always at the top." },
    { icon: "globe", title: "Website bookings join in", text: "Requests from your website appear on the day the patient asked for, marked Online." },
    { icon: "desk", title: "Receptionist logins", text: "Up to 10 receptionists, each with their own login, password and limited access." },
    { icon: "rupee", title: "Fees and balances", text: "Record cash, UPI or card, see what is due, and your income for any day or month." },
    { icon: "history", title: "Patient history", text: "Every past visit of a returning patient, found by name, mobile or patient number." },
    { icon: "lock", title: "Checked visits are locked", text: "Once you mark a patient checked, the desk cannot change or remove it." },
    { icon: "sheet", title: "Excel copy every month", text: "Your records are emailed to you each month, and you can download them anytime." },
    { icon: "app", title: "Installs like an app", text: "Add it to your phone's home screen. Works on any phone, tablet or computer, in light or dark." },
  ],
  privacy: {
    title: "No medical data, by design",
    text: "The app keeps only name, age, gender, area, mobile number and what the visit is for, with the fees. No symptoms, diagnoses, prescriptions or reports, ever.",
    /** `{years}` = retention in years. */
    retention: "Records are kept for {years} years and then deleted, with a copy emailed to you first.",
  },
  cta: "See the appointment app",
  /** The demo dashboards open on the queue; fictional data, nothing saved, no login. */
  demo: {
    cta: "Try the demo app",
    note: "No login needed. The patients are fictional and nothing is saved.",
    href: {
      doctor: "/sample/arnav-deshpande/admin/appointments",
      clinic: "/sample/clinic/swasthya-clinic/admin/appointments",
      hospital: "/sample/hospital/jeevandeep-hospital/admin/appointments",
    },
  },
  /** Decorative mock of the queue screen. Every name is made up; areas are generic (India-wide). */
  mock: {
    url: "medireach.co.in/app",
    brand: "MediReach",
    practice: "Dr. Kavya Rao",
    nav: ["Overview", "Appointments", "Patients", "Transactions", "Receptionists", "Settings"],
    today: "Today",
    day: "Thursday, 12 December",
    add: "Add patient",
    stats: [
      { label: "Patients", value: "14" },
      { label: "Waiting", value: "5" },
      { label: "Checked", value: "8" },
      { label: "Online", value: "3" },
    ],
    money: [
      { label: "Fees", value: "₹5,600" },
      { label: "Paid", value: "₹5,200" },
    ],
    next: "Next in queue",
    token: "Token",
    markChecked: "Mark checked",
    filters: ["All", "Waiting", "Checked", "Online"],
    search: "Name, mobile or token",
    rows: [
      { token: 9, name: "Anita Sharma", meta: "34 · F · Shastri Nagar", type: "Consultation", online: false, checked: false, fee: "Add fee" },
      { token: 10, name: "Ravi Kumar", meta: "52 · M · Civil Lines", type: "Follow-up", online: true, checked: false, fee: "Add fee" },
      { token: 8, name: "Meera Iyer", meta: "27 · F · Gandhi Nagar", type: "Consultation", online: false, checked: true, fee: "₹400 paid" },
      { token: 7, name: "Arjun Patel", meta: "8 · M · Model Town", type: "Vaccination", online: false, checked: true, fee: "₹600 paid" },
    ],
    onlineChip: "Online",
    checked: "Checked",
    waiting: "Waiting",
    /** The receptionist's phone. */
    desk: "Reception",
    deskUser: "Logged in as reception",
    deskAdd: "Add patient",
    deskTokens: [
      { token: 11, name: "Sunita Verma", type: "Consultation" },
      { token: 12, name: "Imran Khan", type: "Follow-up" },
      { token: 13, name: "Pooja Nair", type: "Check-up" },
    ],
    toast: { title: "Token 13 added", text: "By reception · just now" },
  },
};

/** /appointment-app: the app's own page (hero and highlights come from APPOINTMENTS). */
export const APPOINTMENT_PAGE = {
  eyebrow: "Appointment app",
  title: "An appointment app for your clinic, included with your website",
  text: "Run the day's queue with tokens, let your receptionist add patients from their own login, and keep fees and returning patients in one place. Website bookings join the queue by themselves.",
  price: "Included with every doctor, clinic and hospital website",
  primaryCta: "Get my website with the app",
  secondaryCta: "Try the demo app",
  /** Under "A day with the app": the doctor, clinic and hospital demos. */
  demoTitle: "Try it yourself",
  demoText: "Open a demo dashboard and run a pretend day: add patients, mark them checked, record fees, and switch to the receptionist's view.",
  demoLinks: { doctor: "Doctor demo", clinic: "Clinic demo", hospital: "Hospital demo" },
  featuresTitle: "Everything your front desk needs, nothing it doesn't",
  featuresText: "Made for Indian OPDs: walk-ins and bookings in one queue, tokens, cash and UPI, and a receptionist who should not see your income.",
  rolesTitle: "One queue, two logins",
  rolesText: "You and your receptionist work on the same queue from your own phones. Whatever one of you changes shows on the other's screen by itself.",
  dayTitle: "A day with the app",
  day: [
    { title: "Patients book or walk in", text: "Website bookings are already in the day's queue, marked Online. Your receptionist adds walk-ins with name, age, area and mobile." },
    { title: "Each patient gets a token", text: "Tokens are given in order. A returning patient is found in seconds, with their past visits." },
    { title: "You see the next patient", text: "The next token is always at the top. Tap Checked when you are done, and the desk calls the next one." },
    { title: "Fees add up by themselves", text: "Fees and payments are recorded as you go. Your income for the day, month and year is ready, with an Excel copy every month." },
  ],
  existingTitle: "Already have a MediReach website?",
  existingText: "The appointment app is already in your dashboard. Log in with your email to start, then add your receptionists from the Receptionists page.",
  existingCta: "Log in to my dashboard",
  loginHref: "/app",
  faqTitle: "Questions about the appointment app",
  faq: [
    {
      q: "Does the appointment app cost extra?",
      a: "No. It comes with every doctor, clinic and hospital website, at no extra cost. Your yearly renewal covers it from the second year, along with your website.",
    },
    {
      q: "Does my receptionist need my password?",
      a: "No. You create a separate login for each receptionist (up to 10), with their own password. They see only the queue and patient search, and fees only if you allow it. You can change or remove a login at any time.",
    },
    {
      q: "Do I need to install anything?",
      a: "No. It opens in the browser on any phone, tablet or computer. On a phone you can add it to the home screen, and it opens like an app.",
    },
    {
      q: "Can it keep prescriptions or medical notes?",
      a: "No, on purpose. It keeps only name, age, gender, area, mobile number, what the visit is for and the fees. No symptoms, diagnoses, prescriptions or reports.",
    },
    {
      q: "What happens to old records?",
      a: "Records are kept for 3 years from the visit and then deleted. Every month you get an Excel copy by email, a full copy every January, and a final copy before anything is deleted.",
    },
    {
      q: "We are a clinic with several doctors. Does it work for us?",
      a: "Yes. Pick the doctor for each patient when you add them. The queue shows which doctor each patient is waiting for.",
    },
  ],
  formTitle: "Want us to show you the app?",
  whatsapp: "Hi, I'd like to know more about the MediReach appointment app.",
};

/** Visiting card spotlight (§4.7). */
export const CARD_SPOTLIGHT = {
  eyebrow: "Included in every plan",
  title: "A visiting card you never need to reprint",
  points: [
    "Scan to save contact",
    "One-tap call, WhatsApp and directions",
    "Update everything yourself, anytime",
    "Share on WhatsApp in one tap",
    "Print-ready version included",
  ],
  flipHint: "Tap the card to flip it",
  back: { scan: "Scan to save contact", sub: "Timings, directions and one-tap call" },
  /** Labels on the two previews. */
  digitalLabel: "Digital card: opens on any phone",
  printLabel: "Print card",
  /** Link to /visiting-cards. */
  allStyles: "See the card for each design",
};

/** Visiting card gallery (/visiting-cards): the card that comes with each website design. */
export const VISITING_CARDS = {
  eyebrow: "Digital visiting cards",
  title: "Your visiting card comes with your website design",
  text: "There is no separate card to choose. Pick a website design and your digital visiting card comes in the same colours and style, with buttons patients can tap.",
  steps: [
    { title: "Pick a website design", text: "Choose the design you like for your website. The card below each design is the one that comes with it." },
    { title: "Your card matches it", text: "Same colours and style as your website, with your own name, photo or logo and contact details." },
    { title: "Share, save or print", text: "Send the card link, post the image on WhatsApp, or download the PDF. Its buttons work in the PDF too." },
  ],
  jumpLabel: "Show cards for",
  groups: {
    doctor: { tab: "Doctors", title: "Visiting cards for doctors", text: "Each doctor website design has its own card, with your photo, specialty, qualifications, clinic and timings." },
    clinic: { tab: "Clinics", title: "Visiting cards for clinics", text: "Each clinic website design comes with its card, in the same colours, with your logo, timings and address. Shown here with each design's demo clinic." },
    hospital: { tab: "Hospitals", title: "Visiting cards for hospitals", text: "Each hospital website design comes with its card, in the same colours, with your logo, emergency number, timings and address. Shown here with each design's demo hospital." },
  },
  specialty: {
    title: "Specialty clinic designs",
    text: "Each specialty clinic design will come with its own card. They are added here one by one as the designs are ready.",
    comingSoon: "Coming soon",
  },
  specialtyDoctor: {
    title: "Designs for specialists",
    text: "Each specialty doctor design will come with its own card. They are added here one by one as the designs are ready.",
  },
  view: "View full card",
  close: "Close",
  seeDesign: "See this website design",
  phoneLabel: "Phone card",
  printLabel: "Print card",
  sampleNote: "Sample details. Your card shows your own name, photo or logo and contact details.",
  included: {
    title: "Every card comes with",
    points: [
      "A card link to share on WhatsApp",
      "A phone image for WhatsApp status",
      "A full card PDF and a print-ready PDF (85 × 55 mm)",
      "Call, WhatsApp, Directions and Website buttons that work in both PDFs",
      "A QR code that opens your website",
    ],
  },
  faq: [
    { q: "Is the visiting card extra?", a: "No. A digital visiting card is included in every plan." },
    { q: "Do the buttons work in the PDF?", a: "Yes. In both the full card PDF and the print-ready PDF, tap Call, WhatsApp, Directions or Website and it opens, just like on the card page." },
  ],
  help: "Questions about the card? Ask us on WhatsApp",
  helpText: "Hi, I have a question about the MediReach visiting card.",
};

export const HOW_IT_WORKS = {
  title: "How it works",
  sub: "Fully online, from anywhere in India. No visit needed.",
  steps: ORDER.steps,
  cta: "Start the online form",
  whatsapp: "Prefer WhatsApp? Ask us there",
};

export const NMC = {
  title: "Built for the NMC Guidelines on Ethical Advertising (6 Oct 2026)",
  points: [
    { title: "Factual information only", text: "Qualifications, registration, services, timings and location. Nothing else." },
    { title: "No testimonials, ratings or before/after photos", text: "Sites never show patient reviews, stars, “success stories” or before/after photos." },
    { title: "No superlative claims", text: "Every line is checked for words the guidelines don't allow before it goes live." },
  ],
  note: "Also suitable for dental, Ayurveda, homeopathy and physiotherapy councils' rules.",
};

/**
 * Three products, every one with a digital visiting card. `setup` / `renewal`
 * name the Settings price keys; prices are never written here.
 */
export const PRICING = {
  title: "Simple pricing: setup once, renewal from year 2",
  sub: "No monthly fees. Every plan includes a digital visiting card and the appointment app.",
  plans: [
    {
      key: "doctor" as const,
      setup: "doctorSetup" as const,
      renewal: "renewalDoctor" as const,
      name: "Doctor portfolio",
      audience: "A one-page website for an individual doctor",
      features: [
        "Profile, qualifications and registration",
        "Clinics, timings, map and directions",
        "Services and conditions you treat",
        "Up to 5 photos",
        "Digital visiting card with QR code",
        "Appointment app with receptionist logins",
      ],
    },
    {
      key: "clinic" as const,
      setup: "clinicSetup" as const,
      renewal: "renewalClinic" as const,
      featured: true,
      name: "Clinic website",
      tag: "Specialty designs",
      audience: "For single or multi-doctor clinics",
      features: [
        "Clinic profile and your doctors",
        "Services, facilities and equipment",
        "Timings and map",
        "Design made for your specialty",
        "Up to 8 photos",
        "Digital visiting card with QR code",
        "Appointment app with receptionist logins",
      ],
    },
    {
      key: "hospital" as const,
      setup: "hospitalSetup" as const,
      renewal: "renewalHospital" as const,
      name: "Small hospital website",
      audience: "For hospitals up to 10 beds",
      features: [
        "Departments and doctors by department",
        "Facilities, beds and insurance/TPA list",
        "24×7 contact bar",
        "Up to 12 photos",
        "Digital visiting card with QR code",
        "OPD appointment app with receptionist logins",
      ],
    },
  ],
  cta: "Start the online form",
  setupLabel: "setup",
  /** `{renewal}` = yearly renewal price. */
  renewalLine: "then {renewal}/year from year 2",
  /** `{update}` = price. */
  notes: "Pay after you see your preview · Own domain at actual cost · Done-for-you updates {update}",
  whatsapp: "Questions first? Ask us on WhatsApp",
};

/** /pricing. Prices come from Settings; `{…}` placeholders are filled on the page. */
export const PRICING_PAGE = {
  eyebrow: "Pricing",
  title: "Setup once. Renewal from year 2.",
  /** `{from}` = lowest setup price. */
  intro: "From {from} setup, with a digital visiting card in every plan. Fill one online form; you pay by UPI only after you have seen and approved your preview.",
  renewalTitle: "What the yearly renewal covers",
  renewalCovers: [
    "Hosting on medireach.co.in, with your own short link and subdomain",
    "Security and software updates",
    "Full update access: change everything on your website yourself after logging in, as often as you like",
    "Your listing on the city, area and specialty pages",
    "Your digital visiting card link and QR code",
    "The appointment app for you and your receptionists, with a monthly Excel copy",
  ],
  extrasTitle: "Paid separately, only if you want them",
  /** `{update}` = done-for-you update price. */
  extras: [
    "Done-for-you updates: {update} per request",
    "Your own domain (for example drname.in): at what the domain costs",
  ],
  doctorsTitle: "Clinics and hospitals with several doctors",
  /** `{addon}` = per-doctor portfolio price, `{renewal}` = doctor renewal. */
  doctorsText:
    "Your clinic or hospital website lists all your doctors. Each doctor can also get a portfolio page and visiting card for {addon} setup, then {renewal} a year, linked to your site.",
  lapseTitle: "If a renewal is late",
  /** `{days}` = grace period from Settings. */
  lapseText:
    "We remind you 30 days and 7 days before the renewal date, and on the day. Your site stays live for {days} days after it. After that it is not deleted: it shows a short notice with our contact, and paying restores it at once.",
  faqTitle: "Pricing questions",
  formTitle: "Want us to call you?",
};

/** /for-doctors. */
export const FOR_DOCTORS = {
  eyebrow: "For doctors",
  title: "Your own website and visiting card, ready in 24 to 48 hours",
  text: "A portfolio page with your qualifications, registration, clinics and timings, that patients can find on Google and open on any phone.",
  /** `{setup}` / `{renewal}` from Settings. */
  price: "{setup} setup · {renewal}/year from year 2",
  primaryCta: "Start my website form",
  secondaryCta: "See portfolio website designs",
  includedTitle: "What your portfolio website includes",
  included: [
    { title: "Profile and qualifications", text: "Your photo, degrees, registration number and the languages you speak." },
    { title: "Clinics and timings", text: "Every clinic or hospital where you consult, with its days, timings and fees." },
    { title: "Map and directions", text: "One-tap call, WhatsApp and directions for each place you see patients." },
    { title: "Services and conditions", text: "What you treat, written in plain words, the way patients search for it." },
    { title: "Up to 5 photos", text: "Your clinic, consultation room and equipment. No patient photos." },
    { title: "Your own address", text: "A short link like drname.medireach.co.in, or your own domain at actual cost." },
  ],
  linkedTitle: "Already at a clinic or hospital?",
  /** `{addon}` = per-doctor portfolio price. */
  linkedText:
    "If your clinic or hospital has a MediReach website, your portfolio links to it and it links back to you. Doctors joining through their clinic or hospital pay the add-on price of {addon}.",
  whatsapp: "Hi, I'd like a MediReach portfolio website for myself.",
  faqTitle: "Questions doctors ask",
  formTitle: "Tell us about your practice",
};

/** /for-clinics. */
export const FOR_CLINICS = {
  eyebrow: "For clinics",
  title: "A website for your clinic, designed for your specialty",
  text: "Your clinic's doctors, services, timings and location on one site patients can find on Google. Ready in 24 to 48 hours after we receive your complete details, with a digital visiting card for the clinic.",
  /** `{setup}` / `{renewal}` from Settings. */
  price: "{setup} setup · {renewal}/year from year 2",
  primaryCta: "Start my clinic's form",
  secondaryCta: "See clinic website designs",
  includedTitle: "What your clinic website includes",
  included: [
    { title: "Clinic profile", text: "Name, logo, registration, about and the languages you speak." },
    { title: "Your doctors", text: "Every doctor with qualifications and timings, linked to their own portfolio if they have one." },
    { title: "Services and facilities", text: "Grouped the way your specialty works, written in plain words." },
    { title: "Timings and location", text: "Weekly timings with “Open now”, a map and one-tap directions." },
    { title: "Up to 8 photos", text: "Reception, consultation and procedure rooms, equipment. No patient photos." },
    { title: "Digital visiting card", text: "A print-ready card and a phone version with a QR code to your site." },
  ],
  whatsapp: "Hi, I'd like a MediReach website for my clinic.",
  faqTitle: "Questions clinics ask",
  formTitle: "Tell us about your clinic",
};

/**
 * "Pick your designs" on the three product pages (#designs): the website
 * designs and visiting cards of that audience, each with View and Select (the
 * same pickers as the website form), then start the form with them filled in.
 */
export const PICK_DESIGNS = {
  title: {
    doctor: "Pick your website design",
    clinic: "Pick your clinic's website design",
    hospital: "Pick your hospital's website design",
  },
  text: {
    doctor: "Open a design to see a full sample portfolio website on a computer or a phone. Pick one and your form starts with it filled in. Your visiting card comes in the same design.",
    clinic: "Choose your type of clinic to see the designs made for it, then open one to see a full sample website. Pick one and your form starts with it filled in. Your visiting card comes in the same design.",
    hospital: "Choose your type of hospital to see the designs made for it, then open one to see a full sample website. Pick one and your form starts with it filled in. Your visiting card comes in the same design.",
  },
  website: { doctor: "Portfolio website design", clinic: "Clinic website design", hospital: "Hospital website design" },
  websiteText: "Personalised with your own name, photo or logo, colours and details.",
  cardText: "Your digital visiting card comes in the same design and colours, with Call, WhatsApp and Directions buttons. Nothing extra to choose.",
  yourPick: "Your pick",
  designLabel: "Website",
  notPicked: "Not picked yet",
  startDesign: "Start my form with this design",
  startEmpty: "Start my website form",
  whatsappDesign: "Send it on WhatsApp",
  /** `{what}` = the product; `{design}` = the pick. */
  whatsappTextDesign: "Hi, I'd like a MediReach {what}. Website design: {design}.",
  whatsappWhat: { doctor: "portfolio website", clinic: "website for my clinic", hospital: "website for our hospital" },
  undecided: "not decided yet",
  note: "Not sure yet? Leave it for now. You can pick in the form, or we'll help you choose.",
  allCards: "See the card for each design",
};

/** /for-hospitals (was /hospitals). */
export const FOR_HOSPITALS = {
  /** Floating chip on the hero screenshots. */
  emergencyChip: "24×7 Emergency",
  eyebrow: "For small hospitals",
  title: "A complete website for hospitals up to 10 beds",
  text: "Departments, doctors, facilities, beds and a 24×7 contact bar on one site patients and their families can find quickly.",
  price: "{setup} setup · {renewal}/year from year 2",
  primaryCta: "Start my hospital's form",
  secondaryCta: "See hospital website designs",
  includedTitle: "What your hospital website includes",
  included: [
    { title: "24×7 contact bar", text: "Your emergency number at the top of every screen, with one-tap call." },
    { title: "Departments", text: "Each department with its services and the doctors who work in it." },
    { title: "Doctors by department", text: "Resident doctors and visiting consultants, with their days and timings." },
    { title: "Facilities and beds", text: "Bed types and counts, ICU, OT, lab, pharmacy and other facilities." },
    { title: "Insurance and TPA list", text: "The insurers and TPAs you work with, so families can check before they come." },
    { title: "Up to 12 photos", text: "Building, reception, wards and equipment. No patient photos." },
  ],
  consultantsTitle: "A portfolio for every visiting consultant",
  /** `{addon}` = per-doctor portfolio price. */
  consultantsText:
    "Each consultant can also get a portfolio page and visiting card for {addon}, showing their days at your hospital and linked to your site. Patients find the right doctor, and your front desk gets fewer calls.",
  whatsapp: "Hi, I'd like a MediReach website for our hospital.",
  faqTitle: "Questions hospitals ask",
  faq: [
    {
      q: "We have more than 10 beds. Can we still use this?",
      a: "This plan is made for hospitals up to 10 beds. For larger hospitals, talk to us and we will tell you what we can do.",
    },
    {
      q: "Can we list visiting consultants?",
      a: "Yes. Each doctor appears under their department with their days and timings. Consultants can also get their own portfolio page and visiting card.",
    },
    {
      q: "Who updates the site when schedules change?",
      a: "You do. Doctors, clinics and hospitals get full update access: log in and change anything on your website yourself, from timings and phone numbers to photos, services, doctors and design. Prefer us to do it? Message us and our team makes the change.",
    },
  ],
  formTitle: "Tell us about your hospital",
};


/** Multi-doctor clinics and hospitals band (§4.11). */
export const MULTI_DOCTOR = {
  title: "One website for your clinic, a portfolio for every doctor.",
  text: "Your clinic site lists every doctor. Each doctor can also have a portfolio page and visiting card, linked both ways.",
  clinic: "Your clinic website",
  doctors: ["Dr. A. Sample", "Dr. B. Sample", "Dr. C. Sample"],
  doctorRole: "Portfolio + card",
  cta: "Talk to us",
};

export const FAQ = {
  title: "Questions doctors and clinics ask",
  items: [
    {
      q: "Is this allowed under NMC rules?",
      a: "Yes. Sites show factual information only: qualifications, registration, services, timings and location. There are no reviews, ratings, testimonials, before/after photos or claims, and every line is checked before it goes live.",
    },
    {
      q: "How do I order and pay?",
      a: "Fill the online form for a doctor, clinic or hospital website. We email you to confirm it is submitted, and design your website in 24 to 48 hours after we receive your complete details. Then we send you a private preview link with our UPI QR code and number. Check it, approve it on WhatsApp and pay. We publish your website once the payment is received. There is no payment before you see your website.",
    },
    {
      q: "Do you work with doctors outside your city?",
      a: "Yes. We make websites for doctors, clinics and hospitals anywhere in India, fully online. Fill the form and add your photos from your phone; no visit is needed. You check your website before it goes live.",
    },
    {
      q: "Do I have to pay every year?",
      a: "You pay the setup price once. From the second year there is a yearly renewal, which covers hosting, security and the updates you make yourself.",
    },
    {
      q: "Can I use my own domain?",
      a: "Yes. We buy and connect it for you, and you pay only what the domain costs. Your MediReach address keeps working too.",
    },
    {
      q: "How do I change my website?",
      a: "Use the login link at the bottom of your site. You get full update access: details, photos, services, clinics or doctors, timings, fees and design. Only your page address and website UID stay fixed. Prefer us to do it? Message us and our team makes the change.",
    },
    {
      q: "Will another clinic have the same design?",
      a: "Other clinics of your specialty may use the same design style, but your site carries your own name, logo, colours, photos, doctors and details. For a fully custom design, talk to us.",
    },
    {
      q: "What's included in the visiting card?",
      a: "A phone version to share on WhatsApp and a print-ready version. Its QR code opens your site, where patients can save your contact, call, message or get directions. When your timings change, the card's link shows the new timings.",
    },
    {
      q: "Is there an appointment system for my clinic?",
      a: "Yes, in every plan, at no extra cost. Log in to your dashboard to run the day's token queue, add walk-in patients, mark them checked and record fees. Appointment requests from your website join the queue by themselves. Add up to 10 receptionist logins; they see only the queue and patient search.",
    },
    {
      q: "What patient details does the appointment app keep?",
      a: "Only name, age, gender, a short address, mobile number and what the visit is for, with the fees. No symptoms, diagnoses, prescriptions or reports. Records are kept for 3 years, and you get an Excel copy by email every month.",
    },
    {
      q: "Who owns my content?",
      a: "You do. Your text and photos stay yours, and you can ask us to remove your site at any time.",
    },
    {
      q: "We have 4 doctors; how does it work?",
      a: "Choose the clinic website: one site lists all four doctors with their timings and services. Each doctor can also get a portfolio page and visiting card at the add-on price, linked to the clinic site.",
    },
  ],
};

export const FINAL_CTA = {
  /** `titleAccent` is underlined when it scrolls into view. */
  title: "Get your website live this week.",
  titleAccent: "this week",
  whatsapp: "Message us on WhatsApp",
  /** Links to the number from Settings; the number itself is never printed. */
  call: "or call us",
  formTitle: "Or leave your number and we'll call you",
};

export const FOOTER = {
  line: "A Sym HealthTech product, for doctors across India",
  columns: [
    {
      title: "Products",
      links: [
        { href: "/for-doctors", label: "Doctors" },
        { href: "/for-clinics", label: "Clinics" },
        { href: "/for-hospitals", label: "Hospitals" },
        { href: "/visiting-cards", label: "Visiting cards" },
        { href: "/appointment-app", label: "Appointment app" },
        { href: "/designs", label: "Website designs" },
      ],
    },
    {
      title: "Company",
      links: [
        { href: "/pricing", label: "Pricing" },
        { href: "/contact", label: "Contact" },
      ],
    },
    {
      title: "Legal",
      links: [
        { href: "/terms", label: "Terms" },
        { href: "/privacy", label: "Privacy" },
      ],
    },
  ],
};

/** Top bar (§4.1). */
export const NAV = [
  { href: "/for-doctors", label: "Doctors" },
  { href: "/for-clinics", label: "Clinics" },
  { href: "/for-hospitals", label: "Hospitals" },
  { href: "/visiting-cards", label: "Visiting cards" },
  { href: "/appointment-app", label: "Appointment app" },
  { href: "/pricing", label: "Pricing" },
];

/** Header button: opens the "Get started" options dialog. */
export const GET_STARTED = "Get started";
/**
 * "Get started" (header): choose a self-fill website form or a WhatsApp
 * enquiry. The forms live at /get-started/{doctor|clinic|hospital}.
 */
export const GET_STARTED_DIALOG = {
  title: "How would you like to start?",
  text: "Busy right now? Fill in your details in your own time, or send us a message on WhatsApp.",
  options: {
    doctor: { title: "Doctor website", text: "For an individual doctor: portfolio website and visiting card." },
    clinic: { title: "Clinic website", text: "For single or multi-doctor clinics." },
    hospital: { title: "Hospital website", text: "For small hospitals up to 10 beds." },
    whatsapp: { title: "WhatsApp enquiry", text: "Ask us anything. We reply on WhatsApp." },
  },
  formNote: "About 10 minutes. Save anytime and finish later with the same email. We reply in 24 to 48 hours, and you pay only after you see your preview.",
  continue: "Already started a form?",
  continueLink: "Continue with your email",
  whatsappText: "Hi, I have a question about a MediReach website.",
};

/** Pre-filled WhatsApp messages, per placement. */
export const WHATSAPP_TEXT = {
  default: "Hi, I'd like a MediReach page for my clinic.",
  hospital: "Hi, I'd like to talk about a MediReach website for our hospital or clinic.",
  pricing: "Hi, I'd like to know more about MediReach pricing.",
};

/**
 * Public design gallery (/designs): doctors, clinics or hospitals (tabs), then
 * the type and its designs, as in the website form. Publicly these are
 * "designs", never "templates".
 */
export const DESIGNS = {
  eyebrow: "Website designs",
  title: "Designs made for your specialty",
  text: "Choose who the website is for and your specialty, then open a design to see a full sample website. Each one is personalised with your own name, logo, colours, photos and details.",
  tabsLabel: "Designs for",
  tabs: { doctor: "Doctors", clinic: "Clinics", hospital: "Hospitals" },
  sampleBar: "Sample site · {theme} design · every name and detail here is made up",
  backToAll: "All designs",
  cta: "Get this design",
  /** `{theme}` = theme name. */
  whatsapp: "Hi, I'd like a MediReach website in the {theme} design.",
  faq: {
    q: "Will another clinic have the same design?",
    a: "Other clinics of your specialty may use the same design style, but your site carries your own name, logo, colours, photos, doctors and details. For a fully custom design, talk to us.",
  },
};

/** Every user-visible string above (for the NMC scanner test). */
export function allMarketingCopy(): string[] {
  const out: string[] = [];
  const walk = (v: unknown) => {
    if (typeof v === "string") out.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk([BRAND, ORDER, HOME, FOUND, APPOINTMENTS, APPOINTMENT_PAGE, CARD_SPOTLIGHT, HOW_IT_WORKS, NMC, PRICING, PRICING_PAGE, FOR_DOCTORS, FOR_CLINICS, FOR_HOSPITALS, MULTI_DOCTOR, FAQ, FINAL_CTA, FOOTER, NAV, GET_STARTED, GET_STARTED_DIALOG, WHATSAPP_TEXT, DESIGNS, VISITING_CARDS]);
  return out;
}
