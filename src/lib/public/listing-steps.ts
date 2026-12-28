/**
 * Editor steps whose fields no list shows. Hub pages, sitemaps and address
 * lookups show a site's name, photo or logo, degrees, specialty or category,
 * area and address; saving one of these steps changes none of that, so the
 * lists stay cached (a sitemap's "last modified" date catches up within a day).
 * Any step not named here refreshes the lists.
 */
const UNLISTED_DOCTOR_STEPS: readonly string[] = ["templates", "contact", "about"];
const UNLISTED_SITE_STEPS: readonly string[] = ["services", "gallery"];

export const doctorStepListed = (step: string) => !UNLISTED_DOCTOR_STEPS.includes(step);
export const siteStepListed = (step: string) => !UNLISTED_SITE_STEPS.includes(step);
