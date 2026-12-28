import "server-only";
import { unstable_cache } from "next/cache";
import type { Types } from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { Area } from "@/models/Area";
import { City } from "@/models/City";
import { Council } from "@/models/Council";
import { Degree } from "@/models/Degree";
import { DoctorProfile, type DoctorProfileDoc } from "@/models/DoctorProfile";
import { Specialty } from "@/models/Specialty";
import { Establishment } from "@/models/Establishment";
import { absUrl, liveDomain, paths, websiteUrl, type SiteRoute } from "@/lib/site";
import { mapEmbedUrl } from "@/lib/maps";
import { storyBlocks, storyTitle } from "@/lib/story";
import { pickHealthTips, withTipPhotos } from "@/lib/health-tips";
import { TIPS_DESIGN, designPhotoMap } from "@/templates/design-photos";
import { hiddenFor } from "@/templates/design-sections";
import { sanitizeBioHtml } from "@/lib/sanitize";
import { packedCache } from "@/lib/public/packed-cache";
import { CACHE_TAGS, cityDoctorsTag, doctorTag } from "@/lib/public/tags";
import { wwwPartner } from "@/lib/domains/shared";
import type { DoctorCardData, PublicClinic, PublicDoctor, PublicNamed } from "@/templates/types";

/**
 * Read-only data access for public pages. Every query is wrapped in
 * `unstable_cache` with tags, so publishing / editing a doctor (or a master
 * list) calls `revalidateTag` and the static pages rebuild on next request.
 * Only `status: "published"` doctors are ever returned.
 */

const DAY = 24 * 60 * 60;
/**
 * Lifetime of data that only changes through an admin or owner edit (which
 * clears its tag at once). Kept long on purpose: a page is re-rendered when
 * the shortest lifetime among its data runs out, and at thousands of sites
 * every needless re-render is CPU.
 */
export const WEEK = 7 * DAY;

/**
 * How many sites each page route pre-renders at build. Build time is free
 * (not Fluid CPU), so small sites get every page ready at deploy; but a build
 * may run 45 minutes at most, so at thousands of sites only the most recently
 * updated are built and the rest render on their first visit.
 */
export const PRERENDER_LIMIT = 500;

/** The newest `PRERENDER_LIMIT` routes, for generateStaticParams. */
export function prerenderRoutes<T extends { updatedAt: string }>(routes: T[]): T[] {
  return [...routes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, PRERENDER_LIMIT);
}

// ---------------------------------------------------------------------------
// Master lists
// ---------------------------------------------------------------------------

export interface CityMaster extends PublicNamed { id: string; state: string }
export interface AreaMaster extends PublicNamed { id: string; cityId: string }
export interface SpecialtyMaster extends PublicNamed { id: string; plural: string; description?: string }

export interface Masters {
  cities: CityMaster[];
  areas: AreaMaster[];
  specialties: SpecialtyMaster[];
  degrees: { id: string; name: string }[];
  councils: { id: string; name: string }[];
}

/** Master lists straight from the database (dashboard previews; the public site uses the cached `getMasters`). */
export async function loadMasters(): Promise<Masters> {
  await connectToDatabase();
  const [cities, areas, specialties, degrees, councils] = await Promise.all([
    City.find().lean(),
    Area.find().lean(),
    Specialty.find().lean(),
    Degree.find().lean(),
    Council.find().lean(),
  ]);
  return {
    cities: cities.map((c) => ({ id: String(c._id), name: c.name, slug: c.slug, state: c.state })),
    areas: areas.map((a) => ({ id: String(a._id), name: a.name, slug: a.slug, cityId: String(a.cityId) })),
    specialties: specialties.map((s) => ({
      id: String(s._id),
      name: s.name,
      slug: s.slug,
      plural: s.plural,
      ...(s.description ? { description: s.description } : {}),
    })),
    degrees: degrees.map((d) => ({ id: String(d._id), name: d.name })),
    councils: councils.map((c) => ({ id: String(c._id), name: c.name })),
  };
}

export const getMasters = unstable_cache(
  loadMasters,
  ["public-masters"],
  { tags: [CACHE_TAGS.masters], revalidate: WEEK },
);

function indexById<T extends { id: string }>(rows: T[]): Map<string, T> {
  return new Map(rows.map((r) => [r.id, r]));
}

export interface MasterIndex {
  cities: Map<string, CityMaster>;
  areas: Map<string, AreaMaster>;
  specialties: Map<string, SpecialtyMaster>;
  degrees: Map<string, { id: string; name: string }>;
  councils: Map<string, { id: string; name: string }>;
}

export function indexMasters(m: Masters): MasterIndex {
  return {
    cities: indexById(m.cities),
    areas: indexById(m.areas),
    specialties: indexById(m.specialties),
    degrees: indexById(m.degrees),
    councils: indexById(m.councils),
  };
}

// ---------------------------------------------------------------------------
// Mapping DoctorProfile → public shapes
// ---------------------------------------------------------------------------

type LeanDoctor = DoctorProfileDoc;

const idStr = (id: Types.ObjectId | string | undefined | null) => (id ? String(id) : "");

/** Digits with country code: "98220 12345" → "919822012345". */
export function normalizeIndianPhone(raw?: string): string | undefined {
  if (!raw) return undefined;
  const digits = raw.replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  return digits.length >= 8 ? digits : undefined;
}

const SYSTEM_LABEL: Record<string, string> = { ayurveda: "Ayurveda", homeopathy: "Homeopathy", unani: "Unani", siddha: "Siddha", dental: "Dentistry" };

/** "Ayurveda", their own words for Other, nothing for allopathy (the usual case). */
export function systemLabelOf(system: string | undefined, other?: string): string | undefined {
  if (!system || system === "allopathy") return undefined;
  if (system === "other") return other?.trim() || undefined;
  return SYSTEM_LABEL[system] ?? system[0]!.toUpperCase() + system.slice(1);
}

/** "Dr. Asha R Kulkarni": the display name if set, else title, first, middle and last name. */
function fullNameOf(d: Pick<LeanDoctor, "title" | "firstName" | "middleName" | "lastName" | "displayName">): string {
  if (d.displayName) return d.displayName;
  return [d.title || "Dr.", d.firstName, d.middleName, d.lastName].filter(Boolean).join(" ");
}

function degreesLineOf(d: LeanDoctor, mi: MasterIndex): string {
  return d.qualifications
    .map((q) => {
      const name = mi.degrees.get(idStr(q.degreeId))?.name;
      if (!name) return null;
      // "MD (Medicine)" — but avoid "MD (Ayurveda) (Ayurveda)".
      return q.specialization && !name.includes("(") ? `${name} (${q.specialization})` : name;
    })
    .filter((x): x is string => Boolean(x))
    .join(", ");
}

function specialtyOf(id: Types.ObjectId | undefined, mi: MasterIndex) {
  const s = mi.specialties.get(idStr(id));
  return s ? { name: s.name, slug: s.slug, plural: s.plural } : undefined;
}

function directionsUrl(c: { mapsUrl?: string; geo?: { lat: number; lng: number } }, address: string): string {
  if (c.mapsUrl) return c.mapsUrl;
  const query = c.geo ? `${c.geo.lat},${c.geo.lng}` : address;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** Published clinic/hospital sites by id, for "Practises at" links on doctor pages. */
export type SiteLinks = Map<string, { name: string; url: string }>;

function clinicsOf(d: LeanDoctor, mi: MasterIndex, sites?: SiteLinks): PublicClinic[] {
  return d.clinics.flatMap((c) => {
    const area = mi.areas.get(idStr(c.areaId));
    const city = mi.cities.get(idStr(c.cityId));
    if (!area || !city) return [];
    const fullAddress = [c.addressLine1, c.addressLine2, area.name, `${city.name} ${c.pincode}`, c.state]
      .filter(Boolean)
      .join(", ");
    const clinic: PublicClinic = {
      id: idStr(c._id),
      name: c.name,
      type: c.type,
      addressLine1: c.addressLine1,
      ...(c.addressLine2 ? { addressLine2: c.addressLine2 } : {}),
      area: { name: area.name, slug: area.slug },
      city: { name: city.name, slug: city.slug },
      state: c.state,
      pincode: c.pincode,
      fullAddress,
      directionsUrl: directionsUrl(c, fullAddress),
      mapEmbedUrl: mapEmbedUrl(c.geo && typeof c.geo.lat === "number" ? c.geo : undefined, `${c.name}, ${fullAddress}`),
      ...(c.geo && typeof c.geo.lat === "number" ? { geo: { lat: c.geo.lat, lng: c.geo.lng } } : {}),
      ...(c.phone ? { phone: normalizeIndianPhone(c.phone) ?? c.phone } : {}),
      timings: c.timings.map((t) => ({ day: t.day, slots: t.slots.map((s) => ({ open: s.open, close: s.close })) })),
      ...(c.appointmentNote ? { appointmentNote: c.appointmentNote } : {}),
      ...(c.showFee && typeof c.fee === "number" ? { fee: c.fee } : {}),
      // Its MediReach site when linked, else its own website (both shown as "{name} website").
      ...(c.establishmentId && sites?.get(idStr(c.establishmentId)) ? { site: sites.get(idStr(c.establishmentId))! } : c.website ? { site: { name: c.name, url: c.website } } : {}),
    };
    return [clinic];
  });
}

export function toPublicDoctor(d: LeanDoctor, masters: Masters, sites?: SiteLinks): PublicDoctor {
  const mi = indexMasters(masters);
  const fullName = fullNameOf(d);
  const citySlug = d.citySlug!;
  const slug = d.slug!;
  const url = absUrl(paths.doctor(citySlug, slug));
  const primarySpecialty = specialtyOf(d.primarySpecialtyId, mi);
  const clinics = clinicsOf(d, mi, sites);
  const primaryClinic = clinics[0];

  const photoAlt = [
    fullName,
    primarySpecialty && primaryClinic
      ? `${primarySpecialty.name} in ${primaryClinic.area.name}, ${primaryClinic.city.name}`
      : primarySpecialty?.name,
  ]
    .filter(Boolean)
    .join(", ");

  const gallery = d.gallery.map((g) => ({ url: g.url, alt: g.alt || `${fullName} – ${g.caption}`, caption: g.caption }));

  const links = Object.fromEntries(
    Object.entries(d.links ?? {}).filter(([, v]) => typeof v === "string" && v.length > 0),
  ) as PublicDoctor["links"];

  const fullBioHtml = sanitizeBioHtml(d.fullBio);
  // The website address: own domain when live, else the subdomain.
  const domain = liveDomain(d.ownDomain);
  const site = d.subdomain || domain ? websiteUrl({ kind: "doctor", citySlug, slug, subdomain: d.subdomain, ownDomain: d.ownDomain }) : undefined;

  return {
    id: idStr(d._id),
    citySlug,
    slug,
    ...(d.shortSlug ? { shortSlug: d.shortSlug } : {}),
    ...(d.subdomain ? { subdomain: d.subdomain } : {}),
    ...(domain ? { domain } : {}),
    url,
    websiteUrl: site ?? url,
    shareUrl: site ?? (d.shortSlug ? absUrl(paths.short(d.shortSlug)) : url),
    cardUrl: `${site ?? url}/card`,
    vcfUrl: absUrl(paths.doctorVcf(citySlug, slug)),

    title: d.title || "Dr.",
    firstName: d.firstName,
    lastName: d.lastName,
    fullName,
    ...(d.photo ? { photo: { url: d.photo.url, alt: d.photo.alt || photoAlt } } : {}),
    languages: d.languages,
    ...(d.practiceSinceYear ? { practiceSinceYear: d.practiceSinceYear } : {}),

    systemOfMedicine: d.systemOfMedicine,
    ...(systemLabelOf(d.systemOfMedicine, d.systemOther) ? { systemLabel: systemLabelOf(d.systemOfMedicine, d.systemOther) } : {}),
    registration: {
      ...(d.registration?.councilId ? { council: mi.councils.get(idStr(d.registration.councilId))?.name } : {}),
      ...(d.registration?.number ? { number: d.registration.number } : {}),
      ...(d.registration?.year ? { year: d.registration.year } : {}),
      ...(d.registration?.nmrId ? { nmrId: d.registration.nmrId } : {}),
    },
    qualifications: d.qualifications.flatMap((q) => {
      const degree = mi.degrees.get(idStr(q.degreeId))?.name;
      return degree
        ? [{ degree, ...(q.specialization ? { specialization: q.specialization } : {}), institute: q.institute, ...(q.year ? { year: q.year } : {}) }]
        : [];
    }),
    degreesLine: degreesLineOf(d, mi),

    practitionerType: d.practitionerType,
    ...(primarySpecialty ? { primarySpecialty } : {}),
    secondarySpecialties: d.secondarySpecialtyIds
      .map((id) => specialtyOf(id, mi))
      .filter((s): s is NonNullable<typeof s> => Boolean(s)),
    services: d.services.map((s) => ({ name: s.name, ...(s.description ? { description: s.description } : {}) })),
    conditionsTreated: d.conditionsTreated,

    clinics,

    ...(normalizeIndianPhone(d.mobile) ? { phone: normalizeIndianPhone(d.mobile) } : {}),
    ...(normalizeIndianPhone(d.whatsapp ?? d.mobile) ? { whatsapp: normalizeIndianPhone(d.whatsapp ?? d.mobile) } : {}),
    ...(d.email ? { email: d.email } : {}),
    links,

    ...(d.shortBio ? { shortBio: d.shortBio } : {}),
    ...(fullBioHtml ? { fullBioHtml } : {}),

    awards: d.awards.map((a) => ({
      title: a.title,
      awardingBody: a.awardingBody,
      year: a.year,
      ...(a.photo
        ? { photo: { url: a.photo.url, alt: a.photo.alt || `${fullName} – ${a.title}, ${a.awardingBody} ${a.year}`, caption: `${a.title}, ${a.awardingBody} (${a.year})` } }
        : {}),
    })),
    memberships: d.memberships.map((m) => ({ name: m.name, ...(m.since ? { since: m.since } : {}) })),
    publications: d.publications.map((p) => ({
      title: p.title,
      ...(p.journal ? { journal: p.journal } : {}),
      ...(p.year ? { year: p.year } : {}),
      ...(p.url ? { url: p.url } : {}),
    })),
    interests: d.interests,
    ...(d.interestsPhoto
      ? {
          interestsPhoto: {
            url: d.interestsPhoto.url,
            alt: d.interestsPhoto.alt || `${fullName} – ${d.interestsPhoto.caption || "beyond medicine"}`,
            ...(d.interestsPhoto.caption ? { caption: d.interestsPhoto.caption } : {}),
          },
        }
      : {}),
    ...(d.interestsStory?.title
      ? { interestsStory: { title: storyTitle(d.interestsStory.title), blocks: storyBlocks(d.interestsStory.body, d.interestsStory.title) } }
      : {}),
    gallery,
    ...(d.showHealthTips !== false
      ? {
          healthTips: withTipPhotos(
            pickHealthTips(
              idStr(d._id),
              [primarySpecialty?.slug, ...d.secondarySpecialtyIds.map((id) => specialtyOf(id, mi)?.slug)].filter((x): x is string => Boolean(x)),
              d.healthTipSlugs ?? [],
            ),
            designPhotoMap(d.designPhotos, TIPS_DESIGN),
          ),
        }
      : {}),

    portfolioTemplateId: d.portfolioTemplateId,
    ...(Object.keys(designPhotoMap(d.designPhotos, d.portfolioTemplateId)).length ? { designPhotos: designPhotoMap(d.designPhotos, d.portfolioTemplateId) } : {}),
    ...(hiddenFor(d.hiddenSections, d.portfolioTemplateId).length ? { hiddenSections: hiddenFor(d.hiddenSections, d.portfolioTemplateId) } : {}),
    seo: {
      ...(d.seo?.titleOverride ? { titleOverride: d.seo.titleOverride } : {}),
      ...(d.seo?.descriptionOverride ? { descriptionOverride: d.seo.descriptionOverride } : {}),
      noindex: Boolean(d.seo?.noindex),
    },
    ...(d.renewalStatus === "lapsed" ? { lapsed: true } : {}),

    updatedAt: new Date(d.updatedAt).toISOString(),
    ...(d.publishedAt ? { publishedAt: new Date(d.publishedAt).toISOString() } : {}),
  };
}

export function toCard(d: LeanDoctor, mi: MasterIndex): DoctorCardData {
  const primarySpecialty = specialtyOf(d.primarySpecialtyId, mi);
  const firstClinic = d.clinics[0];
  const area = firstClinic ? mi.areas.get(idStr(firstClinic.areaId)) : undefined;
  const fullName = fullNameOf(d);
  return {
    id: idStr(d._id),
    url: absUrl(paths.doctor(d.citySlug!, d.slug!)),
    websiteUrl: websiteUrl({ kind: "doctor", citySlug: d.citySlug!, slug: d.slug!, subdomain: d.subdomain, ownDomain: d.ownDomain }),
    fullName,
    sortName: `${d.firstName} ${d.lastName}`.toLowerCase(),
    ...(d.photo ? { photo: { url: d.photo.url, alt: d.photo.alt || fullName } } : {}),
    degreesLine: degreesLineOf(d, mi),
    ...(primarySpecialty ? { primarySpecialty } : {}),
    specialtySlugs: [d.primarySpecialtyId, ...d.secondarySpecialtyIds]
      .map((id) => mi.specialties.get(idStr(id))?.slug)
      .filter((s): s is string => Boolean(s)),
    areaSlugs: [...new Set(d.clinics.map((c) => mi.areas.get(idStr(c.areaId))?.slug).filter((s): s is string => Boolean(s)))],
    ...(area ? { area: { name: area.name, slug: area.slug } } : {}),
    ...(firstClinic ? { clinicName: firstClinic.name } : {}),
    updatedAt: new Date(d.updatedAt).toISOString(),
  };
}

/** Published with an address. A lapsed site still matches (its page shows the "temporarily unavailable" notice). */
export const PUBLISHED_ROUTABLE = {
  status: "published",
  slug: { $type: "string" },
  citySlug: { $type: "string" },
} as const;

/** Published and not lapsed: everything that lists or links to sites (hubs, sitemaps, cross-links, cards). */
export const PUBLISHED_LIVE = { ...PUBLISHED_ROUTABLE, renewalStatus: { $ne: "lapsed" } } as const;

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

async function loadPublishedDoctor(citySlug: string, slug: string): Promise<PublicDoctor | null> {
  await connectToDatabase();
  const [doc, masters] = await Promise.all([
    DoctorProfile.findOne({ ...PUBLISHED_ROUTABLE, citySlug, slug }).lean<LeanDoctor>(),
    getMasters(),
  ]);
  if (!doc) return null;
  return toPublicDoctor(doc, masters, await siteLinksFor(doc.clinics.map((c) => c.establishmentId)));
}

/**
 * One published doctor, tagged with that doctor only (`doctorTag`): editing
 * another doctor never touches this cache, so the doctor's pages stay cached
 * however many sites there are. The clinic links inside come from linked
 * sites; revalidateEstablishmentPages clears the doctors a site lists.
 */
export function getPublishedDoctor(citySlug: string, slug: string): Promise<PublicDoctor | null> {
  // v3: carries `websiteUrl`, `cardUrl`; clinic links go to their websites. v4: story `blocks`, award photos. v5: per-doctor tag.
  return unstable_cache(() => loadPublishedDoctor(citySlug, slug), ["public-doctor-v5", citySlug, slug], {
    tags: [doctorTag(citySlug, slug), CACHE_TAGS.masters],
    revalidate: WEEK,
  })();
}

/** The doctor's page, or null if it's not published or lapsed (cards, contact file, preview image). */
export async function getLiveDoctor(citySlug: string, slug: string): Promise<PublicDoctor | null> {
  const d = await getPublishedDoctor(citySlug, slug);
  return d && !d.lapsed ? d : null;
}

/** Published clinic/hospital sites among these ids (unpublished or lapsed ones get no link). */
export async function siteLinksFor(ids: (Types.ObjectId | string | undefined | null)[]): Promise<SiteLinks> {
  const wanted = [...new Set(ids.map(idStr).filter(Boolean))];
  if (!wanted.length) return new Map();
  const sites = await Establishment.find({ _id: { $in: wanted }, ...PUBLISHED_LIVE }).select({ kind: 1, name: 1, citySlug: 1, slug: 1, subdomain: 1, ownDomain: 1 }).lean();
  // The clinic/hospital's own website (its own domain or subdomain).
  return new Map(sites.map((e) => [String(e._id), { name: e.name, url: websiteUrl({ kind: e.kind, citySlug: e.citySlug!, slug: e.slug!, subdomain: e.subdomain, ownDomain: e.ownDomain }) }]));
}

/** The fields toCard reads (a test compares it with the full profile). */
export const CARD_FIELDS = {
  title: 1, firstName: 1, middleName: 1, lastName: 1, displayName: 1, photo: 1, qualifications: 1, primarySpecialtyId: 1, secondarySpecialtyIds: 1,
  "clinics.name": 1, "clinics.areaId": 1, citySlug: 1, slug: 1, subdomain: 1, ownDomain: 1, updatedAt: 1,
} as const;

/** All published doctors in a city as cards, in neutral alphabetical order. */
export const getCityDoctorCards = packedCache(
  async (citySlug: string): Promise<DoctorCardData[]> => {
    await connectToDatabase();
    const [docs, masters] = await Promise.all([
      // Only what toCard shows: whole profiles are far bigger, and a city may have thousands.
      DoctorProfile.find({ ...PUBLISHED_LIVE, citySlug }).select(CARD_FIELDS).lean<LeanDoctor[]>(),
      getMasters(),
    ]);
    const mi = indexMasters(masters);
    return docs.map((d) => toCard(d, mi)).sort((a, b) => a.sortName.localeCompare(b.sortName, "en"));
  },
  "public-city-doctors-v3",
  { tags: (citySlug) => [cityDoctorsTag(citySlug), CACHE_TAGS.masters], revalidate: DAY },
);

export interface DoctorRoute {
  citySlug: string;
  slug: string;
}

/**
 * Subdomain → published site. Doctors and clinics/hospitals share one
 * subdomain namespace (enforced on save by lib/url-keys.ts).
 */
export const getRouteBySubdomain = unstable_cache(
  async (subdomain: string): Promise<(SiteRoute & { domain?: string }) | null> => {
    await connectToDatabase();
    const d = await DoctorProfile.findOne({ ...PUBLISHED_ROUTABLE, subdomain })
      .select({ citySlug: 1, slug: 1, ownDomain: 1 })
      .lean<Pick<LeanDoctor, "citySlug" | "slug" | "ownDomain">>();
    // `domain`: the site's own domain is live, so the subdomain redirects there.
    const withDomain = (od: LeanDoctor["ownDomain"]) => (liveDomain(od) ? { domain: liveDomain(od) } : {});
    if (d) return { kind: "doctor", citySlug: d.citySlug!, slug: d.slug!, ...withDomain(d.ownDomain) };
    const e = await Establishment.findOne({ ...PUBLISHED_ROUTABLE, subdomain }).select({ kind: 1, citySlug: 1, slug: 1, ownDomain: 1 }).lean();
    return e ? { kind: e.kind, citySlug: e.citySlug!, slug: e.slug!, ...withDomain(e.ownDomain) } : null;
  },
  // v3: carries `domain` when the site's own domain is live.
  ["public-route-subdomain-v3"],
  { tags: [CACHE_TAGS.doctors, CACHE_TAGS.establishments], revalidate: DAY },
);

/** What an own domain (drshah.in, or its www/bare twin) serves. */
export interface DomainRoute extends SiteRoute {
  /** The domain as saved: visitors on the twin are redirected to it. */
  domain: string;
  subdomain?: string;
  /** The add-on expired: the domain redirects to the site's subdomain website. */
  expired: boolean;
  /** Active and connected: this domain is the website address (canonical, sitemap). */
  live: boolean;
  /** Where an expired domain sends visitors. */
  fallbackUrl: string;
}

/**
 * Own domain → published site. A requested domain already serves the site
 * (that is how the connection check sees it work); it only becomes the
 * website address once it is active and connected (`liveDomain`).
 */
export const getRouteByDomain = unstable_cache(
  async (host: string): Promise<DomainRoute | null> => {
    await connectToDatabase();
    const names = [host, ...(host.startsWith("www.") ? [host.slice(4)] : [`www.${host}`])];
    const filter = { ...PUBLISHED_ROUTABLE, "ownDomain.name": { $in: names } };
    const d = await DoctorProfile.findOne(filter).select({ citySlug: 1, slug: 1, subdomain: 1, ownDomain: 1 }).lean<Pick<LeanDoctor, "citySlug" | "slug" | "subdomain" | "ownDomain">>();
    const e = d ? null : await Establishment.findOne(filter).select({ kind: 1, citySlug: 1, slug: 1, subdomain: 1, ownDomain: 1 }).lean();
    const hit = d ? { kind: "doctor" as const, ...d } : e ? { ...e, kind: e.kind } : null;
    if (!hit?.ownDomain) return null;
    const route: SiteRoute = { kind: hit.kind, citySlug: hit.citySlug!, slug: hit.slug! };
    // The bare/www twin only counts when it is the www pair of the saved name.
    if (hit.ownDomain.name !== host && wwwPartner(hit.ownDomain.name) !== host) return null;
    return {
      ...route,
      domain: hit.ownDomain.name,
      ...(hit.subdomain ? { subdomain: hit.subdomain } : {}),
      expired: hit.ownDomain.status === "expired",
      live: liveDomain(hit.ownDomain) !== undefined,
      fallbackUrl: websiteUrl({ ...route, subdomain: hit.subdomain }),
    };
  },
  ["public-route-domain-v1"],
  { tags: [CACHE_TAGS.doctors, CACHE_TAGS.establishments], revalidate: DAY },
);

export const getRouteByShortSlug = unstable_cache(
  async (shortSlug: string): Promise<DoctorRoute | null> => {
    await connectToDatabase();
    const d = await DoctorProfile.findOne({ ...PUBLISHED_ROUTABLE, shortSlug })
      .select({ citySlug: 1, slug: 1 })
      .lean<Pick<LeanDoctor, "citySlug" | "slug">>();
    return d ? { citySlug: d.citySlug!, slug: d.slug! } : null;
  },
  ["public-route-short"],
  { tags: [CACHE_TAGS.doctors], revalidate: DAY },
);

/** Every published profile route + last-modified, for sitemaps and static params. */
export const getPublishedRoutes = packedCache(
  async (): Promise<(DoctorRoute & { subdomain?: string; domain?: string; updatedAt: string; noindex: boolean })[]> => {
    await connectToDatabase();
    const docs = await DoctorProfile.find(PUBLISHED_LIVE)
      .select({ citySlug: 1, slug: 1, subdomain: 1, ownDomain: 1, updatedAt: 1, "seo.noindex": 1 })
      .sort({ citySlug: 1, slug: 1 })
      .lean<Pick<LeanDoctor, "citySlug" | "slug" | "subdomain" | "ownDomain" | "updatedAt" | "seo">[]>();
    return docs.map((d) => ({
      citySlug: d.citySlug!,
      slug: d.slug!,
      ...(d.subdomain ? { subdomain: d.subdomain } : {}),
      ...(liveDomain(d.ownDomain) ? { domain: liveDomain(d.ownDomain) } : {}),
      updatedAt: new Date(d.updatedAt).toISOString(),
      noindex: Boolean(d.seo?.noindex),
    }));
  },
  "public-routes-v4",
  { tags: () => [CACHE_TAGS.doctors], revalidate: DAY },
);
