/**
 * `npm run screens` — screenshots of every built website design, taken from
 * its live demo site, for the homepage gallery and the design pickers
 * (lib/design-screens.ts). Run it again after a design changes.
 *
 * Needs a running app (default http://localhost:3000, or SCREENS_BASE) and
 * puppeteer-core, which is not a project dependency:
 *   npm i --no-save puppeteer-core     (or set PUPPETEER_DIR to a folder that has it)
 * Chrome is found at its usual Windows path, or CHROME_PATH.
 *
 * Specialty clinic designs are not captured: they show as "coming soon" until
 * each gets its own design (listed in SITE_DESIGNS).
 *
 * Writes JPEGs to public/templates/screens/<kind>/<value>-{desktop,full,phone}.jpg:
 * desktop = the first screen at 1440 × 900, full = the page from the top
 * (1440 wide, at most FULL_MAX tall) for the hover scroll, phone = 390 × 844 at 2×.
 * Demo banners and design switchers are removed first. `npm run images`
 * makes the resized WebP copies the pages actually load.
 *
 * Optional filter: `npm run screens -- doctor` or `-- clinic/bright-care`.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import sharp from "sharp";
import { SAMPLE_DESIGNS } from "../src/lib/sample-designs";
import { SITE_DESIGNS } from "../src/templates/site-designs";
import { DASHBOARD_SCREENS, SCREEN_DIR, type ScreenKind } from "../src/lib/design-screens";

const BASE = (process.env.SCREENS_BASE ?? "http://localhost:3000").replace(/\/$/, "");
const CHROME = process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const FULL_MAX = 5400;
/** Shown in place of the test server's host (subdomain addresses on dashboards and cards). */
const HOST = process.env.SCREENS_HOST ?? "medireach.co.in";
const filter = process.argv[2];

type Target = { kind: ScreenKind; value: string; url: string };

const targets: Target[] = [
  ...SAMPLE_DESIGNS.filter((d) => d.ready).map((d) => ({ kind: "doctor" as const, value: d.key, url: `/sample/${d.sample}?design=${d.key}` })),
  ...(["clinic", "hospital"] as const).flatMap((kind) =>
    SITE_DESIGNS[kind].filter((d) => d.ready && d.sample).map((d) => ({ kind, value: d.value, url: `/sample/${kind}/${d.sample}` })),
  ),
  ...DASHBOARD_SCREENS.map((d) => ({ kind: "dashboard" as const, value: d.value, url: d.url })),
].filter((t) => !filter || `${t.kind}/${t.value}`.startsWith(filter));

async function loadPuppeteer() {
  const from = process.env.PUPPETEER_DIR ? path.join(process.env.PUPPETEER_DIR, "package.json") : path.resolve("package.json");
  try {
    return createRequire(from)("puppeteer-core") as typeof import("puppeteer-core");
  } catch {
    throw new Error("puppeteer-core not found: run `npm i --no-save puppeteer-core`, or set PUPPETEER_DIR.");
  }
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const puppeteer = await loadPuppeteer();
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 600_000 });

/** Demo-only chrome that isn't part of the design. */
const CLEAN = `
  nav[aria-label="Sample designs"], nav[aria-label="Clinic designs"], nav[aria-label="Hospital designs"], [data-demo-chrome], nextjs-portal { display: none !important; }
  *, *::before, *::after { caret-color: transparent !important; }
`;

async function open(url: string, width: number, height: number, mobile: boolean) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1 });
  await page.goto(BASE + url, { waitUntil: "load", timeout: 300_000 });
  // A dev server mid-recompile can serve the page without its CSS, which captures as
  // giant unstyled images and icons. Reload once, then refuse to save it.
  const styled = () =>
    page.evaluate(() => {
      const links = [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')];
      return links.length > 0 && links.every((l) => l.sheet && l.sheet.cssRules.length > 0);
    });
  if (!(await styled())) {
    await wait(3000);
    await page.reload({ waitUntil: "load", timeout: 300_000 });
    if (!(await styled())) throw new Error(`${url} loaded without its stylesheets; try again once the app has finished compiling.`);
  }
  await page.addStyleTag({ content: CLEAN });
  await wait(1500);
  // Scroll through once so scroll-in animations and lazy images settle, then back to the top.
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < Math.min(h, FULL_MAX + height); y += Math.round(height / 2)) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await wait(180);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(2200);
  // Addresses on the page show the real domain, not the test server's (after hydration, so React keeps it).
  await page.evaluate(
    (from, to) => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) if (n.nodeValue?.includes(from)) n.nodeValue = n.nodeValue.split(from).join(to);
    },
    new URL(BASE).host,
    HOST,
  );
  return page;
}

const MANIFEST = path.resolve("src/data/design-screens.json");
const manifest = JSON.parse(await readFile(MANIFEST, "utf8").catch(() => "{}")) as Record<string, { fullHeight: number }>;

const jpeg = (buf: Uint8Array, quality = 80) => sharp(buf).jpeg({ quality, mozjpeg: true }).toBuffer();

for (const t of targets) {
  const dir = path.resolve("public", SCREEN_DIR.replace(/^\//, ""), t.kind);
  await mkdir(dir, { recursive: true });
  const file = (n: string) => path.join(dir, `${t.value}-${n}.jpg`);

  const desk = await open(t.url, 1440, 900, false);
  await writeFile(file("desktop"), await jpeg(await desk.screenshot({ type: "png" })));
  const total = await desk.evaluate(() => document.documentElement.scrollHeight);
  const fullHeight = Math.min(total, FULL_MAX);
  const full = await desk.screenshot({ type: "png", clip: { x: 0, y: 0, width: 1440, height: fullHeight }, captureBeyondViewport: true });
  await writeFile(file("full"), await jpeg(full, 72));
  await desk.close();

  const phone = await open(t.url, 390, 844, true);
  await writeFile(file("phone"), await jpeg(await phone.screenshot({ type: "png" })));
  await phone.close();
  manifest[`${t.kind}/${t.value}`] = { fullHeight };
  const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
  await writeFile(MANIFEST, JSON.stringify(sorted, null, 2) + "\n");
  console.log(`✓ ${t.kind}/${t.value}`);
}

await browser.close();
