/**
 * next/image loader (next.config.mjs → images.loaderFile).
 *
 * - Cloudinary photos (doctors' uploads): resized on the fly, auto format/quality.
 * - Our own photos in public/ (designs, demo doctors, samples): pre-made WebP
 *   copies at IMG_WIDTHS from `npm run images` (scripts/resize-images.mjs, runs
 *   before every build), at public/_img/<path>-<width>.webp. In dev those
 *   copies may not exist yet, so the original is used.
 * - Anything else: as-is.
 */
export const IMG_WIDTHS = [128, 384, 640, 960, 1280, 1920] as const;

const LOCAL_PHOTO = /^\/(?!_img\/)[\w/.-]+\.(jpe?g|png|webp)$/i;
const APP_ICONS = new Set(["/apple-icon.png", "/icon-192.png", "/icon-512.png"]);

export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }): string {
  const marker = "/image/upload/";
  const i = src.indexOf(marker);
  if (src.includes("res.cloudinary.com") && i !== -1) {
    const transform = `f_auto,q_${quality ?? "auto"},c_limit,w_${width}`;
    return `${src.slice(0, i + marker.length)}${transform}/${src.slice(i + marker.length)}`;
  }
  if (LOCAL_PHOTO.test(src) && !APP_ICONS.has(src) && process.env.NODE_ENV === "production") {
    const w = IMG_WIDTHS.find((x) => x >= width) ?? IMG_WIDTHS[IMG_WIDTHS.length - 1];
    return `/_img${src.replace(/\.(jpe?g|png|webp)$/i, "")}-${w}.webp`;
  }
  return src.includes("?") ? `${src}&w=${width}` : `${src}?w=${width}`;
}

/**
 * A photo as a CSS background (`url(...)`), sized like next/image would at
 * `width`: our own photos as their WebP copy, Cloudinary photos resized.
 * CSS backgrounds skip next/image, so without this they load full-size.
 */
export const backgroundPhoto = (src: string, width = 1280): string => `url(${imageLoader({ src, width })})`;
