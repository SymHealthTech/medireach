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
import { ADULT_TEETH, CHILD_TEETH, careGroup, dentalArea, toothName } from "@/templates/shared/dental";
import ZestPortfolio from "@/templates/portfolio/t9";
import CardT9 from "@/templates/card/t9";
import type { PublicDoctor } from "@/templates/types";

const demo = DEMO_PUBLIC_DOCTORS["kabir-sequeira"]!;
// next/image URL-encodes paths in srcsets; decode slashes so tests can look for plain paths.
const render = (d: PublicDoctor) =>
  renderToStaticMarkup(createElement(ZestPortfolio, { doctor: d, seo: { heading: createElement("h1", null, d.fullName), intro: "INTRO" } })).replace(/%2F/gi, "/");

describe("doctor slot t9: Zest (dentists' design 1)", () => {
  it("is a doctor slot, ready to be marked in the database", () => {
    expect(SLOT_KEYS.portfolio).toEqual(DOCTOR_TEMPLATE_KEYS);
    expect(DOCTOR_TEMPLATE_KEYS).toContain("t9");
    expect(SEED_TEMPLATE_SLOTS.portfolio[8]).toBe("Zest");
    expect(registry.portfolio.t9).toBe(ZestPortfolio);
    expect(registry.card.t9).toBe(CardT9);
    expect(resolvePortfolioTemplate("t9", { portfolio: ["classic"] })).toBe(registry.portfolio.classic);
    expect(resolveCardTemplate("t9", { portfolio: ["classic"] })).toBe(registry.card.classic);
    expect(resolvePortfolioTemplate("t9", { portfolio: ["classic", "t9"] })).toBe(ZestPortfolio);
    expect(sectionSchemas.templates.parse({ portfolioTemplateId: "t9", designPhotos: [] }).portfolioTemplateId).toBe("t9");
  });

  it("is listed for dentists as their Design 1", () => {
    const zest = SAMPLE_DESIGNS.find((d) => d.key === "t9")!;
    expect(zest).toMatchObject({ name: "Zest", ready: true, sample: "kabir-sequeira", categories: ["dentist"] });
    expect(doctorDesignNumber(zest)).toBe(1);
    expect(doctorDesignAudience(zest)).toBe("Dentist");
    expect(doctorDesignPeers(zest).map((d) => d.key)).toEqual(["t9", "t10", "t11"]);
    expect(doctorDesignPhotoGroup("t9", "heart")).toBe("dental");
    const dental = DOCTOR_DESIGN_GROUPS.find((g) => g.value === "dentist")!;
    expect(dental.designs[0]).toMatchObject({ value: "t9", label: "Design 1", sub: "Zest", ready: true, sampleHref: "/sample/kabir-sequeira?design=t9" });
    const tile = homeGallery().doctor.find((d) => d.value === "t9")!;
    expect(tile).toMatchObject({ n: 1, audience: "Dentist", name: "Zest", demoHref: "/sample/kabir-sequeira?design=t9" });
  });

  it("shows the doctor's portrait in the hero and the dental photos", () => {
    const html = render({ ...demo, primarySpecialty: { slug: "cardiologist", name: "Cardiologist", plural: "Cardiologists" } });
    for (const p of [...PHOTO_SETS.dental.hero.slice(0, 4), PHOTO_SETS.dental.band, PHOTO_SETS.dental.side, PHOTO_SETS.dental.feature]) expect(html).toContain(p.src);
    expect(html).toContain("kabir-sequeira/portrait-square.jpg");
    const slots = designPhotoSlots("doctor", "t9", "dental");
    expect(slots.map((s) => s.key)).toEqual(["hero-1", "hero-2", "hero-3", "hero-4", "band", "side", "feature"]);
    for (const s of slots) expect(existsSync(`public${s.src}`), s.src).toBe(true);
    const own = render({ ...demo, designPhotos: { "hero-1": "/own-hero.jpg" } });
    expect(own).toContain("/own-hero.jpg");
    expect(own).not.toContain(PHOTO_SETS.dental.hero[0]!.src);
    // No portrait: the panels show the initials.
    expect(render({ ...demo, photo: undefined })).toContain(">KS<");
  });

  it("renders the demo with every section, and hides empty ones", () => {
    const html = render(demo);
    for (const id of ["about", "teeth", "concerns", "treatments", "care", "credentials", "clinics", "appointment", "beyond", "gallery", "faq"]) expect(html, id).toContain(`id="${id}"`);
    // Every condition, treatment and clinic is in the page, also those a tab hides.
    for (const c of demo.conditionsTreated) expect(html).toContain(c);
    for (const s of demo.services) expect(html).toContain(s.name.replace(/'/g, "&#x27;"));
    for (const c of demo.clinics) expect(html).toContain(c.fullAddress);
    expect(html).toContain('aria-label="Kinds of treatment"');
    for (const z of ["teeth", "gums", "bite", "mouth"]) expect(html).toContain(`data-zone="${z}"`);
    expect(html).toContain("Inside a back tooth");
    expect(html).toContain('aria-label="Kinds of teeth"');
    expect(html).toContain("Start brushing");
    // One kind of treatment: no tabs.
    expect(render({ ...demo, services: demo.services.slice(3, 4) })).not.toContain('role="tab"');
    const bare = render({ ...demo, services: [], conditionsTreated: [], gallery: [], awards: [], memberships: [], publications: [], qualifications: [], interests: [], interestsPhoto: undefined, interestsStory: undefined });
    for (const id of ["concerns", "treatments", "credentials", "beyond", "gallery"]) expect(bare, id).not.toContain(`id="${id}"`);
    expect(bare).toContain('id="teeth"');
    expect(html).not.toMatch(/before and after|before\/after|testimonial|rating|best\b/i);
  });

  it("groups concerns and treatments, and knows its teeth", () => {
    expect(dentalArea("Bleeding gums")).toBe("gums");
    expect(dentalArea("Crooked teeth")).toBe("bite");
    expect(dentalArea("Mouth ulcers")).toBe("mouth");
    expect(dentalArea("Tooth decay")).toBe("teeth");
    expect(careGroup("Root canal treatment")).toBe("repair");
    expect(careGroup("Children's dentistry")).toBe("kids");
    expect(careGroup("Clear aligners and braces")).toBe("align");
    expect(careGroup("Dental implants")).toBe("replace");
    expect(careGroup("Scaling and polishing")).toBe("check");
    expect(ADULT_TEETH).toHaveLength(32);
    expect(CHILD_TEETH).toHaveLength(20);
    expect(new Set(ADULT_TEETH.map((t) => t[0])).size).toBe(32);
    expect(ADULT_TEETH.filter((t) => t[1] === "wisdom")).toHaveLength(4);
    expect(CHILD_TEETH.filter((t) => t[1] === "milk-molar")).toHaveLength(8);
    expect(toothName(16)).toBe("Upper right first molar");
    expect(toothName(38)).toBe("Lower left third molar (wisdom tooth)");
    expect(toothName(51)).toBe("Upper right central incisor (milk tooth)");
  });

  it("has its demo doctor: a dentist, reserved subdomain, uploaded photos, a working dashboard form", () => {
    expect(SAMPLE_PUBLIC_DOCTORS["kabir-sequeira"]).toBe(demo);
    expect(demo.portfolioTemplateId).toBe("t9");
    expect(demo.systemOfMedicine).toBe("dental");
    expect(SAMPLE_SUBDOMAINS[demo.subdomain!]).toBe("kabir-sequeira");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(demo.subdomain);
    expect(demo.registration.number).toMatch(/^DEMO-/);
    for (const url of [demo.photo!.url, demo.interestsPhoto!.url, ...demo.gallery.map((g) => g.url)]) expect(isUploadedDemoPhoto(url), url).toBe(true);
    expect(demoEditorOptions().templates.map((t) => t.key)).toContain("t9");
    const form = demoDoctorForm(DEMO_DOCTORS.find((d) => d.key === "kabir-sequeira")!);
    expect(form.portfolioTemplateId).toBe("t9");
    expect(form.systemOfMedicine).toBe("dental");
    const options = demoEditorOptions();
    expect(options.councils.map((c) => c.id)).toContain(form.registration.councilId);
    for (const id of [form.primarySpecialtyId, ...form.secondarySpecialtyIds]) expect(options.specialties.map((s) => s.id)).toContain(id);
    for (const q of form.qualifications) expect(options.degrees.map((x) => x.id)).toContain(q.degreeId);
  });

  it("has a visiting card in the same colours, for print and phone", () => {
    for (const variant of ["print", "phone"] as const) {
      const html = renderToStaticMarkup(createElement(CardT9, cardProps(demo, variant, "html")));
      expect(html).toContain(demo.fullName);
      expect(html.toLowerCase()).toContain("#111511");
      expect(html.toLowerCase()).toContain("#c8f04a");
    }
  });
});
