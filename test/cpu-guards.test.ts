import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";

/**
 * Guards against the December 2026 outage: crawlers following the visiting-card
 * download links made the server draw card PNGs/PDFs (seconds of CPU each)
 * again and again, per host and per query string, until Vercel paused the
 * account for using up its Fluid Active CPU.
 */

let host = "medireach.co.in";
vi.mock("next/headers", () => ({ headers: async () => new Headers({ host }) }));

const SRC = join(__dirname, "..", "src");
const read = (path: string) => readFileSync(join(SRC, path), "utf8");

const CARD_FILE_ROUTES = [
  "app/sample/[key]/card/[file]/route.ts",
  "app/sample/clinic/[key]/card/[file]/route.ts",
  "app/sample/hospital/[key]/card/[file]/route.ts",
  "app/[city]/doctor/[slug]/card/[file]/route.ts",
  "app/[city]/clinic/[slug]/card/[file]/route.ts",
  "app/[city]/hospital/[slug]/card/[file]/route.ts",
];

describe("card files are drawn once, not per visit", () => {
  it.each(CARD_FILE_ROUTES)("%s is static and never reads the request", (path) => {
    const src = read(path);
    expect(src).toMatch(/export const dynamic = "force-static"/);
    expect(src).not.toMatch(/req\.url|searchParams/);
  });

  it("the shared helpers behind those routes never read the request either", () => {
    for (const path of ["components/demo-sites/DemoCards.tsx", "lib/public/site-card-route.tsx"]) {
      const src = read(path);
      expect(src, path).not.toMatch(/req\.url|searchParams\.get\("download"\)/);
    }
  });

  it("public download links have one URL per file (no ?download=1) and are nofollow", async () => {
    for (const path of ["components/cards/DigitalCardPage.tsx", "components/cards/SiteCardOwnerView.tsx", "components/cards/CardShare.tsx"]) {
      const src = read(path);
      expect(src, path).not.toContain("download=1");
      for (const a of src.match(/<a\b[^>]*\bdownload\b[^>]*>/g) ?? []) expect(a, path).toContain('rel="nofollow"');
    }
    const { cardPdfHref } = await import("@/components/cards/DigitalCardPage");
    expect(cardPdfHref("card")).toBe("card/phone.pdf");
    expect(cardPdfHref("card", "2026-12-26")).toBe("card/phone.pdf?v=2026-12-26");
  });
});

describe("robots.txt keeps crawlers off the expensive routes", () => {
  const disallowed = async (h: string) => {
    host = h;
    const { default: robots } = await import("@/app/robots");
    const rules = (await robots()).rules;
    return [rules].flat().flatMap((r) => [r.disallow ?? []].flat());
  };

  it("the apex: card files and demo dashboards", async () => {
    const d = await disallowed("medireach.co.in");
    expect(d).toEqual(expect.arrayContaining(["/admin", "/sample/*/admin", "/*/card/phone.", "/*/card/print.", "/card/phone.", "/card/print."]));
  });

  it("a site subdomain: its card files", async () => {
    const d = await disallowed("amit.medireach.co.in");
    expect(d).toEqual(expect.arrayContaining(["/card/phone.", "/card/print."]));
    expect(d).not.toContain("/");
  });
});
