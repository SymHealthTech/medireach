/**
 * `npm run images` (also runs before every `npm run build`).
 *
 * The design and demo photos in public/ (templates/…, demo/…, sample photos)
 * are full-size JPEGs of 250–400 KB. next/image only resizes Cloudinary
 * photos (lib/image-loader.ts), so without this every phone downloaded the
 * full-size files. This writes WebP copies at a few widths to
 * public/_img/<same path>-<width>.webp (never enlarged; git-ignored), and the
 * image loader picks the right one for each screen.
 *
 * Skips files whose copies are already newer than the original, so re-runs
 * are quick. Widths must match IMG_WIDTHS in src/lib/image-loader.ts.
 */
import { readdir, stat, mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const WIDTHS = [128, 384, 640, 960, 1280, 1920];
const PUBLIC = path.resolve("public");
const OUT = path.join(PUBLIC, "_img");
const IMAGE = /\.(jpe?g|png|webp)$/i;
// App icons are used at their own size (manifest, favicons, OG image).
const SKIP = new Set(["apple-icon.png", "icon-192.png", "icon-512.png"]);

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (p !== OUT) yield* walk(p);
    } else if (IMAGE.test(e.name) && !SKIP.has(e.name)) yield p;
  }
}

const newer = async (out, srcTime) => {
  try {
    return (await stat(out)).mtimeMs >= srcTime;
  } catch {
    return false;
  }
};

let made = 0;
let files = 0;
const started = Date.now();
for await (const file of walk(PUBLIC)) {
  files += 1;
  const srcTime = (await stat(file)).mtimeMs;
  const rel = path.relative(PUBLIC, file).replace(IMAGE, "");
  await mkdir(path.dirname(path.join(OUT, rel)), { recursive: true });
  await Promise.all(
    WIDTHS.map(async (w) => {
      const out = path.join(OUT, `${rel}-${w}.webp`);
      if (await newer(out, srcTime)) return;
      await sharp(file).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 72 }).toFile(out);
      made += 1;
    }),
  );
}
console.log(`images: ${files} photos, ${made} sizes written in ${((Date.now() - started) / 1000).toFixed(1)}s`);
