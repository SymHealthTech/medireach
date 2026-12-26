import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { SAMPLE_SUBDOMAINS } from "@/config/reserved";
import { hostKind, OWN_DOMAIN_HEADER } from "@/lib/domains/shared";
import { absUrl, ROOT_HOSTNAME, SITE_PORT, SITE_PROTOCOL } from "@/lib/site";

/**
 * The apex names its sitemap index (every listing, hub and website). Each
 * site subdomain (amit.medireach.co.in) names its own /sitemap.xml, so Google
 * finds and indexes every new website as soon as it is published, without
 * anyone submitting it. A site's own domain (drshah.in) does the same; the
 * middleware only lets robots.txt through there for a known domain.
 *
 * Every host keeps crawlers off the visiting-card files (phone.png, print.pdf…):
 * each one costs seconds of server CPU to draw, and they're noindex anyway.
 * The apex also keeps them off the demo dashboards (rendered per visit).
 */

/** Card files on any host: /card/phone.png, /pune/doctor/x/card/print.pdf?v=…, /sample/gp/card/phone.pdf. */
const CARD_FILE_DISALLOW = ["/card/phone.", "/card/print.", "/*/card/phone.", "/*/card/print."];

export default async function robots(): Promise<MetadataRoute.Robots> {
  const h = await headers();
  const host = (h.get("host") ?? "").split(":")[0]!.toLowerCase();
  const kind = hostKind(host);
  const sub = kind === "subdomain" ? host.slice(0, -(ROOT_HOSTNAME.length + 1)) : "";
  if ((sub && !SAMPLE_SUBDOMAINS[sub]) || (kind === "custom" && h.get(OWN_DOMAIN_HEADER) === "1")) {
    const origin = `${SITE_PROTOCOL}//${host}${SITE_PORT ? `:${SITE_PORT}` : ""}`;
    return { rules: [{ userAgent: "*", allow: "/", disallow: CARD_FILE_DISALLOW }], sitemap: `${origin}/sitemap.xml` };
  }
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/api", "/desk", "/sample/*/admin", ...CARD_FILE_DISALLOW] }],
    sitemap: absUrl("/sitemap_index.xml"),
  };
}
