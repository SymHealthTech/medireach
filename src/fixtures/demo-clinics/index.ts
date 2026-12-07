import type { InquiryRow } from "@/components/account/InquiryList";
import { DEFAULT_BANNED_PHRASES } from "@/config/banned-phrases";
import { PUNE_AREAS, SEED_CLINIC_CATEGORIES, SEED_TEMPLATE_SLOTS } from "@/data/masters";
import { SLOT_KEYS } from "@/lib/constants";
import { ALL_DAYS, emptyEstablishmentForm, type EstablishmentForm } from "@/lib/establishments/form";
import type { EstablishmentEditorOptions } from "@/lib/establishments/options";
import { mapEmbedUrl } from "@/lib/maps";
import { absUrl, subdomainUrl } from "@/lib/site";
import { slugify } from "@/lib/slug";
import { SITE_DESIGNS } from "@/templates/site-designs";
import type { PublicEstablishment } from "@/templates/types";
import { SANJEEVANI_CLINIC } from "./sanjeevani-clinic";
import { SWASTHYA_CLINIC } from "./swasthya-clinic";
import { GOYAL_CLINIC } from "./goyal-clinic";
import { TVACHA_CLINIC } from "./tvacha-clinic";
import { AABHA_CLINIC } from "./aabha-clinic";
import { KANTI_CLINIC } from "./kanti-clinic";
import { MUSKAAN_DENTAL } from "./muskaan-dental";
import { HASYA_DENTAL } from "./hasya-dental";
import { KHUSHI_DENTAL } from "./khushi-dental";
import { AMRUT_HOMOEOPATHY } from "./amrut-homoeopathy";
import { SAUMYA_HOMOEOPATHY } from "./saumya-homoeopathy";
import { PRAKRUTI_HOMOEOPATHY } from "./prakruti-homoeopathy";
import { DHANVANTARI_AYURVEDA } from "./dhanvantari-ayurveda";
import { OJAS_AYURVEDA } from "./ojas-ayurveda";
import { NILA_AYURVEDA } from "./nila-ayurveda";
import { JEEVANDEEP_HOSPITAL } from "./jeevandeep-hospital";
import { VATSALYA_HOSPITAL } from "./vatsalya-hospital";
import { ASHWATH_HOSPITAL } from "./ashwath-hospital";
import type { DemoClinic } from "./types";

export type { DemoClinic } from "./types";

/**
 * FICTIONAL demo clinics, one per clinic design (CLINIC_DESIGNS[].sample).
 * Shown at /sample/clinic/{key} with no database, with a demo login
 * (/sample/clinic/{key}/login) and dashboard (/sample/clinic/{key}/admin).
 * To add one: copy sanjeevani-clinic.ts, change every detail, put photos
 * and a CREDITS.md in demo-photos/{key}/ and run `npm run demo:photos -- {key}`
 * (uploads them to Cloudinary; see lib/demo-photos.ts), list it here, and reserve its subdomain in
 * config/reserved.ts (RESERVED_SUBDOMAINS + SAMPLE_SUBDOMAINS as "clinic/{key}").
 */
export const DEMO_CLINICS: readonly DemoClinic[] = [SWASTHYA_CLINIC, SANJEEVANI_CLINIC, GOYAL_CLINIC, TVACHA_CLINIC, AABHA_CLINIC, KANTI_CLINIC, MUSKAAN_DENTAL, HASYA_DENTAL, KHUSHI_DENTAL, AMRUT_HOMOEOPATHY, SAUMYA_HOMOEOPATHY, PRAKRUTI_HOMOEOPATHY, DHANVANTARI_AYURVEDA, OJAS_AYURVEDA, NILA_AYURVEDA, JEEVANDEEP_HOSPITAL, VATSALYA_HOSPITAL, ASHWATH_HOSPITAL];

/** "clinic" or "hospital". */
export const demoKind = (c: DemoClinic): "clinic" | "hospital" => c.kind ?? "clinic";

/** Where a demo site lives: /sample/clinic/{key} or /sample/hospital/{key}. */
export const demoBase = (c: DemoClinic) => `/sample/${demoKind(c)}/${c.key}`;

/** "Clinic" / "Hospital", for labels. */
export const demoNoun = (c: DemoClinic) => (demoKind(c) === "hospital" ? "Hospital" : "Clinic");

/** The demo clinic's website UID (shown in its demo dashboard). */
export const demoClinicUid = (c: DemoClinic) => `${demoKind(c) === "hospital" ? "MRH" : "MRC"}-${String(100001 + DEMO_CLINICS.filter((x) => demoKind(x) === demoKind(c)).indexOf(c)).padStart(6, "0")}`;

/** Dummy login shown on the demo login page. */
export const DEMO_CLINIC_LOGIN = { email: "clinic@demo.medireach.co.in", password: "Demo@1234" } as const;
export const DEMO_HOSPITAL_LOGIN = { email: "hospital@demo.medireach.co.in", password: "Demo@1234" } as const;

/** The demo login shown on a demo site's login page. */
export const demoLogin = (c: DemoClinic) => (demoKind(c) === "hospital" ? DEMO_HOSPITAL_LOGIN : DEMO_CLINIC_LOGIN);

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const digits = (p: string) => `91${p}`;

function toPublic(c: DemoClinic): PublicEstablishment {
  const a = c.address;
  const fullAddress = [a.line1, a.line2, a.area.name, `${a.city.name} ${a.pincode}`, a.city.state].filter(Boolean).join(", ");
  const site = subdomainUrl(c.subdomain);
  const base = demoBase(c);
  const doctors = c.doctors.map((d) => ({ ...d }));
  return {
    id: `demo-site-${c.key}`,
    kind: demoKind(c),
    citySlug: a.city.slug,
    slug: c.key,
    url: absUrl(base),
    websiteUrl: site,
    shareUrl: site,
    cardUrl: `${base}/card`,
    loginUrl: `${base}/login`,
    name: c.name,
    category: c.category,
    themeKey: c.themeKey,
    logo: c.logo,
    coverPhoto: c.cover,
    tagline: c.tagline,
    shortDescription: c.shortDescription,
    aboutHtml: c.about.map((p) => `<p>${esc(p)}</p>`).join(""),
    yearStarted: c.yearStarted,
    awards: c.awards,
    registration: c.registration,
    address: {
      line1: a.line1,
      ...(a.line2 ? { line2: a.line2 } : {}),
      area: a.area,
      city: { slug: a.city.slug, name: a.city.name },
      state: a.city.state,
      pincode: a.pincode,
      ...(a.landmark ? { landmark: a.landmark } : {}),
      ...(a.parkingNote ? { parkingNote: a.parkingNote } : {}),
      fullAddress,
    },
    directionsUrl: `https://www.google.com/maps/search/?api=1&query=${c.geo.lat},${c.geo.lng}`,
    mapEmbedUrl: mapEmbedUrl(c.geo, `${c.name}, ${fullAddress}`),
    geo: c.geo,
    phones: c.phones.map(digits),
    whatsapp: digits(c.whatsapp),
    email: c.email,
    ...(c.emergencyPhone ? { emergencyPhone: digits(c.emergencyPhone) } : {}),
    is24x7: c.is24x7,
    timings: c.timings,
    appointmentNote: c.appointmentNote,
    ...(c.visitingHours ? { visitingHours: c.visitingHours } : {}),
    services: c.services,
    facilities: c.facilities,
    equipment: c.equipment,
    doctors,
    departments: (c.departments ?? []).map((dep) => ({
      name: dep.name,
      ...(dep.description ? { description: dep.description } : {}),
      doctors: doctors.filter((d) => dep.doctors.includes(d.name)),
    })),
    ...(c.beds ? { beds: c.beds } : {}),
    insurance: c.insurance,
    languages: c.languages,
    gallery: c.gallery,
    procedures: (c.procedures ?? []).map((p) => ({ name: p.name, description: p.description, photo: { ...p.photo, caption: p.name } })),
    links: c.links,
    siteTemplateId: c.siteTemplateId,
    seo: { noindex: true },
    updatedAt: "2026-11-30T00:00:00.000Z",
  };
}

/** Demo clinics as ready-to-render sites, by key. */
export const DEMO_PUBLIC_CLINICS: Record<string, PublicEstablishment> = Object.fromEntries(DEMO_CLINICS.map((c) => [c.key, toPublic(c)]));

/** The demo clinic's appointment requests, dated relative to `now`. */
export function demoClinicInquiries(c: DemoClinic, now = Date.now()): InquiryRow[] {
  const day = 86_400_000;
  return c.inquiries.map((q, i) => ({
    id: `demo-${i}`,
    name: q.name,
    phone: q.phone,
    ...(q.email ? { email: q.email } : {}),
    ...(q.doctor ? { doctorName: q.doctor } : {}),
    ...(q.preferredInDays !== undefined ? { preferredDate: new Date(now + q.preferredInDays * day).toISOString() } : {}),
    ...(q.preferredTime ? { preferredTime: q.preferredTime } : {}),
    message: q.message,
    status: q.status,
    createdAt: new Date(now - q.daysAgo * day - (i + 1) * 53 * 60_000).toISOString(),
  }));
}

/** The demo clinic as the owner's editor sees it (slugs stand in for database ids; nothing is saved). */
export function demoClinicForm(c: DemoClinic): EstablishmentForm {
  const base = emptyEstablishmentForm(demoKind(c));
  return {
    ...base,
    id: `demo-site-${c.key}`,
    uid: demoClinicUid(c),
    status: "published",
    name: c.name,
    categoryId: c.category.slug,
    themeKey: c.themeKey,
    siteTemplateId: c.siteTemplateId,
    logo: { publicId: `demo/${c.key}/logo`, url: c.logo.url, alt: c.logo.alt },
    coverPhoto: { publicId: `demo/${c.key}/cover`, url: c.cover.url, alt: c.cover.alt },
    tagline: c.tagline,
    shortDescription: c.shortDescription,
    about: c.about.map((p) => `<p>${esc(p)}</p>`).join(""),
    yearStarted: c.yearStarted,
    address: {
      line1: c.address.line1,
      line2: c.address.line2 ?? "",
      cityId: c.address.city.slug,
      areaId: c.address.area.slug,
      state: c.address.city.state,
      pincode: c.address.pincode,
      landmark: c.address.landmark ?? "",
      parkingNote: c.address.parkingNote ?? "",
    },
    lat: String(c.geo.lat),
    lng: String(c.geo.lng),
    phones: [...c.phones],
    whatsapp: c.whatsapp,
    email: c.email,
    languages: [...c.languages],
    links: { googleBusiness: "", practo: "", instagram: "", facebook: "", youtube: "", website: "", ...c.links },
    is24x7: c.is24x7,
    timings: ALL_DAYS.map((day) => ({ day, slots: c.timings.find((t) => t.day === day)?.slots ?? [] })),
    appointmentNote: c.appointmentNote,
    services: c.services.map((s) => ({ name: s.name, description: s.description ?? "", group: s.group ?? "" })),
    facilities: c.facilities.map((s) => ({ name: s.name, description: s.description ?? "" })),
    equipment: c.equipment.map((s) => ({ name: s.name, description: s.description ?? "" })),
    doctors: c.doctors.map((d, i) => ({
      key: `d${i + 1}`,
      doctorProfileId: "",
      name: d.name,
      qualifications: d.qualifications,
      specialty: d.specialty,
      role: d.role ?? "",
      ...(d.photo ? { photo: { publicId: `demo/${c.key}/doctor-${i + 1}`, url: d.photo.url, alt: d.photo.alt } } : {}),
      profileUrl: "",
    })),
    registration: { ...c.registration },
    awards: c.awards.map((a) => ({ title: a.title, awardingBody: a.awardingBody ?? "", year: a.year })),
    insurance: { cashless: c.insurance.cashless, providers: [...c.insurance.providers] },
    gallery: [
      ...(c.procedures ?? []).map((p, i) => ({ publicId: `demo/${c.key}/procedure-${i + 1}`, url: p.photo.url, alt: p.photo.alt, caption: p.name, description: p.description })),
      ...c.gallery.map((g, i) => ({ publicId: `demo/${c.key}/gallery-${i + 1}`, url: g.url, alt: g.alt, caption: g.caption ?? "" })),
    ],
    emergencyPhone: c.emergencyPhone ?? "",
    visitingHours: c.visitingHours ?? "",
    beds: c.beds ? { total: c.beds.total, types: c.beds.types.map((b) => ({ type: b.type, count: b.count })) } : base.beds,
    departments: (c.departments ?? []).map((dep, i) => ({
      key: `dep${i + 1}`,
      name: dep.name,
      description: dep.description ?? "",
      doctorIds: c.doctors.flatMap((d, j) => (dep.doctors.includes(d.name) ? [`d${j + 1}`] : [])),
    })),
    citySlug: c.address.city.slug,
    slug: c.key,
    subdomain: c.subdomain,
  };
}

/** Editor lists for the demo dashboard, from the seed master lists (slugs as ids). */
export function demoSiteEditorOptions(): EstablishmentEditorOptions {
  return {
    cities: [{ id: "pune", name: "Pune", slug: "pune", state: "Maharashtra" }],
    areas: PUNE_AREAS.map((name) => ({ id: slugify(name), name, slug: slugify(name), cityId: "pune" })),
    categories: SEED_CLINIC_CATEGORIES.map((c) => ({ id: c.slug, name: c.name, slug: c.slug, kind: c.kind, defaultThemeKey: c.defaultThemeKey })),
    doctors: [],
    templates: (["clinic", "hospital"] as const).flatMap((type) =>
      SLOT_KEYS[type].map((key, i) => ({
        type,
        key,
        name: SEED_TEMPLATE_SLOTS[type][i]!,
        status: key === "classic" || SITE_DESIGNS[type].some((d) => d.key === key && d.ready) ? "ready" : "coming_soon",
      })),
    ),
    prices: { doctorAddon: 0, renewalClinic: 0, renewalHospital: 0, foundingRenewal: 0, foundingRenewalHospital: 0, clinicSetup: 0, hospitalSetup: 0 },
    gstIncluded: true,
    team: [],
    bannedPhrases: [...DEFAULT_BANNED_PHRASES],
  };
}
