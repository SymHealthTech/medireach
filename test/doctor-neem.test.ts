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
import { SAMPLE_DESIGNS, doctorDesignNumber, doctorDesignPeers, doctorDesignPhotoGroup } from "@/lib/sample-designs";
import { DOCTOR_DESIGN_GROUPS } from "@/lib/intake/form";
import { cardProps } from "@/lib/cards/render";
import { formatSlots, slotsForDay } from "@/lib/timings";
import { designPhotoSlots } from "@/templates/design-photos";
import { registry, resolveCardTemplate, resolvePortfolioTemplate } from "@/templates/registry";
import { PHOTO_SETS } from "@/templates/shared/specialty-photos";
import { ASHTAVIDHA, ayurvedaFaqs, ayurvedaGroup, conditionArea, CONSULT_STEPS, DINACHARYA, DOSHAS, MEDICINE_SAFETY, PANCHAKARMA, RITUS, rituIndex } from "@/templates/shared/ayurveda";
import NeemPortfolio from "@/templates/portfolio/t12";
import CardT12 from "@/templates/card/t12";
import type { PublicDoctor } from "@/templates/types";

const demo = DEMO_PUBLIC_DOCTORS["ketan-abhyankar"]!;
const NMC = /before and after|before\/after|testimonial|rating|best\b|\bcures?\b|no side effects|100% (natural|safe)|guarantee/i;
// next/image URL-encodes paths in srcsets; decode slashes so tests can look for plain paths.
const render = (d: PublicDoctor) =>
  renderToStaticMarkup(createElement(NeemPortfolio, { doctor: d, seo: { heading: createElement("h1", null, d.fullName), intro: "INTRO" } })).replace(/%2F/gi, "/");
const esc = (s: string) => s.replace(/'/g, "&#x27;");

describe("doctor slot t12: Neem (Ayurveda doctors' design 1)", () => {
  it("is a doctor slot, ready to be marked in the database", () => {
    expect(DOCTOR_TEMPLATE_KEYS).toContain("t12");
    expect(SEED_TEMPLATE_SLOTS.portfolio[11]).toBe("Neem");
    expect(registry.portfolio.t12).toBe(NeemPortfolio);
    expect(registry.card.t12).toBe(CardT12);
    expect(resolvePortfolioTemplate("t12", { portfolio: ["classic"] })).toBe(registry.portfolio.classic);
    expect(resolveCardTemplate("t12", { portfolio: ["classic"] })).toBe(registry.card.classic);
    expect(resolvePortfolioTemplate("t12", { portfolio: ["classic", "t12"] })).toBe(NeemPortfolio);
    expect(sectionSchemas.templates.parse({ portfolioTemplateId: "t12", designPhotos: [] }).portfolioTemplateId).toBe("t12");
  });

  it("is listed for Ayurveda doctors as their Design 1", () => {
    const neem = SAMPLE_DESIGNS.find((d) => d.key === "t12")!;
    expect(neem).toMatchObject({ name: "Neem", ready: true, sample: "ketan-abhyankar", categories: ["ayurveda"] });
    expect(doctorDesignNumber(neem)).toBe(1);
    expect(doctorDesignPeers(neem).map((d) => d.key)).toEqual(["t12", "t13", "t14"]);
    expect(doctorDesignPhotoGroup("t12", "heart")).toBe("ayurveda");
    const group = DOCTOR_DESIGN_GROUPS.find((g) => g.value === "ayurveda")!;
    expect(group.designs[0]).toMatchObject({ value: "t12", label: "Design 1", sub: "Neem", ready: true, sampleHref: "/sample/ketan-abhyankar?design=t12" });
    const tile = homeGallery().doctor.find((d) => d.value === "t12")!;
    expect(tile).toMatchObject({ n: 1, name: "Neem", demoHref: "/sample/ketan-abhyankar?design=t12" });
  });

  it("shows the Ayurveda photos behind the hero and the doctor's portrait in the arch", () => {
    const html = render({ ...demo, primarySpecialty: { slug: "cardiologist", name: "Cardiologist", plural: "Cardiologists" } });
    // The first hero photo is in the page; the others load after it (client side).
    for (const p of [PHOTO_SETS.ayurveda.hero[0]!, PHOTO_SETS.ayurveda.band, PHOTO_SETS.ayurveda.side, PHOTO_SETS.ayurveda.feature]) expect(html).toContain(p.src);
    expect(html).toContain("ketan-abhyankar/portrait-square.jpg");
    for (const h of PHOTO_SETS.ayurveda.hero) expect(html).toContain(`Show photo ${PHOTO_SETS.ayurveda.hero.indexOf(h) + 1} of 4: ${h.caption}`);
    const slots = designPhotoSlots("doctor", "t12", "ayurveda");
    expect(slots.map((s) => s.key)).toEqual(["hero-1", "hero-2", "hero-3", "hero-4", "band", "side", "feature"]);
    for (const s of slots) expect(existsSync(`public${s.src}`), s.src).toBe(true);
    const own = render({ ...demo, designPhotos: { "hero-1": "/own-hero.jpg", feature: "/own-feature.jpg" } });
    expect(own).toContain("/own-hero.jpg");
    expect(own).toContain("/own-feature.jpg");
    expect(own).not.toContain(PHOTO_SETS.ayurveda.feature.src);
    // No portrait: the arch shows the initials.
    expect(render({ ...demo, photo: undefined })).toContain(">KA<");
  });

  it("renders the demo with every section, and hides empty ones", () => {
    const html = render(demo);
    for (const id of ["about", "ayurveda", "consultation", "treatments", "conditions", "rhythm", "safety", "credentials", "clinics", "appointment", "beyond", "gallery", "faq"]) expect(html, id).toContain(`id="${id}"`);
    // Everything a tab, wheel or filter hides is still in the page.
    for (const c of demo.conditionsTreated) expect(html).toContain(c);
    for (const s of demo.services) expect(html).toContain(esc(s.name));
    for (const c of demo.clinics) expect(html).toContain(c.fullAddress);
    for (const d of DOSHAS) expect(html).toContain(d.governs);
    for (const x of ASHTAVIDHA) expect(html).toContain(esc(x.text));
    for (const s of [...CONSULT_STEPS, ...MEDICINE_SAFETY]) expect(html).toContain(esc(s.text));
    for (const s of DINACHARYA) expect(html).toContain(esc(s.text));
    for (const r of RITUS) expect(html).toContain(esc(r.advice));
    for (const q of demo.qualifications) expect(html).toContain(q.institute);
    expect(html).toContain(formatSlots(slotsForDay(demo.clinics[0]!.timings, 1)));
    // Panchakarma's five actions appear only for a doctor who offers Panchakarma.
    for (const p of PANCHAKARMA) expect(html).toContain(p.text);
    const noPk = render({ ...demo, services: demo.services.filter((s) => ayurvedaGroup(s.name) !== "panchakarma") });
    expect(noPk).not.toContain(PANCHAKARMA[0]!.text);
    // Consultations come before therapies.
    expect(html.indexOf(">Follow-up consultation<")).toBeLessThan(html.indexOf(">Shirodhara<"));
    const bare = render({ ...demo, services: [], conditionsTreated: [], gallery: [], awards: [], memberships: [], publications: [], qualifications: [], interests: [], interestsPhoto: undefined, interestsStory: undefined, registration: { ...demo.registration, council: undefined } });
    for (const id of ["treatments", "conditions", "credentials", "beyond", "gallery"]) expect(bare, id).not.toContain(`id="${id}"`);
    for (const id of ["ayurveda", "consultation", "rhythm", "safety"]) expect(bare, id).toContain(`id="${id}"`);
    expect(html).not.toMatch(NMC);
  });

  it("has general content that stays within the rules", () => {
    expect(DOSHAS).toHaveLength(3);
    expect(ASHTAVIDHA).toHaveLength(8);
    expect(PANCHAKARMA).toHaveLength(5);
    expect(RITUS).toHaveLength(6);
    expect(ayurvedaGroup("Kati basti and Janu basti")).toBe("therapy");
    expect(ayurvedaGroup("Basti course")).toBe("panchakarma");
    expect(ayurvedaGroup("Follow-up consultation")).toBe("consult");
    expect(conditionArea("Acidity and indigestion")).toBe("digestion");
    expect(conditionArea("Neck stiffness and spondylosis")).toBe("joints");
    expect(rituIndex(new Date(2026, 0, 1))).toBe(5); // 1 Jan: Hemanta
    expect(rituIndex(new Date(2026, 7, 1))).toBe(3); // 1 Aug: Varsha
    expect(rituIndex(new Date(2026, 10, 20))).toBe(5); // 20 Nov: Hemanta
    const faq = ayurvedaFaqs(demo).map((f) => f.q);
    expect(faq).toContain("Is Panchakarma suitable for everyone?");
    expect(ayurvedaFaqs({ ...demo, services: [] }).map((f) => f.q)).not.toContain("Is Panchakarma suitable for everyone?");
    expect(JSON.stringify([DOSHAS, ASHTAVIDHA, CONSULT_STEPS, PANCHAKARMA, DINACHARYA, RITUS, MEDICINE_SAFETY, ayurvedaFaqs(demo)])).not.toMatch(NMC);
  });

  it("has its demo doctor: Ayurveda, reserved subdomain, uploaded photos, a working dashboard form", () => {
    expect(SAMPLE_PUBLIC_DOCTORS["ketan-abhyankar"]).toBe(demo);
    expect(demo.portfolioTemplateId).toBe("t12");
    expect(demo.systemOfMedicine).toBe("ayurveda");
    expect(demo.systemLabel).toBe("Ayurveda");
    expect(SAMPLE_SUBDOMAINS[demo.subdomain!]).toBe("ketan-abhyankar");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(demo.subdomain);
    expect(demo.registration.number).toMatch(/^DEMO-/);
    for (const url of [demo.photo!.url, demo.interestsPhoto!.url, ...demo.gallery.map((g) => g.url)]) expect(isUploadedDemoPhoto(url), url).toBe(true);
    const form = demoDoctorForm(DEMO_DOCTORS.find((d) => d.key === "ketan-abhyankar")!);
    expect(form.portfolioTemplateId).toBe("t12");
    expect(form.systemOfMedicine).toBe("ayurveda");
    const options = demoEditorOptions();
    expect(options.templates.map((t) => t.key)).toContain("t12");
    expect(options.councils.map((c) => c.id)).toContain(form.registration.councilId);
    for (const id of [form.primarySpecialtyId, ...form.secondarySpecialtyIds]) expect(options.specialties.map((s) => s.id)).toContain(id);
    for (const q of form.qualifications) expect(options.degrees.map((x) => x.id)).toContain(q.degreeId);
    for (const c of form.clinics) expect(options.areas.map((a) => a.id)).toContain(c.areaId);
  });

  it("has a visiting card in the same colours, for print and phone", () => {
    for (const variant of ["print", "phone"] as const) {
      const html = renderToStaticMarkup(createElement(CardT12, cardProps(demo, variant, "html")));
      expect(html).toContain(demo.fullName);
      expect(html.toLowerCase()).toContain("#0f2a1d");
      expect(html.toLowerCase()).toContain("#c9a45c");
    }
  });
});
