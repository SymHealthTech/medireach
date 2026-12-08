import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync } from "node:fs";
import { DEMO_DOCTORS, DEMO_PUBLIC_DOCTORS } from "@/fixtures/demo-doctors";
import { demoDoctorForm, demoEditorOptions } from "@/fixtures/demo-doctors/dashboard";
import { SAMPLE_PUBLIC_DOCTORS } from "@/fixtures/sample-public";
import { RESERVED_SUBDOMAINS, SAMPLE_SUBDOMAINS } from "@/config/reserved";
import { SEED_TEMPLATE_SLOTS } from "@/data/masters";
import { DOCTOR_TEMPLATE_KEYS } from "@/lib/constants";
import { sectionSchemas } from "@/lib/doctors/form";
import { homeGallery } from "@/lib/home-gallery";
import { isUploadedDemoPhoto } from "@/lib/demo-photos";
import { SAMPLE_DESIGNS, doctorDesignAudience, doctorDesignNumber, doctorDesignPeers, doctorDesignPhotoGroup } from "@/lib/sample-designs";
import { DOCTOR_DESIGN_GROUPS } from "@/lib/intake/form";
import { cardProps } from "@/lib/cards/render";
import { designPhotoSlots } from "@/templates/design-photos";
import { registry, resolveCardTemplate, resolvePortfolioTemplate } from "@/templates/registry";
import { PHOTO_SETS } from "@/templates/shared/specialty-photos";
import { AGE_STAGES, CARE_JOURNEY, CARE_ORDER, careGroup, FIRST_AID } from "@/templates/shared/dental";
import CoralPortfolio from "@/templates/portfolio/t10";
import CardT10 from "@/templates/card/t10";
import type { PublicDoctor } from "@/templates/types";

const demo = DEMO_PUBLIC_DOCTORS["tanvi-kamat"]!;
const NMC = /before and after|before\/after|testimonial|rating|best\b/i;
// next/image URL-encodes paths in srcsets; decode slashes so tests can look for plain paths.
const render = (d: PublicDoctor) =>
  renderToStaticMarkup(createElement(CoralPortfolio, { doctor: d, seo: { heading: createElement("h1", null, d.fullName), intro: "INTRO" } })).replace(/%2F/gi, "/");
const esc = (s: string) => s.replace(/'/g, "&#x27;");

describe("doctor slot t10: Coral (dentists' design 2)", () => {
  it("is a doctor slot, ready to be marked in the database", () => {
    expect(DOCTOR_TEMPLATE_KEYS).toContain("t10");
    expect(SEED_TEMPLATE_SLOTS.portfolio[9]).toBe("Coral");
    expect(registry.portfolio.t10).toBe(CoralPortfolio);
    expect(registry.card.t10).toBe(CardT10);
    expect(resolvePortfolioTemplate("t10", { portfolio: ["classic"] })).toBe(registry.portfolio.classic);
    expect(resolveCardTemplate("t10", { portfolio: ["classic"] })).toBe(registry.card.classic);
    expect(resolvePortfolioTemplate("t10", { portfolio: ["classic", "t10"] })).toBe(CoralPortfolio);
    expect(sectionSchemas.templates.parse({ portfolioTemplateId: "t10", designPhotos: [] }).portfolioTemplateId).toBe("t10");
  });

  it("is listed for dentists as their Design 2", () => {
    const coral = SAMPLE_DESIGNS.find((d) => d.key === "t10")!;
    expect(coral).toMatchObject({ name: "Coral", ready: true, sample: "tanvi-kamat", categories: ["dentist"] });
    expect(doctorDesignNumber(coral)).toBe(2);
    expect(doctorDesignAudience(coral)).toBe("Dentist");
    expect(doctorDesignPeers(coral).map((d) => d.key)).toEqual(["t9", "t10", "t11"]);
    expect(doctorDesignPhotoGroup("t10", "heart")).toBe("dental");
    const dental = DOCTOR_DESIGN_GROUPS.find((g) => g.value === "dentist")!;
    expect(dental.designs[1]).toMatchObject({ value: "t10", label: "Design 2", sub: "Coral", ready: true, sampleHref: "/sample/tanvi-kamat?design=t10" });
    const tile = homeGallery().doctor.find((d) => d.value === "t10")!;
    expect(tile).toMatchObject({ n: 2, audience: "Dentist", name: "Coral", demoHref: "/sample/tanvi-kamat?design=t10" });
  });

  it("shows the doctor's portrait in the mirror and the dental photos", () => {
    const html = render({ ...demo, primarySpecialty: { slug: "cardiologist", name: "Cardiologist", plural: "Cardiologists" } });
    for (const p of [...PHOTO_SETS.dental.hero.slice(0, 4), PHOTO_SETS.dental.band, PHOTO_SETS.dental.side, PHOTO_SETS.dental.feature]) expect(html).toContain(p.src);
    expect(html).toContain("tanvi-kamat/portrait-square.jpg");
    const slots = designPhotoSlots("doctor", "t10", "dental");
    expect(slots.map((s) => s.key)).toEqual(["hero-1", "hero-2", "hero-3", "hero-4", "band", "side", "feature"]);
    for (const s of slots) expect(existsSync(`public${s.src}`), s.src).toBe(true);
    const own = render({ ...demo, designPhotos: { "hero-2": "/own-hero.jpg", band: "/own-band.jpg" } });
    expect(own).toContain("/own-hero.jpg");
    expect(own).toContain("/own-band.jpg");
    expect(own).not.toContain(PHOTO_SETS.dental.band.src);
    // No portrait: the mirror shows the initials.
    expect(render({ ...demo, photo: undefined })).toContain(">TK<");
  });

  it("renders the demo with every section, and hides empty ones", () => {
    const html = render(demo);
    for (const id of ["about", "ages", "concerns", "treatments", "first-aid", "credentials", "clinics", "appointment", "beyond", "gallery", "faq"]) expect(html, id).toContain(`id="${id}"`);
    // Every condition, treatment, clinic, age and first-aid card is in the page, also those a tab hides.
    for (const c of demo.conditionsTreated) expect(html).toContain(c);
    for (const s of demo.services) expect(html).toContain(esc(s.name));
    for (const c of demo.clinics) expect(html).toContain(c.fullAddress);
    for (const a of AGE_STAGES) expect(html).toContain(esc(a.title));
    for (const f of FIRST_AID) expect(html).toContain(esc(f.title));
    for (const s of CARE_JOURNEY.align.steps) expect(html).toContain(esc(s));
    for (const q of demo.qualifications) expect(html).toContain(q.institute);
    for (const label of ["Treatments", "Ages", "What happened", "Clinics"]) expect(html).toContain(`aria-label="${label}"`);
    // Treatments in the order of their kind: check-ups before braces.
    expect(html.indexOf(">Dental check-up and cleaning<")).toBeLessThan(html.indexOf(">Braces (metal and tooth-coloured)<"));
    // One treatment, one clinic: no list and no clinic tabs.
    const single = render({ ...demo, services: demo.services.slice(0, 1), clinics: demo.clinics.slice(0, 1) });
    expect(single).not.toContain('aria-label="Treatments"');
    expect(single).not.toContain('aria-label="Clinics"');
    const bare = render({ ...demo, services: [], conditionsTreated: [], gallery: [], awards: [], memberships: [], publications: [], qualifications: [], interests: [], interestsPhoto: undefined, interestsStory: undefined, registration: { ...demo.registration, council: undefined } });
    for (const id of ["concerns", "treatments", "credentials", "beyond", "gallery"]) expect(bare, id).not.toContain(`id="${id}"`);
    for (const id of ["ages", "first-aid"]) expect(bare, id).toContain(`id="${id}"`);
    expect(html).not.toMatch(NMC);
  });

  it("has general dental care content for every kind of treatment", () => {
    for (const g of CARE_ORDER) expect(CARE_JOURNEY[g].steps.length, g).toBeGreaterThanOrEqual(3);
    expect(careGroup("Braces (metal and tooth-coloured)")).toBe("align");
    expect(careGroup("Retainers")).toBe("align");
    expect(careGroup("Dentures")).toBe("replace");
    expect(careGroup("Children's dentistry and early orthodontic check")).toBe("kids");
    expect(AGE_STAGES.map((a) => a.key)).toEqual(["baby", "child", "teen", "adult", "senior"]);
    expect(FIRST_AID.find((f) => f.key === "swelling")!.call).toContain("108");
    expect(JSON.stringify([CARE_JOURNEY, AGE_STAGES, FIRST_AID])).not.toMatch(NMC);
  });

  it("has its demo doctor: a dentist, reserved subdomain, uploaded photos, a working dashboard form", () => {
    expect(SAMPLE_PUBLIC_DOCTORS["tanvi-kamat"]).toBe(demo);
    expect(demo.portfolioTemplateId).toBe("t10");
    expect(demo.systemOfMedicine).toBe("dental");
    expect(SAMPLE_SUBDOMAINS[demo.subdomain!]).toBe("tanvi-kamat");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(demo.subdomain);
    expect(demo.registration.number).toMatch(/^DEMO-/);
    for (const url of [demo.photo!.url, demo.interestsPhoto!.url, ...demo.gallery.map((g) => g.url)]) expect(isUploadedDemoPhoto(url), url).toBe(true);
    expect(demoEditorOptions().templates.map((t) => t.key)).toContain("t10");
    const form = demoDoctorForm(DEMO_DOCTORS.find((d) => d.key === "tanvi-kamat")!);
    expect(form.portfolioTemplateId).toBe("t10");
    expect(form.systemOfMedicine).toBe("dental");
    const options = demoEditorOptions();
    expect(options.councils.map((c) => c.id)).toContain(form.registration.councilId);
    for (const id of [form.primarySpecialtyId, ...form.secondarySpecialtyIds]) expect(options.specialties.map((s) => s.id)).toContain(id);
    for (const q of form.qualifications) expect(options.degrees.map((x) => x.id)).toContain(q.degreeId);
  });

  it("has a visiting card in the same colours, for print and phone", () => {
    for (const variant of ["print", "phone"] as const) {
      const html = renderToStaticMarkup(createElement(CardT10, cardProps(demo, variant, "html")));
      expect(html).toContain(demo.fullName);
      expect(html.toLowerCase()).toContain("#0f2f44");
      expect(html.toLowerCase()).toContain("#f2684f");
    }
  });
});
