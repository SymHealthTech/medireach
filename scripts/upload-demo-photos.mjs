/**
 * `npm run demo:photos -- <key> [<key> …]`  or  `npm run demo:photos -- --all`
 *
 * Uploads the photos of FICTIONAL demo doctors / clinics / hospitals from
 * demo-photos/<key>/ to Cloudinary as medireach-portfolio/demo/<key>/<name>,
 * so the fixture URL `${demoPhotos("<key>")}/<name>.jpg` serves them
 * (src/lib/demo-photos.ts). Photos stay out of git; only CREDITS.md is committed.
 *
 * - Re-running replaces photos with the same name and clears the CDN copy.
 * - Photos wider or taller than 2400 px are scaled down first (JPEG q85),
 *   so large camera files don't eat Cloudinary storage.
 * - Each URL is fetched afterwards; then the file names are written to
 *   src/fixtures/demo-photos.json, which the tests check fixtures against.
 * - Then every photo is requested once at each width the site uses (WebP and
 *   AVIF, plus the card/share-image crops), so Cloudinary has made them
 *   before a visitor asks: a size's first request takes ~1 s, later ones
 *   ~0.25 s. `--warm` does only this, without uploading.
 * - Refuses to run if CLOUDINARY_CLOUD_NAME (.env.local) isn't the cloud in
 *   that manifest, so demo photos never land in a different account.
 */
import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";
import sharp from "sharp";

const ROOT = path.resolve("demo-photos");
const MANIFEST = path.resolve("src/fixtures/demo-photos.json");
const IMAGE = /\.(jpe?g|png|webp)$/i;
const MAX_SIDE = 2400;
// Must match IMG_WIDTHS in src/lib/image-loader.ts (test/demo-photos.test.ts checks).
const WIDTHS = [128, 384, 640, 960, 1280, 1920];
// cloudinaryJpg sizes (lib/cards/photo.ts): visiting cards 600, share images 400 / 440.
const CARD_SIZES = [400, 440, 600];
// Photos that cards and share images use: logos and doctor portraits.
const CARD_PHOTO = /^(logo|portrait|doctor)/;
// What browsers send; f_auto picks AVIF or WebP from it, and each is made separately.
const ACCEPTS = ["image/avif,image/webp,image/apng,image/*,*/*;q=0.8", "image/webp,image/*,*/*;q=0.8"];

const manifest = JSON.parse(await readFile(MANIFEST, "utf8"));
const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
  console.error("Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET (in .env.local).");
  process.exit(1);
}
if (CLOUDINARY_CLOUD_NAME !== manifest.cloud) {
  console.error(`CLOUDINARY_CLOUD_NAME is "${CLOUDINARY_CLOUD_NAME}" but demo photos live on "${manifest.cloud}" (src/fixtures/demo-photos.json). Not uploading.`);
  process.exit(1);
}
cloudinary.config({ cloud_name: CLOUDINARY_CLOUD_NAME, api_key: CLOUDINARY_API_KEY, api_secret: CLOUDINARY_API_SECRET, secure: true });

const args = process.argv.slice(2);
const warmOnly = args.includes("--warm");
const named = args.filter((a) => !a.startsWith("--"));
const keys = args.includes("--all")
  ? warmOnly
    ? Object.keys(manifest.photos)
    : (await readdir(ROOT, { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name)
  : named;
if (keys.length === 0) {
  console.error("Usage: npm run demo:photos -- <key> [<key> …]   (or --all; add --warm to only pre-make sizes). Photos go in demo-photos/<key>/.");
  process.exit(1);
}

const BASE = `https://res.cloudinary.com/${manifest.cloud}/image/upload/`;
const sizedUrls = (key, name) => {
  const id = `${manifest.folder}/${key}/${name}`;
  const urls = WIDTHS.flatMap((w) => ACCEPTS.map((accept) => [`${BASE}f_auto,q_auto,c_limit,w_${w}/${id}`, accept]));
  if (CARD_PHOTO.test(name)) for (const s of CARD_SIZES) urls.push([`${BASE}f_jpg,q_85,c_fill,g_face,w_${s},h_${s}/${id}`, ACCEPTS[0]]);
  return urls;
};

/** Request every size once (8 at a time) so Cloudinary has made it. */
async function warm(key, names) {
  const queue = names.flatMap((n) => sizedUrls(key, n));
  let bad = 0;
  const worker = async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const [url, accept] = job;
      try {
        const res = await fetch(url, { headers: { Accept: accept, "User-Agent": "Mozilla/5.0 (demo photo warm-up)" } });
        await res.arrayBuffer();
        if (!res.ok) throw new Error(String(res.status));
      } catch (e) {
        bad++;
        console.error(`  warm ${url}: ${e?.message ?? e}`);
      }
    }
  };
  const total = queue.length;
  await Promise.all(Array.from({ length: 8 }, worker));
  console.log(`${key}: ${total - bad} of ${total} sizes ready`);
  return bad === 0;
}

if (warmOnly) {
  let ok = true;
  for (const key of keys) {
    const names = manifest.photos[key];
    if (!names) {
      console.error(`${key}: not uploaded yet (not in src/fixtures/demo-photos.json)`);
      ok = false;
      continue;
    }
    ok = (await warm(key, names)) && ok;
  }
  process.exit(ok ? 0 : 1);
}

const fileBody = async (file) => {
  const img = sharp(file);
  const { width = 0, height = 0 } = await img.metadata();
  if (Math.max(width, height) <= MAX_SIDE) return file;
  const buf = await img.rotate().resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside" }).jpeg({ quality: 85, mozjpeg: true }).toBuffer();
  return `data:image/jpeg;base64,${buf.toString("base64")}`;
};

let failed = false;
for (const key of keys) {
  if (!/^[a-z0-9-]+$/.test(key)) {
    console.error(`${key}: keys are lower-case letters, digits and dashes.`);
    failed = true;
    continue;
  }
  const dir = path.join(ROOT, key);
  let names;
  try {
    names = (await readdir(dir)).filter((n) => IMAGE.test(n)).sort();
  } catch {
    console.error(`${key}: no folder demo-photos/${key}/`);
    failed = true;
    continue;
  }
  if (names.length === 0) {
    console.error(`${key}: no photos in demo-photos/${key}/`);
    failed = true;
    continue;
  }
  const bad = names.filter((n) => !/^[a-z0-9-]+\.(jpe?g|png|webp)$/.test(n));
  if (bad.length) {
    console.error(`${key}: rename to lower-case letters, digits and dashes: ${bad.join(", ")}`);
    failed = true;
    continue;
  }

  const ok = [];
  for (const name of names) {
    const publicId = `${manifest.folder}/${key}/${name.replace(IMAGE, "")}`;
    try {
      await cloudinary.uploader.upload(await fileBody(path.join(dir, name)), {
        public_id: publicId,
        asset_folder: `${manifest.folder}/${key}`,
        resource_type: "image",
        overwrite: true,
        invalidate: true,
      });
      const url = `https://res.cloudinary.com/${manifest.cloud}/image/upload/${manifest.folder}/${key}/${name}`;
      const res = await fetch(url, { method: "HEAD" });
      if (!res.ok) throw new Error(`uploaded, but ${url} answered ${res.status}`);
      ok.push(name);
    } catch (e) {
      console.error(`${key}/${name}: ${e?.message ?? e?.error?.message ?? e}`);
      failed = true;
    }
  }
  if (ok.length === names.length) {
    manifest.photos[key] = ok;
    console.log(`${key}: ${ok.length} photos uploaded`);
    if (!(await warm(key, ok))) failed = true;
  } else {
    console.error(`${key}: ${names.length - ok.length} of ${names.length} failed; manifest not updated for ${key}.`);
  }
}

manifest.photos = Object.fromEntries(Object.entries(manifest.photos).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
process.exit(failed ? 1 : 0);
