// MediReach's own hosts (apex and site subdomains), for the HSTS split below.
const ROOT_HOST = new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").hostname;
const OUR_HOSTS = `(?:.+\\.)?${ROOT_HOST.replace(/\./g, "\\.")}`;

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ["mongoose", "bcryptjs"],
  // Card images read the brand fonts from disk; make sure they ship with these routes.
  outputFileTracingIncludes: {
    "/[city]/doctor/[slug]/card/[file]": ["./src/assets/fonts/**"],
    "/[city]/doctor/[slug]/opengraph-image": ["./src/assets/fonts/**"],
    "/[city]/clinic/[slug]/opengraph-image": ["./src/assets/fonts/**"],
    "/[city]/hospital/[slug]/opengraph-image": ["./src/assets/fonts/**"],
    "/[city]/clinic/[slug]/card/[file]": ["./src/assets/fonts/**"],
    "/[city]/hospital/[slug]/card/[file]": ["./src/assets/fonts/**"],
    "/admin/cards/site/[id]/[file]": ["./src/assets/fonts/**"],
    "/admin/cards/[id]/[file]": ["./src/assets/fonts/**"],
    "/sample/[key]/card/[file]": ["./src/assets/fonts/**"],
    "/opengraph-image": ["./src/assets/fonts/**", "./public/icon-192.png"],
  },
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
  },
  // No "X-Powered-By: Next.js": don't advertise the stack.
  poweredByHeader: false,
  async headers() {
    // Safe on every page: nothing here limits scripts or styles, so no page can break.
    const security = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      // Other sites can't put our pages (logins, dashboards) in a frame (clickjacking).
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
      // Location: only the "use my location" button on the website forms; nothing else is ever needed.
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self), payment=(), usb=(), interest-cohort=()" },
    ];
    // HSTS covers every subdomain of medireach.co.in, but never the subdomains
    // of a doctor's own domain (drshah.in): those may be the doctor's email or
    // other services, which we must not force onto HTTPS.
    const hstsOurs = [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }];
    const hstsOwnDomain = [{ key: "Strict-Transport-Security", value: "max-age=63072000" }];
    const privateArea = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    return [
      { source: "/:path*", headers: security },
      { source: "/:path*", has: [{ type: "host", value: OUR_HOSTS }], headers: hstsOurs },
      { source: "/:path*", missing: [{ type: "host", value: OUR_HOSTS }], headers: hstsOwnDomain },
      { source: "/admin/:path*", headers: privateArea },
      { source: "/account/:path*", headers: privateArea },
      { source: "/desk/:path*", headers: privateArea },
      { source: "/app", headers: privateArea },
      // The dashboard's service worker and manifest must update promptly.
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
      { source: "/manifest.webmanifest", headers: [{ key: "Content-Type", value: "application/manifest+json" }] },
      { source: "/dashboard.webmanifest", headers: [{ key: "Cache-Control", value: "public, max-age=3600" }, { key: "Content-Type", value: "application/manifest+json" }] },
      { source: "/api/:path*", headers: privateArea },
    ];
  },
  async redirects() {
    return [
      // The old marketing page for hospitals moved to /for-hospitals.
      { source: "/hospitals", destination: "/for-hospitals", statusCode: 301 },
      // The old Hospitals admin pages were replaced by Clinics & hospitals.
      { source: "/admin/hospitals", destination: "/admin/establishments?kind=hospital", permanent: false },
      { source: "/admin/hospitals/:path*", destination: "/admin/establishments?kind=hospital", permanent: false },
    ];
  },
  async rewrites() {
    // Query strings become paths, so these pages stay static instead of rendering on every visit.
    const design = { type: "query", key: "design", value: "(?<design>[a-z0-9-]{1,40})" };
    const audience = { type: "query", key: "for", value: "(?<kind>doctor|clinic|hospital)" };
    return {
      beforeFiles: [
        { source: "/designs", has: [audience, design], destination: "/designs/for/:kind/:design" },
        { source: "/designs", has: [audience], destination: "/designs/for/:kind/any" },
        { source: "/designs", has: [design], destination: "/designs/for/clinic/:design" },
        { source: "/sample/:key", has: [design], destination: "/sample/:key/design/:design" },
      ],
      // Top-level doctor short links (/dr-amit-shah) are answered by a route
      // handler that issues a real 301 to the canonical profile URL. Runs
      // before dynamic routes, so /[city] never sees "dr-" slugs.
      afterFiles: [{ source: "/:shortSlug(dr-[a-z0-9-]+)", destination: "/go/:shortSlug" }],
    };
  },
};

export default nextConfig;
