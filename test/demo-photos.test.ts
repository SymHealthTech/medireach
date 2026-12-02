import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import imageLoader, { IMG_WIDTHS } from "@/lib/image-loader";
import { DEMO_CLINICS } from "@/fixtures/demo-clinics";
import { DEMO_DOCTORS } from "@/fixtures/demo-doctors";
import manifest from "@/fixtures/demo-photos.json";
import { demoPhotos, isUploadedDemoPhoto } from "@/lib/demo-photos";

/** Every string anywhere in a fixture. */
function strings(v: unknown, out: string[] = []): string[] {
  if (typeof v === "string") out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
  return out;
}

describe("demo photos (Cloudinary, npm run demo:photos)", () => {
  const all = [...DEMO_CLINICS, ...DEMO_DOCTORS].flatMap((d) => strings(d));

  it("uses only photos that were uploaded", () => {
    const base = demoPhotos("");
    const used = all.filter((s) => s.startsWith(base));
    expect(used.length).toBeGreaterThan(100);
    expect(used.filter((u) => !isUploadedDemoPhoto(u))).toEqual([]);
  });

  it("has no photos left in the old public/demo folder", () => {
    expect(all.filter((s) => s.startsWith("/demo/"))).toEqual([]);
  });

  it("builds plain Cloudinary URLs the image loader can resize", () => {
    expect(`${demoPhotos("kanti-clinic")}/cover.jpg`).toBe(`https://res.cloudinary.com/${manifest.cloud}/image/upload/medireach-portfolio/demo/kanti-clinic/cover.jpg`);
    expect(isUploadedDemoPhoto(`${demoPhotos("kanti-clinic")}/cover.jpg`)).toBe(true);
    expect(isUploadedDemoPhoto(`${demoPhotos("kanti-clinic")}/no-such-photo.jpg`)).toBe(false);
    expect(isUploadedDemoPhoto(`${demoPhotos("no-such-demo")}/cover.jpg`)).toBe(false);
  });

  it("asks Cloudinary for only a few widths, the ones the upload script pre-makes", () => {
    const src = `${demoPhotos("kanti-clinic")}/cover.jpg`;
    const width = (w: number) => Number(/,w_(\d+)\//.exec(imageLoader({ src, width: w }))![1]);
    expect(imageLoader({ src, width: 640 })).toBe(`https://res.cloudinary.com/${manifest.cloud}/image/upload/f_auto,q_auto,c_limit,w_640/medireach-portfolio/demo/kanti-clinic/cover.jpg`);
    expect(width(16)).toBe(128);
    expect(width(750)).toBe(960);
    expect(width(3840)).toBe(1920);
    // Every width next/image asks for (deviceSizes + imageSizes) lands on IMG_WIDTHS.
    for (const w of [16, 32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920, 2048, 3840]) expect(IMG_WIDTHS).toContain(width(w));
    const script = readFileSync("scripts/upload-demo-photos.mjs", "utf8");
    expect(/const WIDTHS = \[([\d, ]+)\]/.exec(script)?.[1]).toBe(IMG_WIDTHS.join(", "));
  });
});
