/**
 * `npm run cards:gallery` — pictures of every website design's visiting card
 * for the /visiting-cards gallery, drawn by the real card renderer with each
 * design's demo doctor, clinic or hospital. Run it again after a card design
 * changes (test/bundle-guards.test.ts says when one is missing).
 *
 * Writes public/templates/cards/<kind>-<design>-{phone,print}.webp; `npm run
 * images` (before every build) makes the small copies the page loads. Drawing
 * the cards inside the page instead made it 3.5 MB of HTML.
 *
 * Optional filter: `npm run cards:gallery -- doctor-t2`.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

// The QR codes and photo links on the cards use the site's real address.
process.env.NEXT_PUBLIC_SITE_URL = "https://medireach.co.in";

async function main() {
  // tsx compiles the card designs' JSX to React.createElement (Next.js adds React itself).
  Object.assign(globalThis, { React: await import("react") });
  const { cardGallery } = await import("@/lib/cards/gallery");
  const { renderCardPng, renderSiteCardPng } = await import("@/lib/cards/render");
  const { DEMO_PUBLIC_DOCTORS } = await import("@/fixtures/demo-doctors");
  const { DEMO_PUBLIC_CLINICS } = await import("@/fixtures/demo-clinics");
  const filter = process.argv[2];

  for (const g of cardGallery()) {
    if (filter && !g.id.startsWith(filter)) continue;
    for (const variant of ["phone", "print"] as const) {
      const png =
        g.kind === "doctor"
          ? await renderCardPng({ ...DEMO_PUBLIC_DOCTORS[g.sample]!, portfolioTemplateId: g.design }, variant)
          : await renderSiteCardPng(DEMO_PUBLIC_CLINICS[g.sample]!, variant);
      const file = path.join("public", g.images[variant]);
      await mkdir(path.dirname(file), { recursive: true });
      const webp = await sharp(Buffer.from(png)).webp({ quality: 82 }).toBuffer();
      await writeFile(file, webp);
      console.log(`${file} ${Math.round(webp.length / 1024)} KB`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
