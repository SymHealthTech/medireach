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
import BlushPortfolio from "@/templates/portfolio/t7";
import CardT7 from "@/templates/card/t7";
import type { PublicDoctor } from "@/templates/types";

const demo = DEMO_PUBLIC_DOCTORS["mahek-siddiqui"]!;
// next/image URL-encodes paths in srcsets; decode slashes so tests can look for plain paths.
const render = (d: PublicDoctor) =>
  renderToStaticMarkup(createElement(BlushPortfolio, { doctor: d, seo: { heading: createElement("h1", null, d.fullName), intro: "INTRO" } })).replace(/%2F/gi, "/");

describe("doctor slot t7: Blush (dermatologists' design 2)", () => {
  it("is a doctor slot, ready to be marked in the database", () => {
    expect(SLOT_KEYS.portfolio).toEqual(DOCTOR_TEMPLATE_KEYS);
    expect(DOCTOR_TEMPLATE_KEYS).toContain("t7");
    expect(SEED_TEMPLATE_SLOTS.portfolio[6]).toBe("Blush");
    expect(registry.portfolio.t7).toBe(BlushPortfolio);
    expect(registry.card.t7).toBe(CardT7);
    expect(resolvePortfolioTemplate("t7", { portfolio: ["classic"] })).toBe(registry.portfolio.classic);
    expect(resolveCardTemplate("t7", { portfolio: ["classic"] })).toBe(registry.card.classic);
    expect(resolvePortfolioTemplate("t7", { portfolio: ["classic", "t7"] })).toBe(BlushPortfolio);
    expect(sectionSchemas.templates.parse({ portfolioTemplateId: "t7", designPhotos: [] }).portfolioTemplateId).toBe("t7");
  });

  it("is listed for dermatologists as their Design 2, after Lumen", () => {
    const blush = SAMPLE_DESIGNS.find((d) => d.key === "t7")!;
    expect(blush).toMatchObject({ name: "Blush", ready: true, sample: "mahek-siddiqui", categories: ["dermatologist"] });
    expect(doctorDesignNumber(blush)).toBe(2);
    expect(doctorDesignAudience(blush)).toBe("Dermatologist");
    expect(doctorDesignPeers(blush).map((d) => d.key)).toEqual(["t6", "t7", "t8"]);
    expect(doctorDesignPhotoGroup("t7", "heart")).toBe("skin");
    const skin = DOCTOR_DESIGN_GROUPS.find((g) => g.value === "dermatologist")!;
    expect(skin.designs.slice(0, 2)).toMatchObject([
      { value: "t6", label: "Design 1", sub: "Lumen", ready: true },
      { value: "t7", label: "Design 2", sub: "Blush", ready: true, sampleHref: "/sample/mahek-siddiqui?design=t7" },
    ]);
    const tile = homeGallery().doctor.find((d) => d.value === "t7")!;
    expect(tile).toMatchObject({ n: 2, audience: "Dermatologist", name: "Blush", demoHref: "/sample/mahek-siddiqui?design=t7" });
  });

  it("puts the skin photos behind the hero and the doctor's portrait in front", () => {
    const html = render({ ...demo, primarySpecialty: { slug: "cardiologist", name: "Cardiologist", plural: "Cardiologists" } });
    // The first background photo is in the page; the others load after it.
    for (const p of [PHOTO_SETS.skin.hero[0]!, PHOTO_SETS.skin.band, PHOTO_SETS.skin.side, PHOTO_SETS.skin.feature]) expect(html).toContain(p.src);
    expect(html).toContain("mahek-siddiqui/portrait-square.jpg");
    const slots = designPhotoSlots("doctor", "t7", "skin");
    expect(slots.map((s) => s.key)).toEqual(["hero-1", "hero-2", "hero-3", "hero-4", "band", "side", "feature"]);
    for (const s of slots) expect(existsSync(`public${s.src}`), s.src).toBe(true);
    const own = render({ ...demo, designPhotos: { "hero-1": "/own-hero.jpg" } });
    expect(own).toContain("/own-hero.jpg");
    expect(own).not.toContain(PHOTO_SETS.skin.hero[0]!.src);
    // No portrait: the arch shows the initials.
    expect(render({ ...demo, photo: undefined })).toContain(">MS<");
  });

  it("renders the demo with every section, and hides empty ones", () => {
    const html = render(demo);
    for (const id of ["about", "concerns", "treatments", "credentials", "clinics", "appointment", "beyond", "gallery", "faq"]) expect(html, id).toContain(`id="${id}"`);
    // Every condition and both clinics are in the page, also the ones a filter or tab hides.
    for (const c of demo.conditionsTreated) expect(html).toContain(c);
    for (const c of demo.clinics) expect(html).toContain(c.fullAddress);
    expect(html).toContain('role="tab"');
    // One clinic: no tabs.
    expect(render({ ...demo, clinics: demo.clinics.slice(0, 1) })).not.toContain('role="tab"');
    const bare = render({ ...demo, services: [], conditionsTreated: [], gallery: [], awards: [], memberships: [], publications: [], qualifications: [], interests: [], interestsPhoto: undefined, interestsStory: undefined });
    for (const id of ["concerns", "treatments", "credentials", "beyond", "gallery"]) expect(bare, id).not.toContain(`id="${id}"`);
    expect(html).not.toMatch(/before and after|before\/after|testimonial|rating|best\b/i);
  });

  it("has its demo doctor: reserved subdomain, uploaded photos, a working dashboard form", () => {
    expect(SAMPLE_PUBLIC_DOCTORS["mahek-siddiqui"]).toBe(demo);
    expect(demo.portfolioTemplateId).toBe("t7");
    expect(SAMPLE_SUBDOMAINS[demo.subdomain!]).toBe("mahek-siddiqui");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(demo.subdomain);
    expect(demo.registration.number).toMatch(/^DEMO-/);
    for (const url of [demo.photo!.url, demo.interestsPhoto!.url, ...demo.gallery.map((g) => g.url)]) expect(isUploadedDemoPhoto(url), url).toBe(true);
    expect(demoEditorOptions().templates.map((t) => t.key)).toContain("t7");
    expect(demoDoctorForm(DEMO_DOCTORS.find((d) => d.key === "mahek-siddiqui")!).portfolioTemplateId).toBe("t7");
  });

  it("has a visiting card in the same colours, for print and phone", () => {
    for (const variant of ["print", "phone"] as const) {
      const html = renderToStaticMarkup(createElement(CardT7, cardProps(demo, variant, "html")));
      expect(html).toContain(demo.fullName);
      expect(html.toLowerCase()).toContain("#3f1020");
      expect(html.toLowerCase()).toContain("#c2334d");
    }
  });
});
