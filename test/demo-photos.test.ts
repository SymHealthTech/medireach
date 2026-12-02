import { describe, expect, it } from "vitest";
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
});
