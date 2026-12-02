/**
 * next/image loader (next.config.mjs → images.loaderFile).
 *
 * - Cloudinary photos (doctors' uploads, demo photos): resized by Cloudinary,
 *   auto format/quality, at the same few IMG_WIDTHS. Cloudinary makes each
 *   size on its first request (~1 s); few sizes mean they're nearly always
 *   already made (demo photos are pre-made by `npm run demo:photos`).
 * - Our own photos in public/ (designs, demo doctors, samples): pre-made WebP
 *   copies at IMG_WIDTHS from `npm run images` (scripts/resize-images.mjs, runs
 *   before every build), at public/_img/<path>-<width>.webp. In dev those
 *   copies may not exist yet, so the original is used.
 * - Anything else: as-is.
 */
export const IMG_WIDTHS = [128, 384, 640, 960, 1280, 1920] as const;

const LOCAL_PHOTO = /^\/(?!_img\/)[\w/.-]+\.(jpe?g|png|webp)$/i;
const APP_ICONS = new Set(["/apple-icon.png", "/icon-192.png", "/icon-512.png"]);

/** The smallest IMG_WIDTHS entry that covers `width` (the largest if none does). */
export const imgWidth = (width: number): number => IMG_WIDTHS.find((x) => x >= width) ?? 1920;

/** A Cloudinary photo at one of IMG_WIDTHS (see the note above). */
export const cloudinarySized = (src: string, width: number, quality?: number): string => {
  const marker = "/image/upload/";
  const i = src.indexOf(marker);
  return `${src.slice(0, i + marker.length)}f_auto,q_${quality ?? "auto"},c_limit,w_${imgWidth(width)}/${src.slice(i + marker.length)}`;
};

export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }): string {
  if (src.includes("res.cloudinary.com") && src.includes("/image/upload/")) return cloudinarySized(src, width, quality);
  if (LOCAL_PHOTO.test(src) && !APP_ICONS.has(src) && process.env.NODE_ENV === "production") {
    return `/_img${src.replace(/\.(jpe?g|png|webp)$/i, "")}-${imgWidth(width)}.webp`;
  }
  return src.includes("?") ? `${src}&w=${width}` : `${src}?w=${width}`;
}

/**
 * A photo as a CSS background (`url(...)`), sized like next/image would at
 * `width`: our own photos as their WebP copy, Cloudinary photos resized.
 * CSS backgrounds skip next/image, so without this they load full-size.
 */
export const backgroundPhoto = (src: string, width = 1280): string => `url(${imageLoader({ src, width })})`;
