/**
 * Public site URLs. Edge-safe (used by middleware). Every link on profile and
 * hub pages is absolute on the apex domain, so the same HTML is correct when
 * served on a doctor's subdomain (amit.medireach.co.in).
 */

export const SITE_NAME = "MediReach";

/**
 * MediReach's own WhatsApp and call number (digits with country code), used
 * when Admin → Settings has none. Settings (then NEXT_PUBLIC_WHATSAPP_NUMBER
 * for WhatsApp) override it.
 */
export const MEDIREACH_PHONE = "919890626581";

/** The production domain, for homepage previews that should never show a dev URL. */
export const PRODUCTION_HOSTNAME = "medireach.co.in";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

const site = new URL(SITE_URL);

/** "medireach.co.in" in production, "localhost" in dev. */
export const ROOT_HOSTNAME = site.hostname;
export const SITE_PROTOCOL = site.protocol; // "https:" | "http:"
export const SITE_PORT = site.port; // "" in production

/** Absolute apex URL for a path ("/pune" → "https://medireach.co.in/pune"). */
export function absUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Doctor's own subdomain URL ("https://amit.medireach.co.in"). */
export function subdomainUrl(subdomain: string): string {
  const port = SITE_PORT ? `:${SITE_PORT}` : "";
  return `${SITE_PROTOCOL}//${subdomain}.${ROOT_HOSTNAME}${port}`;
}

export const paths = {
  city: (city: string) => `/${city}`,
  specialty: (city: string, specialty: string) => `/${city}/${specialty}`,
  specialtyArea: (city: string, specialty: string, area: string) => `/${city}/${specialty}/${area}`,
  area: (city: string, area: string) => `/${city}/area/${area}`,
  doctor: (city: string, slug: string) => `/${city}/doctor/${slug}`,
  doctorVcf: (city: string, slug: string) => `/${city}/doctor/${slug}/contact.vcf`,
  short: (shortSlug: string) => `/${shortSlug}`,
  clinic: (city: string, slug: string) => `/${city}/clinic/${slug}`,
  hospital: (city: string, slug: string) => `/${city}/hospital/${slug}`,
  clinicCategory: (city: string, category: string) => `/${city}/clinics/${category}`,
  clinicCategoryArea: (city: string, category: string, area: string) => `/${city}/clinics/${category}/${area}`,
  hospitals: (city: string) => `/${city}/hospitals`,
  hospitalsArea: (city: string, area: string) => `/${city}/hospitals/${area}`,
  /** Hospital type hubs share the /hospitals/{slug} position with areas (type slugs end in "-hospital"). */
  hospitalType: (city: string, type: string) => `/${city}/hospitals/${type}`,
  hospitalTypeArea: (city: string, type: string, area: string) => `/${city}/hospitals/${type}/${area}`,
};

/** Any public site: a doctor portfolio, a clinic site or a hospital site. */
export interface SiteRoute {
  kind: "doctor" | "clinic" | "hospital";
  citySlug: string;
  slug: string;
}

/** Canonical folder path of a site, e.g. /pune/clinic/shree-skin-clinic-baner. */
export function sitePath(r: SiteRoute): string {
  return r.kind === "doctor" ? paths.doctor(r.citySlug, r.slug) : r.kind === "clinic" ? paths.clinic(r.citySlug, r.slug) : paths.hospital(r.citySlug, r.slug);
}

/** A site's own domain URL ("https://drshah.in"; http and the dev port locally). */
export function domainUrl(domain: string): string {
  const port = SITE_PORT ? `:${SITE_PORT}` : "";
  return `${SITE_PROTOCOL}//${domain}${port}`;
}

/** The own-domain record as stored on a doctor / clinic / hospital (or as the editor form holds it). */
export interface OwnDomainLike {
  name?: string | null;
  status?: string | null;
  connectedAt?: Date | string | null;
}

/**
 * The site's own domain when it is live: the add-on is active and the
 * connection check has seen the domain serve this site. Until then (and after
 * it expires) the subdomain stays the website address.
 */
export function liveDomain(od: OwnDomainLike | null | undefined): string | undefined {
  return od?.name && od.status === "active" && od.connectedAt ? od.name : undefined;
}

/**
 * A site's website address: its own domain (https://drshah.in) when that is
 * live, else its subdomain (https://amit.medireach.co.in), else the MediReach
 * page. Every published site gets a subdomain on publish, so this is what
 * cards, QR codes, emails, share links and Google show.
 */
export function websiteUrl(r: SiteRoute & { subdomain?: string | null; ownDomain?: OwnDomainLike | null }): string {
  const domain = liveDomain(r.ownDomain);
  return domain ? domainUrl(domain) : r.subdomain ? subdomainUrl(r.subdomain) : absUrl(sitePath(r));
}

/**
 * The site's own address without the MediReach fallback: own domain when
 * live, else the subdomain; undefined when it has neither yet.
 */
export function ownAddressUrl(r: { subdomain?: string | null; ownDomain?: OwnDomainLike | null }): string | undefined {
  const domain = liveDomain(r.ownDomain);
  return domain ? domainUrl(domain) : r.subdomain ? subdomainUrl(r.subdomain) : undefined;
}
