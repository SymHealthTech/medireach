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
import { formatSlots, slotsForDay } from "@/lib/timings";
import { designPhotoSlots } from "@/templates/design-photos";
import { registry, resolveCardTemplate, resolvePortfolioTemplate } from "@/templates/registry";
import { PHOTO_SETS } from "@/templates/shared/specialty-photos";
import { CARE_JOURNEY, careGroup, FIRST_VISIT, MYTHS, REPLACE_OPTIONS, REPLACE_ROWS } from "@/templates/shared/dental";
import MintPortfolio from "@/templates/portfolio/t11";
import CardT11 from "@/templates/card/t11";
import type { PublicDoctor } from "@/templates/types";

const demo = DEMO_PUBLIC_DOCTORS["rohan-mehendale"]!;
const NMC = /before and after|before\/after|testimonial|rating|best\b/i;
// next/image URL-encodes paths in srcsets; decode slashes so tests can look for plain paths.
const render = (d: PublicDoctor) =>
  renderToStaticMarkup(createElement(MintPortfolio, { doctor: d, seo: { heading: createElement("h1", null, d.fullName), intro: "INTRO" } })).replace(/%2F/gi, "/");
const esc = (s: string) => s.replace(/'/g, "&#x27;");

describe("doctor slot t11: Mint (dentists' design 3)", () => {
  it("is a doctor slot, ready to be marked in the database", () => {
    expect(DOCTOR_TEMPLATE_KEYS).toContain("t11");
    expect(SEED_TEMPLATE_SLOTS.portfolio[10]).toBe("Mint");
    expect(registry.portfolio.t11).toBe(MintPortfolio);
    expect(registry.card.t11).toBe(CardT11);
    expect(resolvePortfolioTemplate("t11", { portfolio: ["classic"] })).toBe(registry.portfolio.classic);
    expect(resolveCardTemplate("t11", { portfolio: ["classic"] })).toBe(registry.card.classic);
    expect(resolvePortfolioTemplate("t11", { portfolio: ["classic", "t11"] })).toBe(MintPortfolio);
    expect(sectionSchemas.templates.parse({ portfolioTemplateId: "t11", designPhotos: [] }).portfolioTemplateId).toBe("t11");
  });

  it("is listed for dentists as their Design 3, which fills the category", () => {
    const mint = SAMPLE_DESIGNS.find((d) => d.key === "t11")!;
    expect(mint).toMatchObject({ name: "Mint", ready: true, sample: "rohan-mehendale", categories: ["dentist"] });
    expect(doctorDesignNumber(mint)).toBe(3);
    expect(doctorDesignAudience(mint)).toBe("Dentist");
    expect(doctorDesignPeers(mint).map((d) => d.key)).toEqual(["t9", "t10", "t11"]);
    expect(doctorDesignPhotoGroup("t11", "heart")).toBe("dental");
    const dental = DOCTOR_DESIGN_GROUPS.find((g) => g.value === "dentist")!;
    expect(dental.designs[2]).toMatchObject({ value: "t11", label: "Design 3", sub: "Mint", ready: true, sampleHref: "/sample/rohan-mehendale?design=t11" });
    expect(dental.designs.every((x) => x.ready)).toBe(true);
    const tile = homeGallery().doctor.find((d) => d.value === "t11")!;
    expect(tile).toMatchObject({ n: 3, audience: "Dentist", name: "Mint", demoHref: "/sample/rohan-mehendale?design=t11" });
  });

  it("shows the doctor's portrait in the arch and the dental photos", () => {
    const html = render({ ...demo, primarySpecialty: { slug: "cardiologist", name: "Cardiologist", plural: "Cardiologists" } });
    for (const p of [...PHOTO_SETS.dental.hero.slice(0, 4), PHOTO_SETS.dental.band, PHOTO_SETS.dental.side, PHOTO_SETS.dental.feature]) expect(html).toContain(p.src);
    expect(html).toContain("rohan-mehendale/portrait-square.jpg");
    const slots = designPhotoSlots("doctor", "t11", "dental");
    expect(slots.map((s) => s.key)).toEqual(["hero-1", "hero-2", "hero-3", "hero-4", "band", "side", "feature"]);
    for (const s of slots) expect(existsSync(`public${s.src}`), s.src).toBe(true);
    const own = render({ ...demo, designPhotos: { "hero-3": "/own-hero.jpg", feature: "/own-feature.jpg" } });
    expect(own).toContain("/own-hero.jpg");
    expect(own).toContain("/own-feature.jpg");
    expect(own).not.toContain(PHOTO_SETS.dental.feature.src);
    // No portrait: the arch shows the initials.
    expect(render({ ...demo, photo: undefined })).toContain(">RM<");
  });

  it("renders the demo with every section, and hides empty ones", () => {
    const html = render(demo);
    for (const id of ["about", "first-visit", "concerns", "treatments", "myths", "credentials", "clinics", "appointment", "beyond", "gallery", "faq"]) expect(html, id).toContain(`id="${id}"`);
    // Every condition, treatment, clinic, visit step and myth is in the page, also those a filter or a card face hides.
    for (const c of demo.conditionsTreated) expect(html).toContain(c);
    for (const s of demo.services) expect(html).toContain(esc(s.name));
    for (const c of demo.clinics) expect(html).toContain(c.fullAddress);
    for (const s of FIRST_VISIT) expect(html).toContain(esc(s.title));
    for (const m of MYTHS) expect(html).toContain(esc(m.text));
    for (const s of CARE_JOURNEY.replace.steps) expect(html).toContain(esc(s));
    for (const q of demo.qualifications) expect(html).toContain(q.institute);
    // The week as a timetable, with every day's hours in words too.
    expect(html).toContain(`Monday: ${formatSlots(slotsForDay(demo.clinics[0]!.timings, 1))}`);
    expect(html).toContain("Sunday: Closed");
    // A dentist who replaces teeth gets implant, bridge and denture compared; one who does not, does not.
    expect(html).toContain("Implant, bridge and denture compared");
    for (const r of REPLACE_ROWS) for (const o of REPLACE_OPTIONS) expect(html).toContain(esc(r.values[o.key]));
    expect(render({ ...demo, services: demo.services.filter((s) => careGroup(s.name) !== "replace") })).not.toContain("Implant, bridge and denture compared");
    // Treatments in the order of their kind: check-ups before implants.
    expect(html.indexOf(">Dental check-up and cleaning<")).toBeLessThan(html.indexOf(">Dental implants<"));
    const bare = render({ ...demo, services: [], conditionsTreated: [], gallery: [], awards: [], memberships: [], publications: [], qualifications: [], interests: [], interestsPhoto: undefined, interestsStory: undefined, registration: { ...demo.registration, council: undefined } });
    for (const id of ["concerns", "treatments", "credentials", "beyond", "gallery"]) expect(bare, id).not.toContain(`id="${id}"`);
    for (const id of ["first-visit", "myths"]) expect(bare, id).toContain(`id="${id}"`);
    expect(html).not.toMatch(NMC);
  });

  it("has general content that stays within the rules", () => {
    expect(FIRST_VISIT).toHaveLength(6);
    expect(MYTHS.length).toBeGreaterThanOrEqual(6);
    expect(new Set(MYTHS.map((m) => m.verdict))).toEqual(new Set(["myth", "fact", "partly"]));
    for (const r of REPLACE_ROWS) expect(Object.keys(r.values).sort()).toEqual(["bridge", "denture", "implant"]);
    expect(careGroup("Crowns and bridges")).toBe("replace");
    expect(careGroup("Implant-supported dentures")).toBe("replace");
    expect(careGroup("Veneers and smile design")).toBe("smile");
    expect(JSON.stringify([FIRST_VISIT, MYTHS, REPLACE_OPTIONS, REPLACE_ROWS])).not.toMatch(NMC);
  });

  it("has its demo doctor: a dentist, reserved subdomain, uploaded photos, a working dashboard form", () => {
    expect(SAMPLE_PUBLIC_DOCTORS["rohan-mehendale"]).toBe(demo);
    expect(demo.portfolioTemplateId).toBe("t11");
    expect(demo.systemOfMedicine).toBe("dental");
    expect(SAMPLE_SUBDOMAINS[demo.subdomain!]).toBe("rohan-mehendale");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(demo.subdomain);
    expect(demo.registration.number).toMatch(/^DEMO-/);
    for (const url of [demo.photo!.url, demo.interestsPhoto!.url, ...demo.gallery.map((g) => g.url)]) expect(isUploadedDemoPhoto(url), url).toBe(true);
    expect(demoEditorOptions().templates.map((t) => t.key)).toContain("t11");
    const form = demoDoctorForm(DEMO_DOCTORS.find((d) => d.key === "rohan-mehendale")!);
    expect(form.portfolioTemplateId).toBe("t11");
    expect(form.systemOfMedicine).toBe("dental");
    const options = demoEditorOptions();
    expect(options.councils.map((c) => c.id)).toContain(form.registration.councilId);
    for (const id of [form.primarySpecialtyId, ...form.secondarySpecialtyIds]) expect(options.specialties.map((s) => s.id)).toContain(id);
    for (const q of form.qualifications) expect(options.degrees.map((x) => x.id)).toContain(q.degreeId);
  });

  it("has a visiting card in the same colours, for print and phone", () => {
    for (const variant of ["print", "phone"] as const) {
      const html = renderToStaticMarkup(createElement(CardT11, cardProps(demo, variant, "html")));
      expect(html).toContain(demo.fullName);
      expect(html.toLowerCase()).toContain("#0c3326");
      expect(html.toLowerCase()).toContain("#6ee7b7");
    }
  });
});
