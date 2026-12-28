import { absUrl, paths, SITE_NAME, SITE_URL } from "@/lib/site";
import { DEFAULT_HOSPITAL_CATEGORY } from "@/lib/constants";
import { areaServed, breadcrumbJsonLd, compact, listJoin, mentionsAll, NAMED_TITLE_MAX, nameVariants, siteNodeId, truncate, type Crumb, type QuickFact } from "@/lib/seo/profile";
import { siteDoctorPages, type SiteDoctorPage } from "@/lib/seo/pages";

export { siteNodeId };
import { DAY_NAMES, formatSlots, hasAnyTimings, openingHoursSpecification, slotsForDay, WEEK_ORDER } from "@/lib/timings";
import type { PublicEstablishment, PublicSiteDoctor } from "@/templates/types";

/**
 * Titles and descriptions for clinic and hospital sites
 * (MEDIREACH_BUILD_PROMPT.md, "Clinic and hospital pages"). Pure, so the admin
 * snippet preview and the public page always agree.
 */

const TITLE_MAX = 60;
const DESCRIPTION_MAX = 155;

export interface EstablishmentSeoInput {
  kind: "clinic" | "hospital";
  name: string;
  /** Category singular, e.g. "Skin Clinic" or "Maternity Hospital". */
  categoryName?: string;
  area?: string;
  city?: string;
  shortDescription?: string;
  doctorCount?: number;
  /** The doctors shown on the site, in its own order. */
  doctorNames?: string[];
  seo?: { titleOverride?: string; descriptionOverride?: string };
}

/**
 * The site's type as shown publicly: its category ("Skin Clinic",
 * "Maternity Hospital"), else "Clinic" / "Hospital".
 */
export function siteTypeName(kind: "clinic" | "hospital", categoryName?: string): string {
  return categoryName?.trim() || (kind === "hospital" ? "Hospital" : "Clinic");
}

const what = (e: EstablishmentSeoInput): string => siteTypeName(e.kind, e.categoryName);

/**
 * `{Name} – {Category} in {Area}, {City} | MediReach`, e.g. "Shree Skin Clinic –
 * Skin Clinic in Baner, Pune". Trimmed to ~60 chars by dropping, in order:
 * "| MediReach", the city, the area, the category. With one or two doctors
 * their names take MediReach's place ("… in Baner, Pune | Dr. Neha Joshi"), so
 * the site is found for them too.
 */
export function establishmentTitle(e: EstablishmentSeoInput): string {
  if (e.seo?.titleOverride) return e.seo.titleOverride;
  const place = (area?: string, city?: string) => (area && city ? ` in ${area}, ${city}` : area || city ? ` in ${area ?? city}` : "");
  const doctors = e.doctorNames ?? [];
  if (doctors.length === 1 || doctors.length === 2) {
    const named = `${e.name} – ${what(e)}${place(e.area, e.city)} | ${doctors.join(", ")}`;
    if (named.length <= NAMED_TITLE_MAX) return named;
  }
  const candidates = [
    `${e.name} – ${what(e)}${place(e.area, e.city)} | ${SITE_NAME}`,
    `${e.name} – ${what(e)}${place(e.area, e.city)}`,
    `${e.name} – ${what(e)}${place(e.area)}`,
    `${e.name} – ${what(e)}`,
    e.name,
  ];
  return candidates.find((c) => c.length <= TITLE_MAX) ?? truncate(e.name, TITLE_MAX);
}

/**
 * Factual: the short description, led by "{Name}, {category} in {Area},
 * {City}." unless it already says where, and with the doctors' names; without
 * one, "… Doctors, services, timings, address and contact."
 */
export function establishmentDescription(e: EstablishmentSeoInput): string {
  if (e.seo?.descriptionOverride) return truncate(e.seo.descriptionOverride, DESCRIPTION_MAX);
  const place = [e.area, e.city].filter(Boolean).join(", ");
  const category = what(e).toLowerCase().replace(/\bent\b/, "ENT");
  const lead = `${e.name}, ${category}${place ? ` in ${place}` : ""}.`;
  const names = (e.doctorNames ?? []).slice(0, 3);
  const doctors = names.length ? ` ${names.length < (e.doctorNames ?? []).length ? `Doctors include ${names.join(", ")}` : listJoin(names)}.` : "";
  if (e.shortDescription) {
    const text = mentionsAll(e.shortDescription, [e.area, e.city]) ? `${e.shortDescription}${doctors}` : `${lead}${doctors} ${e.shortDescription}`;
    return truncate(text, DESCRIPTION_MAX);
  }
  return truncate(doctors ? `${lead}${doctors} Services, timings, address and contact.` : `${lead} Doctors, services, timings, address and contact.`, DESCRIPTION_MAX);
}

/**
 * Title of the MediReach listing page (folder URL) shown in Google next to the
 * site's own website: `{Name}, {Category}, {Area}, {City} | MediReach`,
 * trimmed by dropping the city, the area, then the category.
 */
export function establishmentListingTitle(e: EstablishmentSeoInput): string {
  const parts = [what(e), e.area, e.city];
  const candidates = [3, 2, 1, 0].map((n) => `${[e.name, ...parts.slice(0, n).filter(Boolean)].join(", ")} | ${SITE_NAME}`);
  return candidates.find((c) => c.length <= TITLE_MAX) ?? truncate(`${e.name} | ${SITE_NAME}`, TITLE_MAX);
}

/** "MediReach listing of Shree Skin Clinic, skin clinic in Baner, Pune: timings, address, doctors, phone and website." */
export function establishmentListingDescription(e: EstablishmentSeoInput): string {
  const place = [e.area, e.city].filter(Boolean).join(", ");
  const category = what(e).toLowerCase().replace(/\bent\b/, "ENT");
  return truncate(`MediReach listing of ${e.name}, ${category}${place ? ` in ${place}` : ""}: timings, address, doctors, phone and website.`, DESCRIPTION_MAX);
}

/** At most this many doctors are named in the intro sentence. */
const INTRO_DOCTORS = 6;

/** "{Name} is a {category} in {Area}, {City}, with {n} doctors: {names}." */
export function establishmentIntro(e: EstablishmentSeoInput): string {
  const category = what(e).toLowerCase().replace(/\bent\b/, "ENT");
  const article = /^[aeiou]/i.test(category) || category.startsWith("ENT") ? "an" : "a";
  const place = [e.area, e.city].filter(Boolean).join(", ");
  const doctors = e.doctorCount ? `, with ${e.doctorCount} doctor${e.doctorCount === 1 ? "" : "s"}` : "";
  const all = e.doctorNames ?? [];
  const names = doctors && all.length ? (all.length > INTRO_DOCTORS ? `, including ${listJoin(all.slice(0, INTRO_DOCTORS))}` : `: ${listJoin(all)}`) : "";
  return `${e.name} is ${article} ${category}${place ? ` in ${place}` : ""}${doctors}${names}.`;
}

// ---------------------------------------------------------------------------
// Public page SEO: breadcrumbs, quick facts, JSON-LD
// ---------------------------------------------------------------------------

/** SEO input from a public site. */
export function seoInputOf(s: PublicEstablishment): EstablishmentSeoInput {
  return {
    kind: s.kind,
    name: s.name,
    ...(s.category ? { categoryName: s.category.name } : {}),
    area: s.address.area.name,
    city: s.address.city.name,
    ...(s.shortDescription ? { shortDescription: s.shortDescription } : {}),
    doctorCount: s.doctors.length,
    doctorNames: s.doctors.map((d) => d.name),
    seo: s.seo,
  };
}

/** "Skin Clinic · Baner, Pune", "Maternity Hospital · Wakad, Pune". */
export function establishmentSubheading(s: PublicEstablishment): string {
  return `${siteTypeName(s.kind, s.category?.name)} · ${s.address.area.name}, ${s.address.city.name}`;
}

/**
 * Home › Pune › Skin Clinics › Baner › Shree Skin Clinic (clinics)
 * Home › Pune › Hospitals › Wakad › Sai Hospital (hospitals)
 * Home › Pune › Hospitals › Maternity Hospitals › Wakad › Sai Care (hospitals with a type)
 */
export function establishmentBreadcrumbs(s: PublicEstablishment): Crumb[] {
  const { city, area } = s.address;
  const crumbs: Crumb[] = [
    { name: "Home", url: absUrl("/") },
    { name: city.name, url: absUrl(paths.city(city.slug)) },
  ];
  if (s.kind === "hospital") {
    crumbs.push({ name: "Hospitals", url: absUrl(paths.hospitals(city.slug)) });
    if (s.category && s.category.slug !== DEFAULT_HOSPITAL_CATEGORY) {
      crumbs.push({ name: s.category.plural, url: absUrl(paths.hospitalType(city.slug, s.category.slug)) });
      crumbs.push({ name: area.name, url: absUrl(paths.hospitalTypeArea(city.slug, s.category.slug, area.slug)) });
    } else {
      crumbs.push({ name: area.name, url: absUrl(paths.hospitalsArea(city.slug, area.slug)) });
    }
  } else if (s.category) {
    crumbs.push({ name: s.category.plural, url: absUrl(paths.clinicCategory(city.slug, s.category.slug)) });
    crumbs.push({ name: area.name, url: absUrl(paths.clinicCategoryArea(city.slug, s.category.slug, area.slug)) });
  }
  crumbs.push({ name: s.name, url: s.url });
  return crumbs;
}

function timingsText(s: PublicEstablishment): string {
  if (s.is24x7) return `${s.name} is open 24 hours, all 7 days.`;
  if (!hasAnyTimings(s.timings)) return `Please call ${s.name} for timings.`;
  const days = WEEK_ORDER.map((day) => `${DAY_NAMES[day]} ${formatSlots(slotsForDay(s.timings, day))}`);
  return `${days.join("; ")}.`;
}

/** Factual Q&A answered from the data (rendered visibly; no FAQ markup needed). */
export function establishmentQuickFacts(s: PublicEstablishment): QuickFact[] {
  const facts: QuickFact[] = [
    { question: `Where is ${s.name}?`, answer: `${s.name} is at ${s.address.fullAddress}.${s.address.landmark ? ` Landmark: ${s.address.landmark}.` : ""}` },
    { question: `What are the timings of ${s.name}?`, answer: timingsText(s) },
  ];
  if (s.doctors.length > 0) {
    facts.push({ question: `Which doctors practise at ${s.name}?`, answer: `${listJoin(s.doctors.map((d) => (d.specialty ? `${d.name} (${d.specialty})` : d.name)))}.` });
  }
  const offered = [...new Set([...s.departments.map((d) => d.name), ...s.services.map((x) => x.name)])].slice(0, 12);
  if (offered.length > 0) {
    facts.push({ question: `Which treatments and services are available at ${s.name} in ${s.address.area.name}, ${s.address.city.name}?`, answer: `${listJoin(offered)}.` });
  }
  if (s.beds) {
    // "General" → "general", but acronyms stay (ICU, NICU).
    const lower = (t: string) => t.split(" ").map((w) => (w.length > 1 && w === w.toUpperCase() ? w : w.toLowerCase())).join(" ");
    const types = s.beds.types.map((b) => `${b.count} ${lower(b.type)}`);
    facts.push({ question: `How many beds does ${s.name} have?`, answer: `${s.beds.total} beds${types.length ? `: ${listJoin(types)}` : ""}.` });
  }
  if (s.insurance?.cashless) {
    facts.push({
      question: `Is cashless treatment available at ${s.name}?`,
      answer: s.insurance.providers.length ? `Yes, with ${listJoin(s.insurance.providers)}.` : "Yes. Please call to check your insurer.",
    });
  }
  if (s.languages.length > 0) facts.push({ question: `Which languages are spoken at ${s.name}?`, answer: `${listJoin(s.languages)}.` });
  return facts;
}

/** Category slug → schema.org MedicalSpecialty (where one exists). */
const CATEGORY_SPECIALTY: Record<string, string> = {
  "general-opd": "PrimaryCare",
  skin: "Dermatology",
  dental: "Dentistry",
  eye: "Optometric",
  ent: "Otolaryngologic",
  cardiology: "Cardiovascular",
  physiotherapy: "PhysicalTherapy",
  paediatrics: "Pediatric",
  gynaecology: "Gynecologic",
  orthopaedics: "Musculoskeletal",
};


const ALL_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((d) => `https://schema.org/${d}`);

/** Street and area, then the city as the locality (what Google matches "… in Pune" against). */
function postalAddress(s: PublicEstablishment) {
  return compact({
    "@type": "PostalAddress",
    streetAddress: [s.address.line1, s.address.line2, s.address.area.name].filter(Boolean).join(", "),
    addressLocality: s.address.city.name,
    addressRegion: s.address.state,
    postalCode: s.address.pincode || undefined,
    addressCountry: "IN",
  });
}

// ---------------------------------------------------------------------------
// A doctor's page on the clinic's or hospital's website (lib/seo/pages.ts)
// ---------------------------------------------------------------------------

/** The doctor as a person who works at the site. */
function personNode(s: PublicEstablishment, { doctor: d, url }: SiteDoctorPage) {
  return compact({
    "@type": "Person",
    "@id": `${url}#person`,
    name: d.name,
    alternateName: nameVariants(d.name),
    url,
    image: d.photo?.url,
    jobTitle: d.specialty ?? d.role,
    hasCredential: d.qualifications ? { "@type": "EducationalOccupationalCredential", name: d.qualifications } : undefined,
    worksFor: { "@id": siteNodeId(s.websiteUrl) },
    sameAs: d.external && d.url ? [d.url] : [],
  });
}

/** "Dr. Neha Joshi – Dermatologist at Shree Skin Clinic, Baner, Pune", trimmed by dropping the area, then the city, then the specialty. */
export function siteDoctorTitle(s: PublicEstablishment, d: PublicSiteDoctor): string {
  const who = d.specialty ? `${d.name} – ${d.specialty}` : d.name;
  const { area, city } = s.address;
  const candidates = [`${who} at ${s.name}, ${area.name}, ${city.name}`, `${who} at ${s.name}, ${city.name}`, `${who} at ${s.name}`, `${d.name} at ${s.name}`];
  return candidates.find((t) => t.length <= NAMED_TITLE_MAX) ?? truncate(candidates.at(-1)!, NAMED_TITLE_MAX);
}

/** "Dr. Neha Joshi, MBBS, MD, Dermatologist, sees patients at Shree Skin Clinic, a skin clinic in Baner, Pune." */
export function siteDoctorIntro(s: PublicEstablishment, d: PublicSiteDoctor): string {
  const category = siteTypeName(s.kind, s.category?.name).toLowerCase().replace(/\bent\b/, "ENT");
  const article = /^[aeiou]/i.test(category) ? "an" : "a";
  const facts = [d.qualifications, d.specialty].filter(Boolean).join(", ");
  return `${d.name}${facts ? `, ${facts},` : ""} sees patients at ${s.name}, ${article} ${category} in ${s.address.area.name}, ${s.address.city.name}.`;
}

export function siteDoctorDescription(s: PublicEstablishment, d: PublicSiteDoctor): string {
  return truncate(`${siteDoctorIntro(s, d)} Clinic timings, address, phone and directions.`.replace("Clinic timings", s.kind === "hospital" ? "Hospital timings" : "Clinic timings"), DESCRIPTION_MAX);
}

export function siteDoctorJsonLd(s: PublicEstablishment, page: SiteDoctorPage) {
  const siteId = siteNodeId(s.websiteUrl);
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "ProfilePage", "@id": `${page.url}#page`, url: page.url, name: siteDoctorTitle(s, page.doctor), mainEntity: personNode(s, page), isPartOf: { "@id": `${s.websiteUrl}/#website` } },
      compact({
        "@type": s.kind === "hospital" ? "Hospital" : "MedicalClinic",
        "@id": siteId,
        name: s.name,
        url: s.websiteUrl,
        image: s.coverPhoto?.url ?? s.gallery[0]?.url ?? s.logo?.url,
        address: postalAddress(s),
        geo: s.geo ? { "@type": "GeoCoordinates", latitude: s.geo.lat, longitude: s.geo.lng } : undefined,
        telephone: s.phones[0] ? `+${s.phones[0]}` : undefined,
      }),
      breadcrumbJsonLd([
        { name: s.name, url: s.websiteUrl },
        { name: page.doctor.name, url: page.url },
      ]),
    ],
  };
}

/**
 * MedicalClinic / Hospital for the site's website (`page: "website"`, on its
 * subdomain) or its MediReach listing (`page: "listing"`, the folder URL). One
 * node, keyed on the website, so Google joins both pages; the listing adds a
 * ProfilePage and the breadcrumbs. No aggregateRating or review, ever.
 */
export function establishmentJsonLd(s: PublicEstablishment, page: "website" | "listing" = "website") {
  const onSubdomain = s.websiteUrl !== s.url;
  const pages = new Map(siteDoctorPages(s).map((p) => [p.doctor.name, p]));
  const physician = (d: PublicSiteDoctor) => {
    if (d.id && d.url) return compact({ "@type": "Physician", "@id": `${d.url}#physician`, name: d.name, alternateName: nameVariants(d.name), url: d.url });
    const own = pages.get(d.name);
    return own ? personNode(s, own) : compact({ "@type": "Physician", name: d.name, description: d.specialty, sameAs: d.external ? d.url : undefined });
  };
  const image = s.coverPhoto?.url ?? s.gallery[0]?.url ?? s.logo?.url;
  const node = compact({
    "@type": s.kind === "hospital" ? "Hospital" : "MedicalClinic",
    "@id": siteNodeId(s.websiteUrl),
    name: s.name,
    url: s.websiteUrl,
    logo: s.logo?.url,
    image,
    description: s.shortDescription,
    address: postalAddress(s),
    areaServed: areaServed([s.address]),
    geo: s.geo ? { "@type": "GeoCoordinates", latitude: s.geo.lat, longitude: s.geo.lng } : undefined,
    hasMap: s.directionsUrl,
    telephone: s.phones[0] ? `+${s.phones[0]}` : undefined,
    email: s.email,
    openingHoursSpecification: s.is24x7
      ? [{ "@type": "OpeningHoursSpecification", dayOfWeek: ALL_DAYS, opens: "00:00", closes: "23:59" }]
      : openingHoursSpecification(s.timings),
    medicalSpecialty: s.category && CATEGORY_SPECIALTY[s.category.slug] ? `https://schema.org/${CATEGORY_SPECIALTY[s.category.slug]}` : undefined,
    availableService: s.services.map((x) => compact({ "@type": "MedicalProcedure", name: x.name, description: x.description })),
    department: s.departments.map((d) => compact({ "@type": "MedicalClinic", name: `${d.name}, ${s.name}`, member: d.doctors.map(physician) })),
    member: s.doctors.map(physician),
    knowsLanguage: s.languages,
    sameAs: [...Object.values(s.links), ...(onSubdomain ? [s.url] : [])],
    identifier: s.registration?.number
      ? compact({ "@type": "PropertyValue", propertyID: s.registration.authority ?? "Registration", value: s.registration.number })
      : undefined,
  });
  const extra =
    page === "listing"
      ? [
          {
            "@type": "WebPage",
            "@id": `${s.url}#page`,
            url: s.url,
            name: establishmentListingTitle(seoInputOf(s)),
            about: { "@id": siteNodeId(s.websiteUrl) },
            isPartOf: { "@id": `${SITE_URL}/#website` },
          },
          breadcrumbJsonLd(establishmentBreadcrumbs(s)),
        ]
      : onSubdomain
        ? // The site's own website: Google shows its name (not "MediReach") above the result.
          [{ "@type": "WebSite", "@id": `${s.websiteUrl}/#website`, url: `${s.websiteUrl}/`, name: s.name, about: { "@id": siteNodeId(s.websiteUrl) } }]
        : [breadcrumbJsonLd(establishmentBreadcrumbs(s))];
  return { "@context": "https://schema.org", "@graph": [node, ...extra] };
}
