import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth/session";
import { DESK_COOKIE } from "@/lib/auth/desk-cookie";
import { RESERVED_SUBDOMAINS, SAMPLE_SUBDOMAINS } from "@/config/reserved";
import { STORED_ADMIN_ROLES } from "@/lib/constants";
import { DOMAIN_PING_PATH, hostKind, OWN_DOMAIN_HEADER } from "@/lib/domains/shared";
import { domainUrl, ROOT_HOSTNAME, SITE_URL, sitePath, type SiteRoute } from "@/lib/site";
import { subdomainError } from "@/lib/slug";

/**
 * Edge middleware.
 *
 * 0. Sample subdomains (draditisample.medireach.co.in): rewrite to the
 *    built-in /sample/{key} pages (config/reserved.ts SAMPLE_SUBDOMAINS).
 * 1. Site subdomains (amit.medireach.co.in, shreeskin.medireach.co.in,
 *    amit.localhost:3000 in dev): doctors and clinics/hospitals share one
 *    namespace. "/" is REWRITTEN to the site's own website,
 *    /[city]/doctor/[slug]/website (…/clinic/…, …/hospital/…), whose canonical
 *    is the subdomain itself. The folder URL on the apex is the separate
 *    MediReach listing, so Google can show both. /robots.txt and /sitemap.xml
 *    are the subdomain's own. Unknown or unpublished → 404.
 *    /admin, /account, /api, /login are never served on subdomains, and the
 *    internal …/website pages are never served on the apex.
 * 2. Own domains (drshah.in, the custom-domain add-on): served exactly like
 *    the site's subdomain ("/" → …/website, /card, /contact.vcf, /sitemap.xml).
 *    The www/bare twin redirects to the saved spelling; an expired add-on
 *    redirects to the subdomain; DOMAIN_PING_PATH answers which site this is
 *    (the dashboard's connection check). Once the domain is live (active and
 *    connected) the subdomain redirects to it. Hosts that aren't anyone's
 *    domain behave like the apex, as before.
 * 3. www → apex.
 * 4. /admin/** session gate (defense-in-depth; server actions re-check roles).
 * 5. /account/** needs a doctor session cookie (the page re-verifies it).
 * 6. /desk/** (receptionists) needs the desk session cookie (re-verified by the page).
 *
 * `clinicapp.medireach.co.in` belongs to the clinic software (separate repo and
 * Vercel project), so it
 * never reaches this app.
 */

const NOT_FOUND_PATH = "/__not-found"; // fails slug validation in /[city] → notFound()
const BLOCKED_ON_SUBDOMAIN = ["/admin", "/account", "/api", "/login", "/go", "/desk", "/app"];
/** Internal pages only ever served on a subdomain (see handleSubdomain). */
const WEBSITE_ONLY = /^\/[^/]+\/(doctor|clinic|hospital)\/[^/]+\/website\/?$/;
const WEBSITE_SITEMAP_PATH = "/website-sitemap";

// Per-instance lookup cache; the API routes are also CDN-cached.
const LOOKUP_TTL_MS = 60_000;
const lookupCache = new Map<string, { at: number; value: unknown }>();

/** GET a lookup API: the parsed body on 200, null on 404, throws otherwise. */
async function cachedLookup<T>(key: string, url: string, parse: (body: Record<string, unknown>) => T | null): Promise<T | null> {
  const hit = lookupCache.get(key);
  if (hit && Date.now() - hit.at < LOOKUP_TTL_MS) return hit.value as T | null;
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (res.status !== 200 && res.status !== 404) throw new Error(`lookup failed: ${res.status} ${key}`);
  const value = res.status === 200 ? parse((await res.json()) as Record<string, unknown>) : null;
  // Any host name can be sent at us, so keep the cache bounded.
  if (lookupCache.size > 5000) lookupCache.clear();
  lookupCache.set(key, { at: Date.now(), value });
  return value;
}

type SubdomainRoute = SiteRoute & { domain?: string };

function lookupSubdomain(sub: string): Promise<SubdomainRoute | null> {
  return cachedLookup(`sub:${sub}`, `${SITE_URL}/api/public/subdomain/${encodeURIComponent(sub)}`, (b) =>
    // A response without `kind` (CDN-cached during a deploy) is a doctor route.
    typeof b.citySlug === "string" && typeof b.slug === "string"
      ? {
          kind: (b.kind as SiteRoute["kind"] | undefined) ?? "doctor",
          citySlug: b.citySlug,
          slug: b.slug,
          ...(typeof b.domain === "string" ? { domain: b.domain } : {}),
        }
      : null,
  );
}

type DomainSite = SiteRoute & { domain: string; subdomain?: string; expired: boolean; live: boolean; fallbackUrl: string };

function lookupDomain(host: string): Promise<DomainSite | null> {
  return cachedLookup(`domain:${host}`, `${SITE_URL}/api/public/domain/${encodeURIComponent(host)}`, (b) =>
    typeof b.citySlug === "string" && typeof b.slug === "string" && typeof b.domain === "string" && typeof b.fallbackUrl === "string"
      ? {
          kind: b.kind as SiteRoute["kind"],
          citySlug: b.citySlug,
          slug: b.slug,
          domain: b.domain,
          ...(typeof b.subdomain === "string" ? { subdomain: b.subdomain } : {}),
          expired: b.expired === true,
          live: b.live === true,
          fallbackUrl: b.fallbackUrl,
        }
      : null,
  );
}

/** A permanent redirect that browsers keep for an hour only, so a domain that later lapses can't trap visitors. */
function movedTo(url: string) {
  const res = NextResponse.redirect(url, 308);
  res.headers.set("Cache-Control", "public, max-age=3600");
  return res;
}

/** The card page's downloads (phone.pdf etc.), linked relative to /card. */
const CARD_FILE_PATH = /^\/card\/(phone|print)\.(png|pdf)$/;

/** Pages websites had for a day (28 Dec 2026), one per clinic or doctor; the home page covers those names. */
const OLD_NAME_PAGE = /^\/(clinics|doctors)\/[a-z0-9-]+$/;

function rewriteTo(req: NextRequest, pathname: string) {
  const url = req.nextUrl.clone();
  url.pathname = pathname;
  return NextResponse.rewrite(url);
}

/** What every site host (subdomain or own domain) answers before the site lookup; null = carry on. */
function siteHostPreflight(req: NextRequest): NextResponse | null {
  const path = req.nextUrl.pathname;
  if (BLOCKED_ON_SUBDOMAIN.some((p) => path === p || path.startsWith(`${p}/`))) {
    return rewriteTo(req, NOT_FOUND_PATH);
  }
  // Let crawlers read robots.txt (it names this host's own sitemap) and Next's own assets.
  // Static icons and sample photos at the root of public/ load directly instead of bouncing to the apex
  // (photo folders never reach the middleware: see `config.matcher`).
  if (
    path === "/robots.txt" ||
    path.startsWith("/_next/") ||
    /^\/[\w.-]+\.(png|ico|jpe?g|webp)$/.test(path)
  ) {
    return NextResponse.next();
  }
  return null;
}

/**
 * A site's own pages on its own host (subdomain or own domain). `sitemapSub`
 * names its website sitemap (/website-sitemap/{sub}).
 */
function serveSite(req: NextRequest, route: SiteRoute, sitemapSub: string | undefined) {
  const path = req.nextUrl.pathname;
  const profile = sitePath(route);
  if (path === "/") return rewriteTo(req, `${profile}/website`);
  if (OLD_NAME_PAGE.test(path)) return movedTo(`${req.nextUrl.protocol}//${req.headers.get("host") ?? req.nextUrl.host}/`);
  // This website's own sitemap (just its home page), named in robots.txt.
  if (path === "/sitemap.xml") return rewriteTo(req, sitemapSub ? `${WEBSITE_SITEMAP_PATH}/${sitemapSub}` : NOT_FOUND_PATH);
  // The contact file is doctor-only; every site has a card page.
  if (route.kind === "doctor" && path === "/contact.vcf") return rewriteTo(req, `${profile}/contact.vcf`);
  if (path === "/card" || CARD_FILE_PATH.test(path)) return rewriteTo(req, `${profile}${path}`);
  if (path === "/opengraph-image" || path.startsWith("/opengraph-image")) {
    return rewriteTo(req, `${profile}${path}`);
  }

  // Anything else (hub links, etc.) lives on the apex.
  return NextResponse.redirect(`${SITE_URL}${path}${req.nextUrl.search}`, 308);
}

async function handleSubdomain(req: NextRequest, sub: string) {
  const path = req.nextUrl.pathname;
  const early = siteHostPreflight(req);
  if (early) return early;

  // Built-in sample doctors (homepage visiting cards): served from /sample/{key}, no lookup.
  const sample = SAMPLE_SUBDOMAINS[sub];
  if (sample) {
    if (path === "/" || path === "/card" || CARD_FILE_PATH.test(path) || path === "/contact.vcf" || path === "/login" || path === "/admin" || path.startsWith("/admin/")) {
      return rewriteTo(req, `/sample/${sample}${path === "/" ? "" : path}`);
    }
    return NextResponse.redirect(`${SITE_URL}${path}${req.nextUrl.search}`, 308);
  }

  if ((RESERVED_SUBDOMAINS as readonly string[]).includes(sub) || subdomainError(sub) !== null) {
    return rewriteTo(req, NOT_FOUND_PATH);
  }

  let route: SubdomainRoute | null;
  try {
    route = await lookupSubdomain(sub);
  } catch (err) {
    console.error("[middleware]", err);
    return new NextResponse("Temporarily unavailable", { status: 503, headers: { "Retry-After": "30" } });
  }
  if (!route) return rewriteTo(req, NOT_FOUND_PATH);
  // The site's own domain is live: that is its website now (old cards and links still land there).
  if (route.domain) return movedTo(`${domainUrl(route.domain)}${path}${req.nextUrl.search}`);
  return serveSite(req, route, sub);
}

/** Someone's own domain. Null when it isn't a site's domain: the host then behaves like the apex. */
async function handleOwnDomain(req: NextRequest, host: string): Promise<NextResponse | null> {
  const path = req.nextUrl.pathname;
  let site: DomainSite | null;
  try {
    site = await lookupDomain(host);
  } catch (err) {
    console.error("[middleware]", err);
    return new NextResponse("Temporarily unavailable", { status: 503, headers: { "Retry-After": "30" } });
  }
  if (!site) return null;

  // The dashboard's connection check: proves DNS, Vercel and HTTPS reach this site.
  if (path === DOMAIN_PING_PATH) {
    return NextResponse.json({ kind: site.kind, citySlug: site.citySlug, slug: site.slug }, { headers: { "Cache-Control": "no-store" } });
  }
  // Tells robots.txt this host is a site's own domain (unknown hosts get the apex robots.txt).
  if (path === "/robots.txt") {
    const headers = new Headers(req.headers);
    headers.set(OWN_DOMAIN_HEADER, "1");
    return NextResponse.next({ request: { headers } });
  }
  const early = siteHostPreflight(req);
  if (early) return early;
  // Add-on expired: back to the subdomain website (temporary, in case it is renewed).
  if (site.expired) {
    const res = NextResponse.redirect(`${site.fallbackUrl}${path === "/" ? "" : path}${req.nextUrl.search}`, 307);
    res.headers.set("Cache-Control", "no-store");
    return res;
  }
  // www.drshah.in ↔ drshah.in: one address for Google and visitors.
  if (site.domain !== host) return movedTo(`${domainUrl(site.domain)}${path}${req.nextUrl.search}`);
  // Its sitemap lists the website address, which is this domain only once it is live.
  return serveSite(req, site, site.live ? site.subdomain : undefined);
}

/**
 * Where a logged-out /account visit goes: the standalone dashboard login
 * (/doctor-login), with the site's name and logo for /account/site/{id}.
 * Never the MediReach /login.
 */
function dashboardLoginPath(path: string): string {
  const site = /^\/account\/site\/([a-f0-9]{24})(?:\/|$)/i.exec(path)?.[1];
  return site ? `/doctor-login?s=${site}` : "/doctor-login";
}

async function handleAdmin(req: NextRequest) {
  const path = req.nextUrl.pathname;
  if (path === "/admin/login") return NextResponse.next();
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;
  if (!session || !(STORED_ADMIN_ROLES as readonly string[]).includes(session.role)) {
    const loginUrl = new URL("/admin/login", req.url);
    loginUrl.searchParams.set("next", path);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export async function middleware(req: NextRequest) {
  const hostname = (req.headers.get("host") ?? req.nextUrl.host).split(":")[0]!.toLowerCase();

  if (hostname === `www.${ROOT_HOSTNAME}`) {
    return NextResponse.redirect(`${SITE_URL}${req.nextUrl.pathname}${req.nextUrl.search}`, 308);
  }

  const kind = hostKind(hostname);
  if (kind === "subdomain") return handleSubdomain(req, hostname.slice(0, -(ROOT_HOSTNAME.length + 1)));
  if (kind === "custom") {
    const res = await handleOwnDomain(req, hostname);
    if (res) return res;
  }

  const path = req.nextUrl.pathname;
  // The website pages and their sitemaps belong to the subdomains: the apex has the listing.
  if (WEBSITE_ONLY.test(path) || path.startsWith(`${WEBSITE_SITEMAP_PATH}/`)) return rewriteTo(req, NOT_FOUND_PATH);
  // The usual address people and tools try first; the real one is the index that robots.txt names.
  if (path === "/sitemap.xml") return NextResponse.redirect(`${SITE_URL}/sitemap_index.xml`, 308);
  if (path === "/admin" || path.startsWith("/admin/")) return handleAdmin(req);
  if (path === "/account" || path.startsWith("/account/")) {
    const hasSession = req.cookies.has("next-auth.session-token") || req.cookies.has("__Secure-next-auth.session-token");
    // Logged out (or the session ended): the website dashboard's own login, for that site when the path names one.
    if (!hasSession) return NextResponse.redirect(new URL(dashboardLoginPath(path), req.url));
  }
  if ((path === "/desk" || path.startsWith("/desk/")) && !req.cookies.has(DESK_COOKIE)) {
    return NextResponse.redirect(new URL("/app?as=desk", req.url));
  }
  return NextResponse.next();
}

export const config = {
  // Everything except static files: build assets, and the photo folders in
  // public/ (resized copies in _img, design and demo photos), which every
  // host serves as they are.
  matcher: ["/((?!_next/static|_next/image|_img/|templates/|demo/|favicon.ico).*)"],
};
