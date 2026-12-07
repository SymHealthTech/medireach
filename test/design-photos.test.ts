import { describe, expect, it } from "vitest";
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync } from "node:fs";
import { DEMO_PUBLIC_CLINICS } from "@/fixtures/demo-clinics";
import { DEMO_PUBLIC_DOCTORS } from "@/fixtures/demo-doctors";
import { designPhotosSchema, STEPS as DOCTOR_STEPS, sectionPayload as doctorPayload, emptyDoctorForm } from "@/lib/doctors/form";
import { STEPS as SITE_STEPS, sectionPayload as sitePayload, sectionSchemas as siteSchemas, emptyEstablishmentForm } from "@/lib/establishments/form";
import { withTipPhotos } from "@/lib/health-tips";
import { allPhotos, intakePhotosSchema, mergePhotos } from "@/lib/intake/form";
import { DOCTOR_SELF_STEPS, SITE_SELF_STEPS } from "@/lib/self-edit";
import { SAMPLE_DESIGNS } from "@/lib/sample-designs";
import {
  SITE_STOCK,
  designHiddenFields,
  designPhotoMap,
  designPhotoSlots,
  designPhotoSource,
  designShowsTreatments,
  isDesignSlot,
  photoGroupFromSlugs,
  pickAboutPhoto,
  siteStockFor,
  stockHero,
  withDesignPhotos,
} from "@/templates/design-photos";
import { registry } from "@/templates/registry";
import { PHOTO_SETS } from "@/templates/shared/specialty-photos";
import { SITE_DESIGNS, siteDesignByValue } from "@/templates/site-designs";
import type { PortfolioTemplateProps, PublicDoctor, PublicEstablishment, SiteTemplateProps } from "@/templates/types";

const OWN = "https://res.cloudinary.com/demo/image/upload/medireach-portfolio/cover/own-photo.jpg";
const decode = (html: string) => html.replace(/%2F/gi, "/").replace(/%3A/gi, ":");

const renderSite = (Site: ComponentType<SiteTemplateProps>, s: PublicEstablishment) =>
  decode(renderToStaticMarkup(createElement(Site, { site: s, seo: { heading: createElement("h1", null, s.name), intro: "INTRO", quickFacts: null } })));
const renderDoctor = (Page: ComponentType<PortfolioTemplateProps>, d: PublicDoctor) =>
  decode(renderToStaticMarkup(createElement(Page, { doctor: d, seo: { heading: createElement("h1", null, d.fullName), intro: "INTRO" } })));

describe("design stock photos", () => {
  it("lists the photos of every built clinic and hospital design, and the files exist", () => {
    for (const kind of ["clinic", "hospital"] as const) {
      for (const d of SITE_DESIGNS[kind].filter((x) => x.ready)) {
        const slots = designPhotoSlots(kind, d.value);
        expect(slots.length, d.value).toBeGreaterThanOrEqual(3);
        expect(slots.some((s) => s.key === "hero-1"), d.value).toBe(true);
        for (const s of slots) expect(existsSync(`public${s.src}`), s.src).toBe(true);
      }
    }
    // Every stock entry belongs to a built design.
    for (const value of Object.keys(SITE_STOCK)) expect(siteDesignByValue("clinic", value) ?? siteDesignByValue("hospital", value), value).toBeTruthy();
  });

  it("gives single-specialty hospitals their type's slideshow, in the forms and on the website", () => {
    for (const d of SITE_DESIGNS.hospital.filter((x) => x.ready)) {
      const own = designPhotoSlots("hospital", d.value);
      const maternity = designPhotoSlots("hospital", d.value, "women");
      expect(maternity[0]!.src, d.value).toBe(PHOTO_SETS.women.hero[0]!.src);
      // The design's own hospital photo stays in the slideshow, and the about photo is the design's.
      expect(maternity.filter((s) => s.key.startsWith("hero-")).map((s) => s.src)).toContain(own[0]!.src);
      expect(maternity.find((s) => s.key === "about")?.src).toBe(own.find((s) => s.key === "about")?.src);
      expect(siteStockFor(d.value, "women").hero[0]!.src).toBe(PHOTO_SETS.women.hero[0]!.src);
      for (const s of maternity) expect(isDesignSlot("hospital", d.value, s.key), s.key).toBe(true);
    }
    // Clinic designs keep their own photos whatever is passed.
    expect(designPhotoSlots("clinic", "bright-care", "women")[0]!.src).toBe(SITE_STOCK["bright-care"]!.hero[0]!.src);
    expect(siteStockFor("bright-care", "women")).toBe(SITE_STOCK["bright-care"]);
    expect(designPhotoSource("hospital", "prime-care", "women")).toEqual({ label: "Women's health", matched: true });
    expect(designPhotoSource("hospital", "prime-care")).toBeUndefined();
    expect(designPhotoSource("doctor", "t3", "neuro")).toEqual({ label: "Brain and nerves", matched: true });
    expect(designPhotoSource("doctor", "t3")).toEqual({ label: "General clinic", matched: false });
    expect(designPhotoSource("clinic", "bright-care")).toBeUndefined();
  });

  it("renders a maternity hospital with mothers and babies in the slideshow", () => {
    const site = DEMO_PUBLIC_CLINICS["vatsalya-hospital"]!;
    expect(site.category?.slug).toBe("maternity-hospital");
    const Site = registry.hospital[site.siteTemplateId as keyof typeof registry.hospital];
    // Without its own main photo, the first slide (the one rendered on the server) is the specialty's.
    expect(renderSite(Site, { ...site, coverPhoto: undefined })).toContain(PHOTO_SETS.women.hero[0]!.src);
    // A multi-speciality hospital keeps the design's own slideshow.
    const general = DEMO_PUBLIC_CLINICS["jeevandeep-hospital"]!;
    const generalHtml = renderSite(registry.hospital[general.siteTemplateId as keyof typeof registry.hospital], { ...general, coverPhoto: undefined });
    expect(generalHtml).not.toContain("/templates/specialty/");
    expect(generalHtml).toContain(SITE_STOCK["prime-care"]!.hero[0]!.src);
  });

  it("lists every doctor design's photos from the specialty set, and the files exist", () => {
    for (const d of SAMPLE_DESIGNS.filter((x) => x.ready)) {
      const slots = designPhotoSlots("doctor", d.key, "skin");
      expect(slots.filter((s) => s.key.startsWith("hero-"))).toHaveLength(4);
      expect(slots[0]!.src).toBe(PHOTO_SETS.skin.hero[0]!.src);
      for (const s of designPhotoSlots("doctor", d.key)) expect(existsSync(`public${s.src}`), s.src).toBe(true);
    }
    // Specialty Pro shows no services photo.
    expect(designPhotoSlots("doctor", "t5").map((s) => s.key)).not.toContain("feature");
    // Design 1 without a specialty set uses its own photos.
    expect(designPhotoSlots("doctor", "classic")[0]!.src).toContain("/templates/serene-care/");
    expect(photoGroupFromSlugs(["dermatologist"])).toBe("skin");
    expect(photoGroupFromSlugs([], "ayurveda")).toBe("ayurveda");
    expect(designPhotoSlots("doctor", "")).toEqual([]);
    expect(designPhotoSlots("clinic", "not-a-design")).toEqual([]);
  });

  it("swaps in own photos only where they were replaced", () => {
    const hero = stockHero(SITE_STOCK["bright-care"]!.hero, { "hero-2": OWN });
    expect(hero[1]!.src).toBe(OWN);
    expect(hero[0]!.src).toBe(SITE_STOCK["bright-care"]!.hero[0]!.src);
    const about = SITE_STOCK["bright-care"]!.about!;
    expect(pickAboutPhoto("about", undefined, undefined, about).url).toBe(about.src);
    expect(pickAboutPhoto("about", undefined, { url: "g.jpg", alt: "Gallery" }, about).url).toBe("g.jpg");
    expect(pickAboutPhoto("about", { about: OWN }, { url: "g.jpg", alt: "Gallery" }, about).url).toBe(OWN);
    const photos = withDesignPhotos(PHOTO_SETS.general, { "hero-1": OWN, band: OWN });
    expect(photos.hero[0]!.src).toBe(OWN);
    expect(photos.band.src).toBe(OWN);
    expect(photos.side).toEqual(PHOTO_SETS.general.side);
    expect(designPhotoMap([{ design: "t2", slot: "band", url: OWN }, { design: "t3", slot: "band", url: "x" }], "t2")).toEqual({ band: OWN });
  });

  it("renders a clinic's own photos in place of the design's", () => {
    const site = DEMO_PUBLIC_CLINICS["sanjeevani-clinic"]!;
    const Site = registry.clinic[site.siteTemplateId as keyof typeof registry.clinic];
    const stockHtml = renderSite(Site, site);
    expect(stockHtml).toContain("/templates/bright-care/family.jpg");
    const html = renderSite(Site, { ...site, designPhotos: { band: OWN, "hero-1": OWN } });
    expect(html).toContain("own-photo.jpg");
    expect(html).not.toContain("/templates/bright-care/family.jpg");
  });

  it("renders a doctor's own photos in place of the design's", () => {
    const doctor = DEMO_PUBLIC_DOCTORS["arnav-deshpande"]!;
    const Page = registry.portfolio.t2;
    const html = renderDoctor(Page, { ...doctor, designPhotos: { "hero-1": OWN, "hero-2": OWN, "hero-3": OWN, "hero-4": OWN, band: OWN, side: OWN, feature: OWN } });
    expect(html).toContain("own-photo.jpg");
    for (const p of [...PHOTO_SETS.general.hero, PHOTO_SETS.general.band, PHOTO_SETS.general.side, PHOTO_SETS.general.feature]) expect(html).not.toContain(p.src);
  });

  it("puts own health tip photos on the tips", () => {
    const tip = { slug: "a", title: "A", excerpt: "", paragraphs: [], cover: { url: "/x.jpg", alt: "x" }, topic: "", readMinutes: 1 };
    expect(withTipPhotos([tip], { "tip-a": OWN })[0]!.cover.url).toBe(OWN);
    expect(withTipPhotos([tip], {})[0]!.cover.url).toBe("/x.jpg");
  });
});

describe("what a design changes in the forms", () => {
  it("hides fields a design doesn't show and decides on treatments", () => {
    expect(designHiddenFields("doctor", "t2")).toContain("publications");
    expect(designHiddenFields("doctor", "t3")).toEqual([]);
    expect(designShowsTreatments("clinic", "bright-care")).toBe(false);
    expect(designShowsTreatments("clinic", "radiance")).toBe(true);
    expect(designShowsTreatments("hospital", "prime-care")).toBe(true);
    expect(designShowsTreatments("clinic", "")).toBeUndefined();
  });

  it("keeps only real slots of real designs, one photo per slot", () => {
    const p = (design: string, slot: string, n = "1") => ({ design, slot, publicId: `x${n}`, url: `https://res.cloudinary.com/demo/${n}.jpg` });
    const parsed = designPhotosSchema("clinic", "hospital").parse([p("bright-care", "band"), p("bright-care", "band", "2"), p("bright-care", "nope"), p("prime-care", "hero-1"), p("t2", "band")]);
    expect(parsed.map((x) => `${x.design}:${x.slot}`)).toEqual(["bright-care:band", "prime-care:hero-1"]);
    expect(isDesignSlot("doctor", "tips", "tip-healthy-sleep")).toBe(true);
    expect(isDesignSlot("clinic", "tips", "tip-healthy-sleep")).toBe(false);
    expect(() => designPhotosSchema("doctor").parse([{ ...p("t2", "band"), url: "https://evil.example/x.jpg" }])).toThrow();
  });

  it("saves design photos with the design step, which comes first everywhere", () => {
    const doctor = { ...emptyDoctorForm(), portfolioTemplateId: "t3", designPhotos: [{ design: "t3", slot: "band", publicId: "p", url: OWN }] };
    expect(doctorPayload("templates", doctor)).toMatchObject({ portfolioTemplateId: "t3", designPhotos: doctor.designPhotos });
    const site = { ...emptyEstablishmentForm("clinic"), siteTemplateId: "t2", designPhotos: [{ design: "bright-care", slot: "band", publicId: "p", url: OWN }] };
    expect(siteSchemas.design.parse(sitePayload("design", site))).toMatchObject({ designPhotos: site.designPhotos });
    expect(DOCTOR_STEPS[0]!.key).toBe("templates");
    expect(SITE_STEPS[0]!.key).toBe("design");
    expect(DOCTOR_SELF_STEPS[0]).toBe("templates");
    expect(SITE_SELF_STEPS[0]).toBe("design");
  });

  it("keeps the Get started form's design photos (and photo descriptions)", () => {
    const own = { design: "radiance", slot: "hero-1", publicId: "medireach-portfolio/intake/a", url: "https://res.cloudinary.com/demo/a.jpg" };
    const parsed = intakePhotosSchema("clinic").parse({ gallery: [{ publicId: "g", url: "https://res.cloudinary.com/demo/g.jpg", caption: "Peel", description: "A gentle peel." }], design: [own, { ...own, slot: "bogus" }] });
    expect(parsed.design).toEqual([own]);
    expect(parsed.gallery[0]!.description).toBe("A gentle peel.");
    expect(allPhotos({ ...parsed, gallery: parsed.gallery }).map((x) => x.publicId)).toContain(own.publicId);
    const merged = mergePhotos({ gallery: [], viaWhatsapp: false, design: [own] }, { gallery: [], viaWhatsapp: false, design: [{ ...own, publicId: "old" }] }, 8);
    expect(merged.design).toEqual([own]);
  });
});
