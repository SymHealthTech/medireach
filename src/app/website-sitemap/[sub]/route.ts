import { getPublishedDoctor, getRouteBySubdomain } from "@/lib/public/data";
import { getPublishedEstablishment } from "@/lib/public/establishments";
import { doctorClinicPages, siteDoctorPages } from "@/lib/seo/pages";
import { subdomainError } from "@/lib/slug";
import type { PublicDoctor, PublicEstablishment } from "@/templates/types";

/**
 * A site's own sitemap: amit.medireach.co.in/sitemap.xml, or drshah.in/sitemap.xml
 * on its own domain (middleware rewrite; 404 on the apex). Lists the website's
 * home page and its pages for doctors / clinics without a website of their
 * own (lib/seo/pages.ts), and only on the host that is the
 * website address (a subdomain whose own domain is live redirects there). The apex sitemaps list the
 * MediReach listings (and these websites too, for a Search Console domain
 * property).
 */
export const dynamic = "force-static"; // made once, then cached; never read the request here
export const revalidate = 86400; // edits clear it at once (cache tags)

export async function GET(_req: Request, { params }: { params: Promise<{ sub: string }> }) {
  const { sub } = await params;
  const route = subdomainError(sub) === null ? await getRouteBySubdomain(sub) : null;
  const site: PublicDoctor | PublicEstablishment | null = !route
    ? null
    : route.kind === "doctor"
      ? await getPublishedDoctor(route.citySlug, route.slug)
      : await getPublishedEstablishment(route.kind, route.citySlug, route.slug);
  if (!site || site.lapsed) return new Response("Not found", { status: 404 });

  // The website address: the middleware only serves this on that host (a not-yet-live own domain gets a 404).
  const pages = "kind" in site ? siteDoctorPages(site) : doctorClinicPages(site);
  const urls = site.seo.noindex ? [] : [{ loc: site.websiteUrl, priority: "1.0" }, ...pages.map((p) => ({ loc: p.url, priority: "0.8" }))];
  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${site.updatedAt}</lastmod><changefreq>weekly</changefreq><priority>${u.priority}</priority></url>\n`).join("") +
    `</urlset>\n`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
