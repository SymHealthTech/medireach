import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SAMPLE_SITES } from "@/fixtures/sample-sites";
import { ClassicSite } from "@/templates/site/ClassicSite";
import { intakePhotoSchema } from "@/lib/intake/form";
import { isDetailedPhoto, PHOTO_DESCRIPTION_MAX, photosHaveDetails } from "@/lib/procedures";
import { sectionSchemas } from "@/lib/establishments/form";

describe("photos with details (Treatments and procedures)", () => {
  it("are offered to specialty clinics and every hospital, not to general clinics or doctors", () => {
    expect(photosHaveDetails("clinic", "dental")).toBe(true);
    expect(photosHaveDetails("clinic", "other")).toBe(true);
    expect(photosHaveDetails("hospital")).toBe(true);
    expect(photosHaveDetails("clinic", "general-opd")).toBe(false);
    expect(photosHaveDetails("clinic", "")).toBe(false);
    expect(photosHaveDetails("doctor", "dental")).toBe(false);
  });

  it("need both a name and a description; anything less stays in the gallery", () => {
    expect(isDetailedPhoto({ caption: "Root canal treatment", description: "In one or two visits." })).toBe(true);
    expect(isDetailedPhoto({ caption: "Reception", description: "" })).toBe(false);
    expect(isDetailedPhoto({ caption: " ", description: "Text" })).toBe(false);
    expect(isDetailedPhoto({ caption: "Reception" })).toBe(false);
  });

  it("keep their description through the Get started form and the editor", () => {
    const photo = { publicId: "intake/a", url: "https://res.cloudinary.com/x/image/upload/a.jpg", caption: "ICU", description: "Six beds with monitors." };
    expect(intakePhotoSchema.parse(photo)).toMatchObject({ caption: "ICU", description: "Six beds with monitors." });
    expect(intakePhotoSchema.safeParse({ ...photo, description: "x".repeat(PHOTO_DESCRIPTION_MAX + 1) }).success).toBe(false);
    expect(intakePhotoSchema.safeParse({ ...photo, description: "x".repeat(PHOTO_DESCRIPTION_MAX) }).success).toBe(true); // a few paragraphs fit
    const saved = sectionSchemas.gallery.parse({ gallery: [{ publicId: "g/1", url: "https://res.cloudinary.com/x/image/upload/g1.jpg", caption: "ICU", description: "Six beds." }] });
    expect(saved.gallery[0]).toMatchObject({ caption: "ICU", description: "Six beds." });
  });

  it("show as their own section on specialty clinic and hospital sites (Classic)", () => {
    const site = {
      ...SAMPLE_SITES.dental!,
      procedures: [{ name: "Root canal treatment", description: "In one or two visits.", photo: { url: "https://res.cloudinary.com/x/image/upload/rct.jpg", alt: "Root canal treatment" } }],
    };
    const html = renderToStaticMarkup(createElement(ClassicSite, { site, seo: { heading: createElement("h1", null, site.name), intro: "INTRO", quickFacts: null } }));
    expect(html).toContain('id="procedures"');
    expect(html).toContain("Treatments and procedures");
    expect(html).toContain("Root canal treatment");
    expect(html).toContain("In one or two visits.");
  });
});
