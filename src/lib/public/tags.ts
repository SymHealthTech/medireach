/** Cache tags for public pages. Revalidate these after any write. */
export const CACHE_TAGS = {
  /**
   * Lists of doctors: hubs, sitemaps, subdomain/short-link lookups. A doctor's
   * own pages use `doctorTag` instead, so one edit never re-renders every site.
   */
  doctors: "doctors",
  /** Lists of clinics/hospitals: hubs, sitemaps, subdomain lookups. A site's own pages use `siteTag`. */
  establishments: "establishments",
  /** Cities, areas, specialties, degrees, councils. */
  masters: "masters",
  /** Template slot statuses (which designs are ready). */
  templates: "templates",
  /** Public settings shown on marketing pages (prices, contact, GST). */
  settings: "settings",
} as const;

/**
 * One city's list of doctors / of clinics and hospitals (its hub pages). Per
 * city, so a new doctor in Pune never re-renders the hubs of every other city.
 */
export const cityDoctorsTag = (citySlug: string) => `doctors:${citySlug}`;
export const citySitesTag = (citySlug: string) => `establishments:${citySlug}`;

/**
 * One doctor's own data (profile, website, card, share image, vCard). Cleared by
 * revalidateDoctorPages for that doctor, and for every doctor linked to a site that changed.
 */
export const doctorTag = (citySlug: string, slug: string) => `doctor:${citySlug}/${slug}`;

/** One clinic/hospital site's own data. Cleared by revalidateEstablishmentPages, and when a doctor it lists changes. */
export const siteTag = (kind: "clinic" | "hospital", citySlug: string, slug: string) => `site:${kind}/${citySlug}/${slug}`;
