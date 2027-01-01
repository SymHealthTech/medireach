import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync } from "node:fs";
import { DEMO_DOCTORS, DEMO_PUBLIC_DOCTORS } from "@/fixtures/demo-doctors";
import { demoDoctorForm, demoEditorOptions } from "@/fixtures/demo-doctors/dashboard";
import { SAMPLE_PUBLIC_DOCTORS } from "@/fixtures/sample-public";
import { RESERVED_SUBDOMAINS, SAMPLE_SUBDOMAINS } from "@/config/reserved";
import { SEED_TEMPLATE_SLOTS } from "@/data/masters";
import { DOCTOR_TEMPLATE_KEYS, SLOT_KEYS } from "@/lib/constants";
import { sectionSchemas } from "@/lib/doctors/form";
import { homeGallery } from "@/lib/home-gallery";
import { isUploadedDemoPhoto } from "@/lib/demo-photos";
import { SAMPLE_DESIGNS, doctorDesignAudience, doctorDesignNumber, doctorDesignPeers, doctorDesignPhotoGroup } from "@/lib/sample-designs";
import { DOCTOR_DESIGN_GROUPS } from "@/lib/intake/form";
import { cardProps } from "@/lib/cards/render";
import { designPhotoSlots } from "@/templates/design-photos";
import { registry, resolveCardTemplate, resolvePortfolioTemplate } from "@/templates/registry";
import { PHOTO_SETS } from "@/templates/shared/specialty-photos";
import TerraPortfolio from "@/templates/portfolio/t8";
import CardT8 from "@/templates/card/t8";
import type { PublicDoctor } from "@/templates/types";

const demo = DEMO_PUBLIC_DOCTORS["rutvik-mandke"]!;
// next/image URL-encodes paths in srcsets; decode slashes so tests can look for plain paths.
const render = (d: PublicDoctor) =>
  renderToStaticMarkup(createElement(TerraPortfolio, { doctor: d, seo: { heading: createElement("h1", null, d.fullName), intro: "INTRO" } })).replace(/%2F/gi, "/");

describe("doctor slot t8: Terra (dermatologists' design 3)", () => {
  it("is a doctor slot, ready to be marked in the database", () => {
    expect(SLOT_KEYS.portfolio).toEqual(DOCTOR_TEMPLATE_KEYS);
    expect(DOCTOR_TEMPLATE_KEYS).toContain("t8");
    expect(SEED_TEMPLATE_SLOTS.portfolio[7]).toBe("Terra");
    expect(registry.portfolio.t8).toBe(TerraPortfolio);
    expect(registry.card.t8).toBe(CardT8);
    expect(resolvePortfolioTemplate("t8", { portfolio: ["classic"] })).toBe(registry.portfolio.classic);
    expect(resolveCardTemplate("t8", { portfolio: ["classic"] })).toBe(registry.card.classic);
    expect(resolvePortfolioTemplate("t8", { portfolio: ["classic", "t8"] })).toBe(TerraPortfolio);
    expect(sectionSchemas.templates.parse({ portfolioTemplateId: "t8", designPhotos: [] }).portfolioTemplateId).toBe("t8");
  });

  it("is listed for dermatologists as their Design 3, after Lumen and Blush", () => {
    const terra = SAMPLE_DESIGNS.find((d) => d.key === "t8")!;
    expect(terra).toMatchObject({ name: "Terra", ready: true, sample: "rutvik-mandke", categories: ["dermatologist"] });
    expect(doctorDesignNumber(terra)).toBe(3);
    expect(doctorDesignAudience(terra)).toBe("Dermatologist");
    expect(doctorDesignPeers(terra).map((d) => d.key)).toEqual(["t6", "t7", "t8"]);
    expect(doctorDesignPhotoGroup("t8", "heart")).toBe("skin");
    const skin = DOCTOR_DESIGN_GROUPS.find((g) => g.value === "dermatologist")!;
    expect(skin.designs.slice(0, 3)).toMatchObject([
      { value: "t6", label: "Design 1", sub: "Lumen", ready: true },
      { value: "t7", label: "Design 2", sub: "Blush", ready: true },
      { value: "t8", label: "Design 3", sub: "Terra", ready: true, sampleHref: "/sample/rutvik-mandke?design=t8" },
    ]);
    const tile = homeGallery().doctor.find((d) => d.value === "t8")!;
    expect(tile).toMatchObject({ n: 3, audience: "Dermatologist", name: "Terra", demoHref: "/sample/rutvik-mandke?design=t8" });
  });

  it("shows the doctor's portrait beside the hero and the skin photos below it", () => {
    const html = render({ ...demo, primarySpecialty: { slug: "cardiologist", name: "Cardiologist", plural: "Cardiologists" } });
    for (const p of [...PHOTO_SETS.skin.hero.slice(0, 4), PHOTO_SETS.skin.band, PHOTO_SETS.skin.side, PHOTO_SETS.skin.feature]) expect(html).toContain(p.src);
    expect(html).toContain("rutvik-mandke/portrait-square.jpg");
    const slots = designPhotoSlots("doctor", "t8", "skin");
    expect(slots.map((s) => s.key)).toEqual(["hero-1", "hero-2", "hero-3", "hero-4", "band", "side", "feature"]);
    for (const s of slots) expect(existsSync(`public${s.src}`), s.src).toBe(true);
    const own = render({ ...demo, designPhotos: { "hero-1": "/own-hero.jpg" } });
    expect(own).toContain("/own-hero.jpg");
    expect(own).not.toContain(PHOTO_SETS.skin.hero[0]!.src);
    // No portrait: the panels show the initials.
    expect(render({ ...demo, photo: undefined })).toContain(">RM<");
  });

  it("renders the demo with every section, and hides empty ones", () => {
    const html = render(demo);
    for (const id of ["about", "concerns", "treatments", "credentials", "clinics", "appointment", "beyond", "gallery", "faq"]) expect(html, id).toContain(`id="${id}"`);
    // Every condition and both clinics are in the page, also the ones a tab hides; skin, hair and nails each get a drawing.
    for (const c of demo.conditionsTreated) expect(html).toContain(c);
    for (const c of demo.clinics) expect(html).toContain(c.fullAddress);
    expect(html).toContain('role="tab"');
    for (const a of ["skin", "hair", "nails"]) expect(html).toContain(`/templates/specialty/skin/area-${a}.jpg`);
    expect(html).toContain('aria-label="Clinics"');
    // One clinic: no clinic switch. Concerns in one area only: no area tabs.
    expect(render({ ...demo, clinics: demo.clinics.slice(0, 1) })).not.toContain('aria-label="Clinics"');
    expect(render({ ...demo, clinics: demo.clinics.slice(0, 1), conditionsTreated: ["Acne", "Eczema"] })).not.toContain('role="tab"');
    const bare = render({ ...demo, services: [], conditionsTreated: [], gallery: [], awards: [], memberships: [], publications: [], qualifications: [], interests: [], interestsPhoto: undefined, interestsStory: undefined });
    for (const id of ["concerns", "treatments", "credentials", "beyond", "gallery"]) expect(bare, id).not.toContain(`id="${id}"`);
    expect(html).not.toMatch(/before and after|before\/after|testimonial|rating|best\b/i);
  });

  it("has its demo doctor: reserved subdomain, uploaded photos, a working dashboard form", () => {
    expect(SAMPLE_PUBLIC_DOCTORS["rutvik-mandke"]).toBe(demo);
    expect(demo.portfolioTemplateId).toBe("t8");
    expect(SAMPLE_SUBDOMAINS[demo.subdomain!]).toBe("rutvik-mandke");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(demo.subdomain);
    expect(demo.registration.number).toMatch(/^DEMO-/);
    for (const url of [demo.photo!.url, demo.interestsPhoto!.url, ...demo.gallery.map((g) => g.url)]) expect(isUploadedDemoPhoto(url), url).toBe(true);
    expect(demoEditorOptions().templates.map((t) => t.key)).toContain("t8");
    expect(demoDoctorForm(DEMO_DOCTORS.find((d) => d.key === "rutvik-mandke")!).portfolioTemplateId).toBe("t8");
  });

  it("has a visiting card in the same colours, for print and phone", () => {
    for (const variant of ["print", "phone"] as const) {
      const html = renderToStaticMarkup(createElement(CardT8, cardProps(demo, variant, "html")));
      expect(html).toContain(demo.fullName);
      expect(html.toLowerCase()).toContain("#1e1b18");
      expect(html.toLowerCase()).toContain("#b4573a");
    }
  });
});
