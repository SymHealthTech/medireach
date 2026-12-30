// Fingerprint of everything that changes how a visiting card is drawn.
//
// Stored card files (Cloudinary, see src/lib/cards/store.ts) are keyed by this
// fingerprint plus the card's data, so changing a card design, the renderer,
// the fonts or the formatting helpers redraws every card on its next request,
// and nothing else ever does. Runs before every build (prebuild) and writes
// src/lib/cards/fingerprint.json; test/card-store.test.ts checks the committed
// file is current (run `npm run cards:fingerprint` after such a change).

import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

/** Paths under src/ whose contents shape a card image (folders are read recursively). */
export const CARD_SOURCES = [
  "templates/card",
  "lib/cards/render.tsx",
  "lib/cards/fonts.ts",
  "lib/cards/qr.ts",
  "lib/cards/photo.ts",
  "lib/timings.ts",
  "lib/phone.ts",
  "themes/specialty.ts",
  "templates/site-designs.ts",
  "assets/fonts",
];

/** The same for the share images (lib/og/stored.ts); separate, so changing one never redraws the other. */
export const OG_SOURCES = ["app/[city]/doctor/[slug]/opengraph-image.tsx", "lib/og/site-og.tsx", "lib/cards/photo.ts", "lib/cards/fonts.ts", "themes/specialty.ts", "assets/fonts"];

const TEXT = /\.(tsx?|mjs|js|json|css)$/;

function filesUnder(path) {
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path)
    .sort()
    .flatMap((name) => filesUnder(join(path, name)));
}

/** sha256 over the card sources (text with LF line endings, so Windows and Linux agree). */
export function computeCardFingerprint(srcDir) {
  return { ...hashOf(srcDir, CARD_SOURCES), og: hashOf(srcDir, OG_SOURCES).hash };
}

function hashOf(srcDir, sources) {
  const hash = createHash("sha256");
  const files = sources.flatMap((p) => filesUnder(join(srcDir, p)));
  for (const file of files) {
    const rel = relative(srcDir, file).split(sep).join("/");
    const raw = readFileSync(file);
    hash.update(rel).update("\0").update(TEXT.test(file) ? raw.toString("utf8").replace(/\r\n/g, "\n") : raw).update("\0");
  }
  return { hash: hash.digest("hex").slice(0, 16), files: files.length };
}

export const FINGERPRINT_FILE = "lib/cards/fingerprint.json";

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const srcDir = join(fileURLToPath(new URL("..", import.meta.url)), "src");
  const fp = computeCardFingerprint(srcDir);
  writeFileSync(join(srcDir, FINGERPRINT_FILE), `${JSON.stringify(fp, null, 2)}\n`);
  console.log(`card fingerprint ${fp.hash} (${fp.files} files)`);
}
