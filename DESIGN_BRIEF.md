# MediReach — Design Brief (Homepage, Dashboard, Site Designs)

> Used together with `MEDIREACH_BUILD_PROMPT.md`. This file decides how things **look, move and feel**; the build prompt decides what they **do**.

MediReach sells three products, and **every plan includes a digital visiting card**:
1. **Doctor portfolio**: one-page site for an individual doctor.
2. **Clinic website**: for single or multi-doctor clinics (general OPD, skin, dental, eye, ENT, cardiology, Ayurveda, homeopathy, physiotherapy, etc.).
3. **Small hospital website**: for hospitals up to 10 beds.

---

## 1. Brand feeling

**Calm, credible, warm, Indian.** It should feel like a well-run private clinic: clean, unhurried and trustworthy. Avoid the cold blue hospital-SaaS look, stock photos of smiling patients, and generic startup gradients.

Three words for every design decision: **Trust · Clarity · Warmth.**

Audience: Indian doctors and clinic owners aged 28–60, mostly on Android phones, often reading between patients. Large tap targets, short sentences, nothing that needs instructions.

---

## 2. Design tokens

### Colour
The website uses the same branding as the MediReach clinic app: **teal** is the brand colour, **amber** is the primary action colour. Token names are historical (`lagoon` = brand teal, `marigold` = amber, `clay` = red, `leaf` = success green).

| Token | Hex | Use |
|---|---|---|
| `lagoon` | `#0E7C7B` | Brand teal: logo, links, icons, accent text (4.8:1 on paper) |
| `lagoon-700` | `#0B6564` | Teal hover |
| `ink` | `#0A3F3F` | Deep teal shade: headings, dark bands (NMC, footer, final CTA, featured price card), secondary buttons, dashboard sidebar |
| `ink-700` | `#0E5655` | Hover / secondary emphasis |
| `marigold` | `#F2994A` | Amber: primary action buttons ("Get started", WhatsApp CTAs), badges, small highlights. **White text on amber.** Never body text |
| `marigold-700` | `#DA8A43` | Amber hover |
| `paper` | `#F7F9FA` | Page background |
| `surface` | `#FFFFFF` | Cards, inputs |
| `sage` / `mint` / `mist` | `#E0F2F1` / `#ECF6F5` / `#F2F9F8` | Pale teal washes: section backgrounds, chips |
| `clay` | `#E63946` (text `#C62F3B`) | Red: emergency labels and errors / compliance warnings only. Nowhere else |
| `leaf` | `#27AE60` (text `#1C7442`) | Success / published / "open now" |
| `text` | `#1F2933` | Body text |
| `muted` | `#5B6573` | Secondary text |
| `line` | `#E5E7EB` | Borders, dividers |

The public website is **light mode only**. The admin dashboard keeps an opt-in dark toggle (clinic app dark values): background `#121417`, surface `#1E2328`, text `#E8EAED`, teal `#3FA8A6`, keep amber.
All body text ≥ WCAG AA. Exception by choice: amber buttons and badges use white text (about 2.2:1), kept bold/semibold.

### Logo
Shared with the clinic app: a rounded teal square badge holding a white speech bubble with a teal pulse line and a small amber dot at the tail tip, followed by the wordmark **"Medi"** in teal and **"Reach"** in amber (bold, UI sans). On dark bands "Medi" turns white. The badge alone is the favicon / app icon / small mark.

### Typography (via `next/font`)
- **Display:** *Fraunces* (500–700): hero, section titles, doctor/clinic names.
- **UI/body:** *Plus Jakarta Sans* (400–700): everything else.
- Reserve *Noto Sans Devanagari* in the stack for Marathi/Hindi later.
- Scale (mobile → desktop): H1 38→64, H2 28→42, H3 20→24, body 16→17, small 14. Body line height 1.55, display 1.1.

### Shape and space
- Radius: 16 px large cards, 12 px cards, 10 px inputs/buttons, 999 px chips.
- 8 px grid; sections 80 px vertical padding on mobile, 128 px on desktop.
- One soft shadow: `0 1px 2px rgba(10,63,63,.06), 0 8px 24px rgba(10,63,63,.06)`. No glassmorphism, no heavy shadows.
- Icons: lucide-react, 1.75 stroke. Illustrations: simple single-colour line illustrations (ink lines, sage/marigold fills). No patient photos anywhere.

---

## 3. Motion system (homepage)

Library: **`motion`** (Framer Motion), loaded with `LazyMotion` + `domAnimation` to keep the bundle small. Pure CSS for loops (marquee, float, scan line).

| Pattern | Spec |
|---|---|
| Section reveal | Fade-up 16 px, 450 ms, `easeOut`, once, when 20% in view; children stagger 70 ms |
| Hero entrance | Eyebrow → headline words → subline → buttons, stagger 60 ms. **The H1 text itself must render immediately** (animate opacity from 0.001 only on non-LCP elements; never hide the LCP element) |
| Device swap | Crossfade + 12 px slide + slight scale (0.98 → 1), 350 ms, when the audience switcher or specialty chip changes |
| Float | Phone/card mockups drift ±6 px vertically, 6 s loop, CSS |
| Card tilt | Visiting card tilts up to 8° following the pointer (only on `pointer: fine` devices) |
| Card flip | Front ↔ back, 600 ms, `rotateY`, auto every 4 s while in view; tap to flip on mobile |
| QR scan | A thin amber line sweeps over the QR, 2.4 s loop |
| Typing search | Search-box text types at 45 ms per character, pauses 1.2 s, result card slides up 300 ms |
| Line draw | "How it works" connector draws with `pathLength` 0 → 1 as you scroll through the section |
| Hover | Cards lift 4 px + shadow deepens, 180 ms; buttons press scale 0.98 |
| Marquee | Specialty chips scroll slowly (40 s per loop), pause on hover/touch |

Rules:
- **`prefers-reduced-motion`**: no loops, no tilt, no typing (show final state), reveals become simple fades.
- Animate only `transform` and `opacity`. No layout shift (CLS < 0.05).
- Pause off-screen loops (IntersectionObserver).
- Heavy effects (tilt, typing) only load on the client after hydration; the page must look complete without JS.
- Performance budget: homepage initial JS < 160 KB gzipped; mobile Lighthouse Performance ≥ 90.

---

## 4. Homepage: structure and content

Max content width 1200 px. Mobile-first. Every section has one job.

### 4.1 Top bar
Logo (teal badge + two-tone "MediReach" wordmark, see §2). Links: Doctors · Clinics · Hospitals · Designs · Pricing · Login. Right: amber button "Get started" (white text). Sticky; transparent over the hero, turns solid paper with a hairline on scroll. Mobile: logo + "Get started" + menu sheet.

### 4.2 Hero (with audience switcher)
- Eyebrow chip (sage): "Websites for doctors, clinics and small hospitals · Pune"
- **H1 (static, LCP):** "Patients search for you on Google. Make sure they find you."
- **Audience switcher** (one white segmented control, ink pill on the active tab, amber progress bar while auto-advancing): **Doctor · Clinic · Hospital**. Default = Doctor. Changing it swaps:
  - Subline:
    - Doctor: "A professional portfolio website + digital visiting card. Ready in 24 hours."
    - Clinic: "A complete clinic website designed for your specialty, with your doctors, timings and location. Ready in 48 hours."
    - Hospital: "A full website for hospitals up to 10 beds: departments, doctors, facilities and 24×7 contact."
  - Price line in a sage chip: "₹1,999 one-time · ₹999/year from year 2" / "₹2,999 · ₹999/year" / "₹4,999 · ₹1,499/year"
  - Device stage (crossfade): phone with doctor profile / laptop + phone with clinic site / laptop with hospital site.
- Buttons: primary amber "Get my website on WhatsApp" (WhatsApp icon, white text), secondary white outline "See sample designs".
- Trust row (small green ticks): "Built for NMC guidelines · Digital visiting card included · Easy to use on any phone".
- Floating mini-chips around the device (float animation): "Open now", "Get directions", "Save contact", "{name}.medireach.co.in". The visiting card overlaps the device at an angle with the QR scan line.
- Background: white easing into pale teal, a soft teal glow top-right and a faint amber glow bottom-left (as in the clinic app). Behind the device: a pale teal disc with a thin dashed ring, one amber dot and one teal dot. Keep it simple: no blobs, no dot grid.

### 4.3 Specialty marquee
A slim band of chips with small icons, scrolling slowly: General OPD · Skin & Hair · Dental · Eye · ENT · Cardiology · Ayurveda · Homeopathy · Physiotherapy · Paediatrics · Gynaecology · Orthopaedics · Small hospitals. Each chip links to that design in section 4.6.

### 4.4 "Get found on Google" (the core promise)
- Left: title "When patients search, your website shows up" + 3 points (your name, your area, your specialty) + small note "Results take time and are not guaranteed; we build every page the way search engines prefer."
- Right: an **animated search illustration** (generic search UI, **no Google logo or branding**, small caption "Illustration"): the query types itself and a MediReach-style result slides up. Cycles through 3 queries:
  1. "dr amit kulkarni kothrud" → doctor result
  2. "skin clinic in baner" → clinic result
  3. "hospital in wakad" → hospital result
  All names fictional.

### 4.5 Three products
Three large cards (stack on mobile), each with icon, name, one-line purpose, 5 key inclusions, price + renewal, and "See sample" link. A marigold ribbon across all three: **"Every plan includes a digital visiting card"**.
- Doctor portfolio: profile, qualifications and registration, clinics + timings, services, up to 5 photos.
- Clinic website: clinic profile, doctors team, services, facilities, timings, map, up to 8 photos.
- Small hospital: departments, doctors by department, facilities, beds, insurance/TPA list, 24×7 contact bar, up to 12 photos.

### 4.6 "Designs made for your specialty"
- Title: "Designs made for your specialty" · sub: "Each one is personalised with your name, logo, colours, photos and details."
- Chip filter row (scrollable on mobile): General OPD, Skin & Hair, Dental, Eye, ENT, Cardiology, Ayurveda, Homeopathy, Physiotherapy, Paediatrics, Gynaecology, Orthopaedics, Small hospital.
- Selecting a chip crossfades a **laptop + phone preview** of that specialty design (sample, fictional clinic) and shows: colour swatches, 3 "built for this specialty" points (e.g. Eye: "Services grouped by condition · Equipment and diagnostics section · Spectacle/lens counter timings"), and a "View sample" button.
- Every preview carries a small "Sample" badge.
- Public wording: **"specialty designs"**, never "templates" (see section 9).

### 4.7 Digital visiting card spotlight
- Left: a large 3D visiting card (tilt on pointer, auto-flip front/back, QR scan line). Below it, a small phone showing a WhatsApp-style chat bubble with the card link (generic chat UI, no WhatsApp logo inside the illustration).
- Right: title "A visiting card you never need to reprint" + points: scan to save contact · one-tap call, WhatsApp and directions · update timings anytime · share on WhatsApp in one tap · print-ready version included.

### 4.8 How it works
Three steps on a line that draws itself as you scroll (vertical on mobile):
1. Share your details on WhatsApp or a 10-minute form.
2. We design your website and visiting card in 24–48 hours.
3. Approve, share your link, and update timings yourself anytime.

### 4.9 Built for the new NMC rules
Ink band, paper text, shield icon. "Built for the NMC Guidelines on Ethical Advertising (6 Oct 2026)". Three points: factual information only · no patient testimonials, ratings or before/after photos · no superlative claims. Small line: "Also suitable for dental, Ayurveda, homeopathy and physiotherapy councils' rules."

### 4.10 Pricing
- Three cards (Doctor / Clinic / Small hospital) with setup price, renewal, inclusions and "Get started". Clinic card gets a subtle "Most popular" marigold tag.
- Under the cards: "Add your clinic's doctors: ₹1,499 per doctor portfolio · Own domain at actual cost · Done-for-you updates ₹299 · Prices {incl./excl.} GST".
- No Founding banner and no GST note on the public site (removed 19 Nov 2026). Founding renewals stay an admin-only setting.

### 4.11 For multi-doctor clinics and hospitals
Sage band: "One website for your clinic, a portfolio for every doctor." Small diagram: clinic site in the centre linked to 3 doctor cards. Button "Talk to us".

### 4.12 Sample sites gallery
Horizontally scrollable cards (snap) with real renders of sample sites: 2 doctors, 4 clinics, 1 hospital. Each labelled "Sample".

### 4.13 FAQ (accordion)
- Is this allowed under NMC rules?
- Do I have to pay every year? (setup once, renewal from year 2 covers hosting, security and updates you make yourself)
- Can I use my own domain?
- How do I change timings?
- Will another clinic have the same design? (honest answer, see section 9)
- What's included in the visiting card?
- Who owns my content? (you do)
- We have 4 doctors; how does it work?

### 4.14 Final CTA
Large Fraunces line "Get your website live this week." + WhatsApp button + "or call {phone}". A marigold underline draws under "this week" when in view.

### 4.15 Footer
Ink background. Logo, "A Sym HealthTech product, Pune". Columns: Products (Doctors, Clinics, Hospitals, Visiting card) · Company (Pricing, Contact) · Legal (Terms, Privacy). © year.

Mobile: floating WhatsApp button bottom-right (appears after the hero scrolls out).

Copy rules: short sentences, no exclamation marks, no "best/leading/#1/top" about MediReach or anyone else.

---

## 5. Specialty design themes

One clinic layout + one hospital layout in Phase 1, each skinned by a **specialty theme**. A theme is configuration, not separate code:

```
{ key, name, icon, palette: { primary, accent, soft }, heroIllustration,
  suggestedServices: [...], sectionOrder: [...], sectionLabels: {...}, emphasis }
```

| Theme | Primary | Accent | Soft | Emphasis |
|---|---|---|---|---|
| General OPD | `#0A3F3F` | `#F2994A` | `#E0F2F1` | Timings, walk-in info, services |
| Skin & Hair | `#5B3A4A` | `#D9A38B` | `#F4E6E0` | Treatments by concern, equipment (no before/after) |
| Dental | `#1F4E6B` | `#7FC8D6` | `#E3F2F5` | Procedures list, chairs/equipment, fees |
| Eye | `#203A5C` | `#6BA6D6` | `#E4EEF7` | Conditions, diagnostics, optical counter |
| ENT | `#2E4A3F` | `#C9A34A` | `#E9EFE6` | Procedures, audiology/diagnostics |
| Cardiology | `#5A1F2B` | `#E07A6B` | `#F6E5E3` | Tests (ECG, Echo, TMT), consultation hours |
| Ayurveda | `#4A5A23` | `#C88A2C` | `#F1EEDC` | Therapies (Panchakarma etc.), consultation |
| Homeopathy | `#2F5D50` | `#9DBF7A` | `#EAF2E3` | Consultation process, conditions treated |
| Physiotherapy | `#174A5C` | `#F08A4B` | `#E2EFF2` | Therapy types, equipment, home visits |
| Paediatrics | `#2B4C7E` | `#F2B84B` | `#EAF0FA` | Vaccination schedule info, timings |
| Gynaecology | `#5C2E55` | `#E39AB1` | `#F6E8EF` | Services, antenatal care info |
| Orthopaedics | `#2C3E50` | `#E3A23B` | `#E8ECEF` | Procedures, physiotherapy link |
| Small hospital | `#0E5655` | `#C8664B` | `#E0F0EF` | 24×7 bar, departments, beds, insurance |

Illustrations: simple line icons per specialty (tooth, eye, leaf, spine, heart outline, etc.). No body imagery, no patient photos.

---

## 6. Admin dashboard

Goal: as good as Linear or Notion, but warmer. Calm, fast, never cluttered, fully usable on a phone during field visits.

### Layout
- **Desktop (≥1024 px):** left sidebar 248 px, ink background, paper text, amber indicator on active item; collapsible to 72 px. Top bar on paper: page title, global search (⌘K), "+ New" split button (Doctor / Clinic / Hospital), avatar menu.
- **Tablet:** collapsed icon sidebar.
- **Mobile:** top bar + **bottom tab bar**: Overview · Doctors · + (raised ink circle → choose Doctor / Clinic / Hospital) · Clinics · More (drawer).
- Content max width 1280 px, 24 px gutters (16 px on mobile).

### Components
- **Stat cards:** small muted label, large Fraunces number, trend chip. Breakdown by product (doctor / clinic / hospital). Renewals due in 30 days card.
- **Tables:** sticky header, 52 px rows, hover sage; on mobile each row becomes a card (logo/photo, name, type · area, status badge).
- **Status badges:** Draft (grey), In review (marigold), Published (leaf), Suspended (clay). Founding = marigold star. Renewal due = clay dot.
- **Multi-step forms** (doctor and clinic/hospital): left vertical stepper with ticks on desktop; top progress bar "Step 3 of 10" on mobile; sticky bottom bar Back / Save draft / Next; autosave indicator.
- **Inputs:** 44 px, 10 px radius, labels above, helper text below, errors in clay.
- **Compliance scanner:** clay wavy underline on offending phrases, side panel listing issues with jump links; Publish disabled with an explanatory tooltip.
- **Timing editor:** 7 day rows, open/closed toggle, multiple slots, "Copy to all weekdays", "24×7" toggle for hospitals.
- **Photo upload:** drag/drop or camera, square crop for profile/logo, drag to reorder gallery.
- **Theme picker** (clinic/hospital): grid of specialty theme swatches with live mini-preview.
- **Google snippet preview:** realistic search-result preview, updates live.
- **Designs page:** rows for Doctor portfolio, Clinic site, Hospital site, Visiting card; 5 slot cards per row ("Coming soon" slots: dashed border + sage placeholder) + the specialty themes grid.
- **Empty states, skeletons, toasts** (bottom-centre mobile, top-right desktop).
- **Charts:** simple ink bars, marigold for the current month.

---

## 7. Doctor portfolio designs

Five design slots (`classic`, `t2`–`t5`); a slot only renders for real doctors once it is "Ready" in Dashboard → Design templates (`classic` always is). Each design has its own palette (not the MediReach brand), uses local Pexels photos (credits in `public/templates/*/CREDITS.md`) and has a fictional demo doctor in `src/fixtures/demo-doctors`. Every section hides itself when its data is empty; H1, intro sentence, nearby doctors and JSON-LD come from the shared wrapper. No ratings, reviews, testimonials, patient counts or superlatives.

- **Design 1 — Serene Care** (`templates/portfolio/classic`, default): soft and elegant. Deep plum, rose actions, blush/cream washes, a thin gold line, Fraunces headings. Light hero over a cross-fading photo carousel, arched portrait with a rotating name ring and drifting petals, welcome cards, about with pull quote and a photo plus the profile photo, services cards, numbers, conditions chips, horizontal education timeline, clinic tabs (address, timings, map; no photo), appointment form, recognition, beyond medicine, health tips, gallery, FAQ. Demo: Dr. Rhea Sardesai, gynaecologist (`/sample/rhea-sardesai`). Card: Classic with the doctor's card colour style (demo uses DOC-PLUM).
- **Design 2 — Clinic Modern** (`t2`): dark navy hero, teal actions, bold sans. Demo: Dr. Arnav Deshpande, general physician.
- **Design 3 — Modern Edge** (`t3`): bold and editorial. Near-black ink, cobalt and signal-orange, square corners, big uppercase type, numbered sections. Hero carousel that wipes in from the right, services ticker, bento "at a glance", framed portrait, services rail, numbered conditions, stacking education cards, all clinics open side by side, recognition by year, split-screen beyond medicine, footer name in outline type. Matching card `card/t3`. Demo: Dr. Siddharth Rane, orthopaedic surgeon (`/sample/siddharth-rane`).
- Existing databases: `npm run sync:templates` renames the built slots (only while they still have their old default names) and marks them ready; safe to re-run.
- **Design 4 — Warm Heritage** (`t4`): warm and traditional. Forest green, terracotta actions, saffron and cream paper, Fraunces, line mandalas, scalloped edges. Letterhead nav with the name centred, hero photos that open in a widening circle, plain round portrait, info medallions, framed rectangular photos (about, conditions), rosette service tiles, centred education path, clinics (main clinic open with timings; others below, open on request), medallion awards, tilted beyond-medicine photo. Card `card/t4`. Demo: Dr. Prachi Bhave, paediatrician (`/sample/prachi-bhave`).
- **Design 5 — Specialist Pro** (`t5`): crisp and clinical. Deep slate, crimson actions, ice panels, cyan data, beating heart mark, section-dot rail on wide screens. Hero photos that come into focus from a blur, credentials card, KPI strip, services as tabs, searchable conditions, credentials columns, weekly schedule grid with today highlighted, clinic cards with a small map, magazine-style beyond medicine. Card `card/t5`. Demo: Dr. Kunal Bhatia, cardiologist (`/sample/kunal-bhatia`).
- Clinics in every design: the doctor's own clinics are shown in the design's full clinic layout; hospitals they visit as a consultant are listed briefly below (no photo: name, area, visiting days; each row opens for address, phone, fee and directions) by `templates/shared/VisitingHospitals.tsx`. Design 5 shows one clinic at a time with its own weekly timetable; design 4 the main clinic open, others on request.
- Each design has its own demo doctor with a different specialty; the sample switcher opens each design with its own doctor.
- Photos by specialty in all five designs (`templates/shared/specialty-photos.ts`): hero carousels and photo bands use the set for the doctor's specialty (women's health, orthopaedics, children, heart, skin, dental, eye, ENT, Ayurveda/homoeopathy, mental health), checking the primary specialty first, then the others, then the system of medicine. With no match, design 1 uses its own neutral photos (`public/templates/serene-care`) and the others general clinic photos. Add a specialty by adding 7 photos and one line in that file.

## 7b. Clinic designs (general clinics)

Three general clinic designs with their own colours (not the specialty theme's), in clinic layout slots t2–t4 (`templates/site-designs.ts` CLINIC_DESIGNS, whose order is the picker order; each has its own demo clinic at `/sample/clinic/{key}` with a demo login and dashboard). For General and Multispecialty clinics they replace the General OPD specialty design in the pickers. The site card uses the design's palette.

- **Design 1 — Fresh Wellness** (`templates/clinic/t3`): light and calm. Deep indigo, violet actions, fresh mint and lavender washes, rounded everything. Floating pill navbar, bright hero over photos that open from the centre with drifting colour blobs and an "our doctors" card, a quick bar (hours, call, location, book) overlapping the hero within the first screen, services ticker, about with a bento of facts (years, doctors, logo, languages, registration), services with a category sidebar, doctors in a slider (initials tile when there is no photo), "every generation" band, the week as day tiles with today highlighted, facilities and equipment, accreditations and insurers, gallery, appointment form with a call-back panel, map, quick facts, light footer with a gradient call-to-action. Demo: Swasthya Family Clinic, Wakad (`/sample/clinic/swasthya-clinic`).

- **Design 2 — Bright Care** (`templates/clinic/t2`): bright and photo-led. Medical blue and deep navy, warm coral actions, ice-blue washes, sun-yellow eyebrows on dark bands, Plus Jakarta Sans. Hero over photos that sweep in on a slant (the clinic's cover first, then the design's clinic photos), live open/closed badge, glass card with clinic hours, info cards overlapping the hero, about collage with a "years of care" badge, counting numbers, services as cards with group tabs, "your visit" steps, doctor cards with "Book appointment" (picks that doctor in the form), photo band, weekly timings with today highlighted, facilities and equipment, accreditations and insurance ticker, gallery mosaic, appointment form (requests go to the owner's account and email), map with address card, quick facts, full footer with "Clinic login". Demo: Sanjeevani Multispeciality Clinic, Baner (`/sample/clinic/sanjeevani-clinic`).
- **Design 3 — Emerald Care** (`templates/clinic/t4`): warm and premium. Deep emerald, soft gold and cream, Fraunces serif headings, gold line-and-diamond ornaments. Centred hero over photos that rise in from the bottom, with a glass strip (hours, doctors, location) inside the hero so it is always on the first screen; about with a gold-framed photo, logo seal, drop cap and serif figures; services as an accordion of numbered categories; doctors with round portraits in gold rings (serif monograms without a photo); three-generations band; consulting-hours table; facilities on a dark emerald band; gold accreditation seals; gallery; appointment form; map; quick facts; dark emerald footer. Demo: Goyal Family Clinic, Aundh (`/sample/clinic/goyal-clinic`).

## 7c. Hospital designs

Hospital designs live in hospital layout slots (`templates/site-designs.ts` HOSPITAL_DESIGNS, offered for every hospital type in place of the Small hospital specialty design; demo hospital at `/sample/hospital/{key}` with a demo login and dashboard, shared demo pages in `components/demo-sites/DemoSitePages.tsx`). Hospital rules from studying hospital websites: the 24×7 emergency number is always visible at the top; quick-action tiles under the hero; departments you can explore with their doctors; doctors filterable by department; accreditations shown high up; red is used only for emergency.

- **Design 1 — Prime Care** (`templates/hospital/t2`): calm and trustworthy. Deep navy and steel blue, fresh green for booking, red only for emergency, bold Plus Jakarta Sans headings (`.pc-theme`, `pc-*` tokens). Emergency strip; white sticky nav with Emergency and Book buttons; hero over black-and-white photos under one navy veil (the same shade on every screen) that wipe in from the right, with a "Find a doctor" card (department → doctor → book; its own dropdowns that close on a pick) and four quick-action tiles that fit the first screen on desktop (tiles hidden on phones, where the hero buttons do the job); count-up figures; about with accreditation chips; departments as cards (icon, what it treats, its doctors by name, Book and "Meet the doctors", which filters the doctors section; a navy "Not sure which department?" card at the end); treatments and procedures as articles (the first one large, the rest in a grid, photo + name + description with Read more / Read less, "Show all" past seven); services by category; doctors directory with department filters (two per row on phones); emergency band with an ECG line; beds (bars per bed type), OPD week table and visiting hours; facilities and equipment; accreditations and a cashless-insurers marquee; gallery; appointment form on navy; map; quick facts; dark footer with the hospital login; phone bar Emergency / Call / Book. Demo: Jeevandeep Hospital, Wakad (`/sample/hospital/jeevandeep-hospital`).

- **Design 2 — Grace Care** (`templates/hospital/t3`): warm and caring. Deep plum and rose on soft blush, Fraunces headings with a hand-drawn rose underline that draws itself, red only for emergency (`.gc-theme`, `gc-*` tokens). Plum info strip; white sticky nav with a red call button and the rose booking pill; split hero (badge, name, tagline, buttons, figures) beside an arch-framed photo carousel (soft cross-fade and zoom) with a slowly turning dashed ring and floating Emergency and Doctors cards, and a booking bar (speciality → doctor → book, the shared `templates/hospital/Picker.tsx`) that fits the first screen; about with an arch photo, a "years of care" seal, what the hospital offers and accreditation badges; specialities as tiles that open a panel (dialog) with what each treats and its doctors; treatments and procedures as alternating photo stories with Read more (four, then "Show all"); services as category accordions; doctors in a slider with arch-topped portraits, department filters and arrows; emergency band; patient and visitor information in tabs (OPD hours, visiting hours, beds and admission, insurance); facilities and an equipment panel; gallery; appointment card; map and quick facts; plum footer; phone bar Emergency / Call / Book. Demo: Vatsalya Mother and Child Hospital, Kothrud (`/sample/hospital/vatsalya-hospital`).

- **Design 3 — Serene Care** (`templates/hospital/t4`): fresh and modern. Teal #0D7377 with warm amber and mint washes, bold Plus Jakarta Sans, an amber dash before each eyebrow; red only for emergency (`.tc-theme`, `tc-*` tokens). Transparent header over a deep-teal hero (links in a glassy pill, red emergency button with the number, name after scrolling); hero with badge, name, tagline, buttons and a quick-links row beside a stacked photo frame whose photos slide up, floating Emergency and Cashless chips, and a drifting wave into the page, all on the first screen; highlights row with count-up figures; about with a photo pair and a "years of care" badge; departments as a bento grid whose layout leaves no gaps (`t4/layout.ts`); treatments and procedures as a reader (list of titles beside the open article, Read more; cards on phones); services in balanced columns on mint; doctors as profile cards with a department dropdown; emergency band split teal/red; OPD week table beside visiting-hours and beds cards; facilities on deep teal; accreditations beside the insurers card; gallery; appointment form; full-width map with an overlay card; quick facts; deep-teal footer; phone bar Emergency / Call / Book. Demo: Ashwath Bone and Joint Hospital, Baner (`/sample/hospital/ashwath-hospital`).

Treatments and procedures (clinics other than general clinics, and hospitals): a photo with a name and a description shows in "Treatments and procedures"; a photo without them goes to the gallery (`lib/procedures.ts`). Descriptions can be a few paragraphs (up to 2,000 characters); websites show a few lines with "Read more" (`components/public/ReadMore.tsx`).

Websites (clinic, hospital and doctor sites) show no MediReach breadcrumb trail: they are the doctor's or hospital's own site. Breadcrumbs stay on MediReach's own listing and hub pages. General clinic designs fold them back into one gallery.

Clinic and hospital owners get a dashboard home (`components/account/SiteOverview.tsx`, `/account/site/{id}`): a banner in the site's own photo with its logo, figures (new and monthly requests, doctors, departments and beds or services, photos), the latest requests and quick links that open the editor on the right tab (`?tab=`). The demo dashboards use the same screens.

## 8. Classic clinic and hospital sites (default layouts + themes)

**Clinic site (one long page with anchor nav):**
1. Header: logo or name, specialty category chip, area · city, primary actions (Call, WhatsApp, Directions); "Open now" badge.
2. Hero band in theme colours with the specialty line illustration and a one-line factual description.
3. About the clinic (factual).
4. Services (grouped as the theme defines) with short descriptions.
5. Our doctors: cards linking to each doctor's portfolio (or name + qualifications if no portfolio).
6. Timings (per day, multiple slots) + appointment note.
7. Facilities and equipment (factual list, no superiority claims).
8. Gallery (up to 8 photos of premises/equipment; no patients).
9. Location: map embed (lazy), address, landmarks, parking note.
10. Quick facts Q&A.
11. Footer: registration/licence line if provided, "Website by MediReach".

**Small hospital site** adds: sticky **24×7 emergency/contact bar**, departments grid, doctors by department, beds (number and types, factual), insurance/TPA and cashless list, facilities (lab, pharmacy, X-ray, OT, ICU if present), visiting hours, up to 12 photos.

## 9. Should we call them "templates"?

No. Publicly they are **"specialty designs"**: "Designs made for your specialty, personalised with your name, logo, colours, photos and details." That's accurate and not misleading, because each site *is* personalised. Two honesty rules:
- Never claim "custom-designed from scratch" or "unique design".
- The FAQ answers plainly: *"Will another clinic have the same design? Other clinics of your specialty may use the same design style, but your site carries your own name, logo, colours, photos, doctors and details. For a fully custom design, talk to us."*

Internally (code, dashboard), "template" and "theme" are fine.

## 10. Visiting cards (Classic)

- **Doctor card:** print 85 × 55 mm: name (Fraunces), specialty, degrees, primary clinic + area, phone; QR on the right with "Scan for timings and directions"; thin ink bar with the short URL/subdomain.
- **Clinic/hospital card:** logo, name, category, address, timings summary (or "24×7"), phone, QR; colours from the specialty theme.
- **Phone-share version** (1080 × 1920) for each: photo/logo top, name, details, large QR, short URL.
- Must print well in black and white.

## 11. Slots reserved for Phase 2 designs

- Doctor portfolio: 1 Classic (built) · 2 Clinic Modern · 3 Minimal Mono · 4 Warm Heritage · 5 Specialist Pro.
- Clinic site: 1 Classic (built, specialty themes) · 2 **Bright Care** (picker Design 2) · 3 **Fresh Wellness** (picker Design 1) · 4 **Emerald Care** (picker Design 3) · 5 **Radiance** (Skin clinic Design 1).
- **Radiance** (`templates/clinic/t5`, `rd-*` tokens, `.rd-theme`): a calm, premium skin studio. Ivory and blush, deep cocoa, rose gold, Fraunces with italic accents. Light hero with a framed photo carousel, turning text badge, floating hours and doctors chips, info bar in the first screen; ribbon of concerns; treatments by concern (tabs); **treatment journal**: the clinic's own photos with a name and a few paragraphs (added in its dashboard) as a featured article plus article cards, read in a full reader with previous / next and its own #address (`#t-chemical-peels`); tall doctor portraits; split photo band; first visit in four steps; cocoa facilities band. No before/after photos. Demo: Tvacha Skin and Hair Clinic, Koregaon Park (`/sample/clinic/tvacha-clinic`). Specialty designs list only their own types in `SITE_DESIGNS` (`types: ["skin"]`) and are numbered among them (`designNumber`).
- Clinic site, extra specialty slots (clinics only, `CLINIC_EXTRA_TEMPLATE_KEYS` in lib/constants.ts; doctors and hospitals keep 5): 6 **Velvet** (Skin clinic Design 2) · 7 **Aura** (Skin clinic Design 3) · 8 **Pearl** (Dental clinic Design 1) · 9 **Frost** (Dental clinic Design 2) · 10 **Sorbet** (Dental clinic Design 3) · 11 **Arnica** (Homoeopathy clinic Design 1) · 12 **Pulsatilla** (Homoeopathy clinic Design 2) · 13 **Calendula** (Homoeopathy clinic Design 3) · 14 **Tulsi** (Ayurveda clinic Design 1) · 15 **Kesar** (Ayurveda clinic Design 2) · 16 **Kamal** (Ayurveda clinic Design 3). Slot keys reach two digits from t10, so lists sort slots with `bySlot` / `slotIndex` (lib/constants.ts), never as text. Add the next key there for each new specialty design; `npm run sync:templates` adds the slot to an existing database.
- **Velvet** (`templates/clinic/t6`, `vv-*` tokens, `.vv-theme`): a modern, editorial skin clinic. Ink black, champagne and nude; light sans-serif headings with one italic serif word, sharp corners, fine gold rules. Ink hero split in two (text, rotating concern line and an info row on the left; a full-height photo panel that wipes between photos on the right; photo first on phones); about with figures; an editorial **concern index** (numbered rows that open, Skin / Hair / … tabs, all text in the page); the **treatment journal** on ink as a rail of tall article cards with a reader that slides in from the side (previous / next, `#t-…` addresses; helpers shared with Radiance in `templates/clinic/journal.ts`); one doctor gets a feature layout, several get portrait cards; split photo band; first visit in four steps; timings on ink; facilities grid and equipment list. Demo: Aabha Skin Clinic, Kalyani Nagar, one dermatologist (`/sample/clinic/aabha-clinic`).
- **Aura** (`templates/clinic/t7`, `au-*` tokens, `.au-theme`): a warm, friendly family skin clinic. Terracotta, sand and deep olive; bold rounded sans-serif headings with a hand-drawn terracotta underline that draws itself; pill buttons and soft rounded cards. Centred hero (name, tagline, buttons, concern chips) over a reel of tilted photo cards that drifts slowly (pauses on hover), with hours, doctors and location as pills inside the first screen; about with figure pills and the logo as a bobbing sticker; **treatments as colour blocks**, one per group, every service and description visible (with 4+ groups the first block is tall and an odd last one spans two columns); **treatment notes**: a list beside a large photo that follows the pointer, opened in a split-screen reader (photo / text) with previous / next and `#t-…` links; doctors with round portraits in a turning dotted ring; the first visit as a timeline beside a photo on olive; pill-shaped contact bar on phones. Demo: Kanti Skin Clinic, Kothrud, two dermatologists (`/sample/clinic/kanti-clinic`).
- **Pearl** (`templates/clinic/t8`, `pl-*` tokens, `.pl-theme`): a fresh, bright family dental clinic. Pearl white, deep sea blue and aqua, with a butter-yellow highlighter that sweeps under one word of each heading and twinkling four-point sparkles; bold sans headings and soft rounded corners. Hero: name, tagline and buttons beside a large **tooth-shaped photo frame** whose photos rise in one after another (7.5 s), with years and treatments as floating chips and hours, dentists and location as cards in the first screen (photo before the cards on phones); about in an arched photo with the logo as a tile; **treatments with the clinic's groups as tabs** (a list down the side on laptops, every service in the page); **treatment guides** as an accordion of tall photo panels (the one under the pointer opens wide; closed panels show the name written upwards), read in a reader with previous / next and `#t-…` links; dentists as square portrait cards; "clean, safe and well equipped" facilities and equipment on deep blue; the first visit as four steps along a smile-shaped line that draws itself, then four everyday habits "between visits"; timings with a toothache note; deep blue footer. Demo: Muskaan Dental Care, Hadapsar, an orthodontist and an endodontist (`/sample/clinic/muskaan-dental`).
- **Frost** (`templates/clinic/t9`, `fr-*` tokens, `.fr-theme`): a cool, modern dental studio. Graphite, fresh mint and icy white; crisp small corners, hairlines, small uppercase labels, sections numbered in order (01 About, 02 Treatments…) and a mint bar that grows under one word of each heading. Hero split in two: name, tagline, buttons and figures (years, dentists, treatments) on the left; on the right the clinic's photos wipe in from the left under a mint **scan line** that sweeps down now and then, with a frosted card for hours, dentists and location (below the photo on phones); about beside a photo in an offset mint frame with the logo as a tile; **every treatment as a tile with filter chips** (All and each group); **treatment guides as a carousel** (swipe or arrows, a progress bar) with a reader that puts the photo beside the text, previous / next and `#t-…` links; dentists as wide profile cards; "technology and hygiene" on graphite (facilities list and numbered equipment tiles); the first visit as four outlined numbers along a line that fills; timings with a dental-pain note; appointment on mint. Demo: Hasya Dental Studio, Kharadi, a prosthodontist and an orthodontist (`/sample/clinic/hasya-dental`).
- **Sorbet** (`templates/clinic/t10`, `sb-*` tokens, `.sb-theme`): playful, made for families with children. Pastel lilac, peach, lemon, mint and sky on cream with deep plum text; chunky rounded shapes, wavy edges between sections, sticker labels that wiggle, and the key word of each heading on a tilted lemon sticker that pops in. Hero: name, tagline and buttons beside a **morphing blob** of the clinic's photos (cross-fading) on a lilac blob, with stickers for years and dentists, then hours, dentists and location as pastel tiles in the first screen; about in a blob photo with figure bubbles; **treatments as pastel groups that open** (native `<details>`, the first open, everything in the page); **treatment guides as big pastel cards that stick and stack** as you scroll (laptops), with a reader (previous / next, `#t-…` links); dentists in blob portraits on pastel cards; "habits for the whole family" on plum (brushing, toothpaste amounts by age, sweets, check-ups); facilities as tilted stickers; the first visit in four tilted cards on mint; timings with a toothache / knocked-out tooth note; appointment on lilac; plum footer with a wavy edge. Demo: Khushi Dental Care, Pimple Saudagar, a paediatric dentist and a dental surgeon (`/sample/clinic/khushi-dental`).
- **Arnica** (`templates/clinic/t11`, `ar-*` tokens, `.ar-theme`): calm and botanical, made for homoeopathy clinics. Deep moss green and sage on warm linen, with arnica yellow and a touch of lavender; a serif with italic key words on a yellow brush stroke that sweeps in, hand-drawn sprigs that draw themselves, scattered globules, and **remedy-label cards** (notched corners, double rule). Hero: blur-to-focus slideshow of remedy photos behind a remedy-label card with name, tagline, buttons and hours / doctor / location, and a turning seal on laptops; about in an arched photo with figures; **"Understanding homoeopathy"**: four principles, homoeopathy in India (AYUSH, NCH Act 2020, BHMS, state registration), a short history (1796 to 2020) and an "alongside, not instead of" note; treatments as group cards in columns; the first consultation as a growing timeline with what to bring; **clinic notes** as a featured note + cards with a reader (previous / next, `#t-…` links); one doctor as an oval feature, several as cards; "taking your medicines" on ink; facilities, timings with a 108 emergency note, registration, gallery; appointment on moss; ink footer. Demo: Amrut Homoeopathy Clinic, Viman Nagar, one homoeopath (`/sample/clinic/amrut-homoeopathy`).
- **Pulsatilla** (`templates/clinic/t12`, `pu-*` tokens, `.pu-theme`): light and modern, named after the violet pasque flower, where Arnica is an old apothecary. Soft lilac-white and white with deep aubergine, pulsatilla violet, silver sage and a gold "stamen" accent; bold sans headings with one word in a violet-to-mauve gradient; ripples (potentisation) and white globules. Hero: name, tagline, buttons and hours / doctors / location beside the clinic's photos in a **circle with spreading ripples**, orbiting globules and a years badge; a slow violet ribbon of what the clinic helps with; about with a pill-shaped photo and a figures card; **"How a homoeopathic medicine is made"** (source, mother tincture, dilution and succussion, globules), four facts on dark tiles (1796, AYUSH, BHMS, NCH Act 2020) and **questions people ask** (native `<details>`); conditions as an **editorial index** (group on the left, items in two columns); the first visit as a line of four steps with what to bring; **notes as a magazine page** (featured note + numbered list) with a **reader that slides in from the right**; doctors as cards (one: a feature with ripples); **"Alongside, not instead of your other care"** over a meadow photo (other medicines, vaccination, 108 emergency); facilities, timings, registration, gallery; appointment on lilac; aubergine footer. Demo: Saumya Homoeopathy Clinic, Deccan Gymkhana, two homoeopaths (`/sample/clinic/saumya-homoeopathy`).
- **Calendula** (`templates/clinic/t13`, `ca-*` tokens, `.ca-theme`): warm and sunny, named after the marigold, where Arnica is an old apothecary and Pulsatilla is cool violet. Cream and sand with deep teal ink, calendula orange and peach; Fraunces headings with the key word **circled by a hand-drawn marigold loop** that draws itself in; rounded "bento" tiles, flowers drawn as petals, sunburst rays. Hero: a **bento** of tiles (name, tagline and buttons; the clinic's photos **rising into a tall tile**; today's hours, the doctors' faces and the way there); about with a photo and figure tiles; **"a consultation about all of you"**: a calendula of eight petals (complaint, sleep, appetite, mood, weather, routine, history, family), each with what is asked and an example question; "Homoeopathy, simply explained" (three principles, homoeopathy in India, and **cards that turn over** to correct common misunderstandings); conditions as coloured **masonry tiles**; the **care journey** from before the first visit to the months after, along a line that **fills as you scroll**; notes as a list beside a large preview, with a reader that rises into the middle of the screen (reading bar); doctors in **petal frames**; "Alongside, not instead of your other care" on marigold (108 emergency); facilities, timings on teal, registration, gallery; appointment on teal; teal footer. Demo: Prakruti Homoeopathy Clinic, Baner, two homoeopaths (`/sample/clinic/prakruti-homoeopathy`).
- **Tulsi** (`templates/clinic/t14`, `tl-*` tokens, `.tl-theme`): the first Ayurveda design, warm and Indian without being kitsch. The **green** one of the three Ayurveda designs (Kesar is saffron and indigo, Kamal lotus pink and plum): pale tulsi-leaf pages, banana-leaf bands and cards, deep forest green (#14301F) for the deep sections and footer, leaf green (#2B6A40) for buttons, with turmeric and a touch of kumkum red as accents; Fraunces headings with the key word in **kumkum italic over a turmeric double underline** that grows in; **temple-arch** photo frames (one clipPath, `#tl-arch`), **palm-leaf** cards with ruled lines and binding holes, kolam dot grids, mandalas that turn slowly, a diya, a tulsi sprig, and short Devanagari words beside each eyebrow (decorative, `aria-hidden`). Hero: a **toran** of mango leaves and marigolds swaying across the top (fixed scale, never cropped), the clinic's photos in an arch over a mandala (sepia-to-clear slides), a years badge, and a palm-leaf strip of hours (open now), physicians and the way there; about with an arch photo and figures; **"The knowledge of life"**: three overlapping circles for **Vata, Pitta and Kapha** with tabs (qualities, what each governs, what imbalance looks like; prakriti and vikriti), Ayurveda in India today (Ministry of Ayush, NCISM, BAMS, State Board, Ayurvedic Pharmacopoeia) and the Brihat Trayi; treatments as palm-leaf "leaves"; the first consultation in four steps with what to bring and the eight-fold examination (Ashtavidha pariksha); **Panchakarma** in three stages (Purvakarma → the five therapies → Paschat karma) with a safety note, shown only when the clinic lists Panchakarma; **Dinacharya and Ritucharya**: a sun that travels an arc through the day (moon after 7 pm, starts at India's current hour) and the six seasons with the current one marked; notes as palm leaves with a reader that unrolls; doctors in arches; **taking Ayurvedic medicines safely** on brown (only as prescribed, licensed makers, tell every doctor, extra care in pregnancy, children, kidney or liver disease); facilities, timings (108 emergency), registration, gallery; appointment on tulsi green; brown footer with a toran and a diya. Copy rules as homoeopathy: no "cure", never "no side effects" or "100% natural/safe", always alongside, not instead of, other care. Demo: Dhanvantari Ayurveda Clinic, Sadashiv Peth, two physicians (`/sample/clinic/dhanvantari-ayurveda`).
- **Kesar** (`templates/clinic/t15`, `ks-*` tokens, `.ks-theme`): Ayurveda Design 2, modern and calm where Tulsi is an old Ayurvedic house; named after saffron. Warm ivory with deep indigo ink, saffron, kesar-thread red and crocus lavender; **bold Jakarta headings** with one Fraunces italic word on a **saffron thread** that draws itself in; **capsule** and **leaf-shaped** photo frames, a slowly turning ring of the five elements' colours, drifting saffron threads, a fine squared-paper grid and a **marquee of Ayurvedic words** (Dinacharya, Ahara, Agni…) under the hero. Hero: a floating capsule header; name, tagline and buttons with hours (open now), the physician and the way there as three cards, beside the clinic's photos **opening like a flower** (circle reveal) in a capsule; about with a leaf photo and an indigo figures bar; **"Five elements, three doshas"**: a wheel of Space, Air, Fire, Water and Earth where choosing Vata, Pitta or Kapha lights its two elements and draws threads to the centre (qualities, what it governs, imbalance, what generally helps), Ayurveda in India today (Ministry of Ayush, NCISM, BAMS, registration) and the Brihat Trayi; **"Six tastes, one plate"**: a brass thali of six bowls (elements, everyday foods, which doshas each calms or adds to); treatments as **tabs**; the first visit in four steps on a thread that fills, what to bring and the **eight-fold examination as a ring**; Panchakarma (only when listed) as three stages and the five therapies on indigo; **"Your day, in dosha hours"**: a 24-hour dial ringed with Kapha, Pitta and Vata hours, a hand that turns to each step of the routine and a mark at India's current time; notes as a feature plus a sideways shelf, with a reader that **rises as a sheet**; doctors in capsules (one doctor as a feature with qualification chips); taking medicines safely over the saffron photo; **questions patients ask** (FAQ; the Panchakarma one only when listed); facilities, timings (108 emergency), registration, gallery; appointment on indigo; indigo footer. Same copy rules as Tulsi. Demo: Ojas Ayurveda Clinic, Prabhat Road, Erandwane, one physician (`/sample/clinic/ojas-ayurveda`).
- **Kamal** (`templates/clinic/t16`, `km-*` tokens, `.km-theme`): Ayurveda Design 3, soft and floral where Tulsi is an old Ayurvedic house and Kesar is modern; named after the lotus, with a Kerala thread. Cream and blush with deep plum ink, lotus pink, pollen gold and a leaf green; Fraunces headings with one italic word on a **pink wash** that spreads in, Devanagari eyebrows; **petal-shaped** photo frames (an SVG clip path), pebble frames, ripples on water and a few falling petals. Hero: a header that is clear over the hero and turns cream with a lotus reading line; name, tagline, buttons and one strip of hours (open now), physicians and the way there, beside the clinic's photos **blooming** (blur and scale) in a petal over a **lotus that opens** petal by petal, with a gold years badge and a "Kerala therapies" chip; about with a pebble photo and figures; **"What Ayurveda is, and isn't"** in two columns with Ayurveda in India today and the alongside note; **"Your nature, in seven questions"**: a prakriti quiz whose Vata, Pitta and Kapha bars fill as you answer (a starting point, not an assessment; nothing saved or sent); treatments as a **finder** (search and group chips); **"Therapies, the Kerala way"** on leaf green (only the Kerala therapies the clinic lists: Abhyanga, Elakizhi, Njavarakizhi, Pizhichil, Shirodhara, Thalapothichil and others, with what each name means), Panchakarma (only when listed) as three stages and the five therapies, and a who-it-doesn't-suit note; the first visit in four steps on a **stem that grows** into a lotus, what to bring and the eight-fold examination with Devanagari numerals; **"A year of six seasons"**: a ribbon of India's six ritus with today marked (food and routine for each; scrolls sideways on phones); notes as a photo feature plus numbered cards, with a reader that **slides in from the side** with contents and progress; doctors in petals (two offset; one as a feature); taking medicines safely over the lotus-leaf photo ("Natural is not the same as harmless"); facilities, timings (108 emergency), registration, gallery; appointment on plum; plum footer. Same copy rules as Tulsi. Demo: Nila Ayurveda Clinic, Bavdhan, two Kerala-trained physicians (`/sample/clinic/nila-ayurveda`).
- Hospital site: 1 Classic (built) · 2 **Prime Care** (picker Design 1) · 3 **Grace Care** (picker Design 2) · 4 **Serene Care** (picker Design 3) · 5 reserved.
- Visiting card: 1 Classic (built) · 2 Ink Bold · 3 Minimal · 4 Heritage · 5 Photo Card.
