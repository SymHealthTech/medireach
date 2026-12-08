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
import { SAMPLE_DESIGNS, doctorDesignAudience, doctorDesignNumber, doctorDesignPeers } from "@/lib/sample-designs";
import { cardProps } from "@/lib/cards/render";
import { designPhotoSlots } from "@/templates/design-photos";
import { registry, resolveCardTemplate, resolvePortfolioTemplate } from "@/templates/registry";
import { PHOTO_SETS } from "@/templates/shared/specialty-photos";
import LumenPortfolio from "@/templates/portfolio/t6";
import CardT6 from "@/templates/card/t6";
import { concernArea } from "@/templates/shared/skin-concerns";
import type { PublicDoctor } from "@/templates/types";

const demo = DEMO_PUBLIC_DOCTORS["neel-khandekar"]!;
// next/image URL-encodes paths in srcsets; decode slashes so tests can look for plain paths.
const render = (d: PublicDoctor) =>
  renderToStaticMarkup(createElement(LumenPortfolio, { doctor: d, seo: { heading: createElement("h1", null, d.fullName), intro: "INTRO" } })).replace(/%2F/gi, "/");

describe("doctor slot t6: Lumen (dermatologists' design 1)", () => {
  it("is a doctor slot of its own, separate from the clinic's t6", () => {
    expect(SLOT_KEYS.portfolio).toEqual(DOCTOR_TEMPLATE_KEYS);
    expect(DOCTOR_TEMPLATE_KEYS).toContain("t6");
    expect(SEED_TEMPLATE_SLOTS.portfolio).toHaveLength(DOCTOR_TEMPLATE_KEYS.length);
    expect(SEED_TEMPLATE_SLOTS.portfolio[5]).toBe("Lumen");
    expect(registry.portfolio.t6).toBe(LumenPortfolio);
    expect(registry.card.t6).toBe(CardT6);
    // Not ready on a database that hasn't marked it: Classic, with the Classic card.
    expect(resolvePortfolioTemplate("t6", { portfolio: ["classic"] })).toBe(registry.portfolio.classic);
    expect(resolveCardTemplate("t6", { portfolio: ["classic"] })).toBe(registry.card.classic);
    expect(resolvePortfolioTemplate("t6", { portfolio: ["classic", "t6"] })).toBe(LumenPortfolio);
    // The doctor forms accept it.
    expect(sectionSchemas.templates.parse({ portfolioTemplateId: "t6", designPhotos: [] }).portfolioTemplateId).toBe("t6");
  });

  it("is listed for dermatologists only, as their Design 1", () => {
    const lumen = SAMPLE_DESIGNS.find((d) => d.key === "t6")!;
    expect(lumen).toMatchObject({ name: "Lumen", ready: true, sample: "neel-khandekar", categories: ["dermatologist"] });
    expect(doctorDesignNumber(lumen)).toBe(1);
    expect(doctorDesignAudience(lumen)).toBe("Dermatologist");
    expect(doctorDesignPeers(lumen).map((d) => d.key)).toEqual(["t6", "t7", "t8"]);
    // The general designs keep their own numbering, and their switcher doesn't show Lumen.
    expect(doctorDesignPeers(SAMPLE_DESIGNS[0]!).map((d) => d.key)).toEqual(["classic", "t2", "t3", "t4", "t5"]);
    expect(doctorDesignAudience(SAMPLE_DESIGNS[0]!)).toBeUndefined();
    const tile = homeGallery().doctor.find((d) => d.value === "t6")!;
    expect(tile).toMatchObject({ n: 1, audience: "Dermatologist", name: "Lumen", demoHref: "/sample/neel-khandekar?design=t6" });
  });

  it("always shows the skin photos, and lists them for replacing", () => {
    const html = render({ ...demo, primarySpecialty: { slug: "cardiologist", name: "Cardiologist", plural: "Cardiologists" } });
    // The first slide is in the page; the others load after it.
    for (const p of [PHOTO_SETS.skin.hero[0]!, PHOTO_SETS.skin.band, PHOTO_SETS.skin.side, PHOTO_SETS.skin.feature]) expect(html).toContain(p.src);
    const slots = designPhotoSlots("doctor", "t6", "skin");
    expect(slots.map((s) => s.key)).toEqual(["hero-1", "hero-2", "hero-3", "hero-4", "band", "side", "feature"]);
    for (const s of slots) expect(existsSync(`public${s.src}`), s.src).toBe(true);
    // The doctor's own photo replaces a stock one.
    const own = render({ ...demo, designPhotos: { "hero-1": "/own-hero.jpg" } });
    expect(own).toContain("/own-hero.jpg");
    expect(own).not.toContain(PHOTO_SETS.skin.hero[0]!.src);
  });

  it("sorts conditions into skin, hair and nails", () => {
    expect(concernArea("Acne")).toBe("skin");
    expect(concernArea("Hair fall")).toBe("hair");
    expect(concernArea("Patchy hair loss (alopecia areata)")).toBe("hair");
    expect(concernArea("Dandruff")).toBe("hair");
    expect(concernArea("Nail fungus")).toBe("nails");
    expect(concernArea("Ingrown toenails")).toBe("nails");
    expect(concernArea("Vitiligo")).toBe("skin");
  });

  it("renders the demo with every section, and hides empty ones", () => {
    const html = render(demo);
    for (const id of ["about", "concerns", "treatments", "credentials", "clinics", "appointment", "beyond", "gallery", "faq"]) expect(html, id).toContain(`id="${id}"`);
    // Every condition is in the page, also the ones a tab hides.
    for (const c of demo.conditionsTreated) expect(html).toContain(c);
    expect(html).toContain("Hair and scalp");
    const bare = render({ ...demo, services: [], conditionsTreated: [], gallery: [], awards: [], memberships: [], publications: [], qualifications: [], interests: [], interestsPhoto: undefined, interestsStory: undefined });
    for (const id of ["concerns", "treatments", "credentials", "beyond", "gallery"]) expect(bare, id).not.toContain(`id="${id}"`);
    // Nothing that NMC rules out.
    expect(html).not.toMatch(/before and after|before\/after|testimonial|rating|best\b/i);
  });

  it("has its demo doctor: reserved subdomain, uploaded photos, a working dashboard form", () => {
    expect(SAMPLE_PUBLIC_DOCTORS["neel-khandekar"]).toBe(demo);
    expect(demo.portfolioTemplateId).toBe("t6");
    expect(SAMPLE_SUBDOMAINS[demo.subdomain!]).toBe("neel-khandekar");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(demo.subdomain);
    expect(demo.registration.number).toMatch(/^DEMO-/);
    for (const url of [demo.photo!.url, demo.interestsPhoto!.url, ...demo.gallery.map((g) => g.url)]) expect(isUploadedDemoPhoto(url), url).toBe(true);
    const options = demoEditorOptions();
    expect(options.templates.map((t) => t.key)).toContain("t6");
    expect(demoDoctorForm(DEMO_DOCTORS.find((d) => d.key === "neel-khandekar")!).portfolioTemplateId).toBe("t6");
  });

  it("has a visiting card in the same colours, for print and phone", () => {
    for (const variant of ["print", "phone"] as const) {
      const html = renderToStaticMarkup(createElement(CardT6, cardProps(demo, variant, "html")));
      expect(html).toContain(demo.fullName);
      expect(html.toLowerCase()).toContain("#231c47");
      expect(html.toLowerCase()).toContain("#5b3fd0");
    }
  });
});
