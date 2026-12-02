import manifest from "@/fixtures/demo-photos.json";

/**
 * Photos of the FICTIONAL demo doctors, clinics and hospitals live on
 * Cloudinary (same account as live sites, folder medireach-portfolio/demo/{key}),
 * not in the repo, so adding dozens of demos keeps the repo and builds light.
 *
 * To add or change a demo's photos: put them in demo-photos/{key}/ (photos are
 * git-ignored, CREDITS.md is committed), run `npm run demo:photos -- {key}`,
 * then use `demoPhotos("{key}")` in the fixture. The script uploads them,
 * checks each URL and records the file names in fixtures/demo-photos.json,
 * which the tests check fixture URLs against (no network needed).
 *
 * The URLs carry no version, so re-uploading a photo under the same name
 * replaces it (the script asks Cloudinary to clear its CDN copy).
 */
const BASE = `https://res.cloudinary.com/${manifest.cloud}/image/upload/${manifest.folder}/`;

/** Base URL for a demo's photos: `${demoPhotos("kanti-clinic")}/cover.jpg`. */
export const demoPhotos = (key: string): string => `${BASE}${key}`;

const uploaded = manifest.photos as Record<string, readonly string[]>;

/** Whether `url` is a demo photo that `npm run demo:photos` has uploaded. */
export function isUploadedDemoPhoto(url: string): boolean {
  if (!url.startsWith(BASE)) return false;
  const [key, file, ...rest] = url.slice(BASE.length).split("/");
  return rest.length === 0 && !!key && !!file && (uploaded[key]?.includes(file) ?? false);
}
