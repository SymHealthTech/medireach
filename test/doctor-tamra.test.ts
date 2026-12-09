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
import { designPhotoSlots } from "@/templates/design-photos";
import { registry, resolvePortfolioTemplate } from "@/templates/registry";
import { PHOTO_SETS } from "@/templates/shared/specialty-photos";
import {
  AGNI_STATES,
  ASHTAVIDHA,
  ayurvedaGroup,
  CARE_PILLARS,
  CONSULT_STEPS,
  DOSHAS,
  KERALA_THERAPIES,
  MEDICINE_SAFETY,
  PANCHAKARMA,
  PANCHAKARMA_PHASES,
  RITUS,
  SAPTA_DHATU,
} from "@/templates/shared/ayurveda";
import TamraPortfolio from "@/templates/portfolio/t14";
import CardT14 from "@/templates/card/t14";
import type { PublicDoctor } from "@/templates/types";

const demo = DEMO_PUBLIC_DOCTORS["nikhil-panicker"]!;
const NMC = /before and after|before\/after|testimonial|rating|best\b|\bcures?\b|no side effects|100% (natural|safe)|guarantee/i;
// next/image URL-encodes paths in srcsets; decode slashes so tests can look for plain paths.
const render = (d: PublicDoctor) =>
  renderToStaticMarkup(createElement(TamraPortfolio, { doctor: d, seo: { heading: createElement("h1", null, d.fullName), intro: "INTRO" } })).replace(/%2F/gi, "/");
const esc = (s: string) => s.replace(/'/g, "&#x27;");

describe("doctor slot t14: Tamra (Ayurveda doctors' design 3)", () => {
  it("is a doctor slot, ready to be marked in the database", () => {
    expect(DOCTOR_TEMPLATE_KEYS).toContain("t14");
    expect(SEED_TEMPLATE_SLOTS.portfolio[13]).toBe("Tamra");
    expect(registry.portfolio.t14).toBe(TamraPortfolio);
    expect(registry.card.t14).toBe(CardT14);
    expect(resolvePortfolioTemplate("t14", { portfolio: ["classic"] })).toBe(registry.portfolio.classic);
    expect(resolvePortfolioTemplate("t14", { portfolio: ["classic", "t14"] })).toBe(TamraPortfolio);
    expect(sectionSchemas.templates.parse({ portfolioTemplateId: "t14", designPhotos: [] }).portfolioTemplateId).toBe("t14");
  });

  it("is listed for Ayurveda doctors as their Design 3, which fills the category", () => {
    const tamra = SAMPLE_DESIGNS.find((d) => d.key === "t14")!;
    expect(tamra).toMatchObject({ name: "Tamra", ready: true, sample: "nikhil-panicker", categories: ["ayurveda"] });
    expect(doctorDesignNumber(tamra)).toBe(3);
    expect(doctorDesignPeers(tamra).map((d) => d.key)).toEqual(["t12", "t13", "t14"]);
    expect(doctorDesignPhotoGroup("t14", "heart")).toBe("ayurveda");
    const group = DOCTOR_DESIGN_GROUPS.find((g) => g.value === "ayurveda")!;
    expect(group.designs[2]).toMatchObject({ value: "t14", label: "Design 3", sub: "Tamra", ready: true, sampleHref: "/sample/nikhil-panicker?design=t14" });
    expect(group.designs.every((x) => x.ready)).toBe(true);
    const tile = homeGallery().doctor.find((d) => d.value === "t14")!;
    expect(tile).toMatchObject({ n: 3, name: "Tamra", demoHref: "/sample/nikhil-panicker?design=t14" });
  });

  it("shows the Ayurveda photos across the hero and the portrait in the profile card", () => {
    const html = render({ ...demo, primarySpecialty: { slug: "cardiologist", name: "Cardiologist", plural: "Cardiologists" } });
    for (const p of [PHOTO_SETS.ayurveda.hero[0]!, PHOTO_SETS.ayurveda.band, PHOTO_SETS.ayurveda.side, PHOTO_SETS.ayurveda.feature]) expect(html).toContain(p.src);
    expect(html).toContain("nikhil-panicker/portrait-square.jpg");
    PHOTO_SETS.ayurveda.hero.forEach((h, i) => expect(html).toContain(`Show photo ${i + 1} of 4: ${h.caption}`));
    const slots = designPhotoSlots("doctor", "t14", "ayurveda");
    expect(slots.map((s) => s.key)).toEqual(["hero-1", "hero-2", "hero-3", "hero-4", "band", "side", "feature"]);
    for (const s of slots) expect(existsSync(`public${s.src}`), s.src).toBe(true);
    const own = render({ ...demo, designPhotos: { "hero-1": "/own-hero.jpg", band: "/own-band.jpg" } });
    expect(own).toContain("/own-hero.jpg");
    expect(own).toContain("/own-band.jpg");
    expect(own).not.toContain(PHOTO_SETS.ayurveda.band.src);
    expect(render({ ...demo, photo: undefined })).toContain(">NP<");
  });

  it("renders the demo with every section, numbered in order, and hides empty ones", () => {
    const html = render(demo);
    for (const id of ["about", "approach", "doshas", "body", "consultation", "treatments", "panchakarma", "conditions", "seasons", "safety", "credentials", "clinics", "appointment", "beyond", "gallery", "faq"]) expect(html, id).toContain(`id="${id}"`);
    // Everything a switch, ladder, tab or calendar hides is still in the page.
    for (const c of demo.conditionsTreated) expect(html).toContain(esc(c));
    for (const s of demo.services) expect(html).toContain(esc(s.name));
    for (const c of demo.clinics) expect(html).toContain(c.fullAddress);
    for (const d of DOSHAS) {
      expect(html).toContain(d.governs);
      expect(html).toContain(d.imbalance);
    }
    for (const x of [...ASHTAVIDHA, ...SAPTA_DHATU, ...AGNI_STATES, ...CARE_PILLARS, ...PANCHAKARMA]) expect(html).toContain(esc(x.text));
    for (const s of [...CONSULT_STEPS, ...MEDICINE_SAFETY]) expect(html).toContain(esc(s.text));
    for (const r of RITUS) expect(html).toContain(esc(r.advice));
    for (const p of PANCHAKARMA_PHASES) for (const s of p.steps) expect(html).toContain(esc(s));
    for (const q of demo.qualifications) expect(html).toContain(q.institute);
    // The Kerala therapies the doctor offers, and only those.
    const offered = KERALA_THERAPIES.filter((t) => demo.services.some((s) => t.re.test(s.name)));
    expect(offered.map((t) => t.name)).toEqual(["Abhyanga", "Elakizhi", "Njavarakizhi", "Pizhichil", "Shirodhara"]);
    for (const t of offered) expect(html).toContain(esc(t.text));
    expect(html).not.toContain(KERALA_THERAPIES.find((t) => t.name === "Takradhara")!.text);
    // Sections are numbered 01, 02 … in page order, and close up when one is hidden.
    const part = (h: string, from: string, to: string) => h.slice(h.indexOf(`id="${from}"`), h.indexOf(`id="${to}"`));
    expect(part(html, "about", "approach")).toContain(">01<");
    expect(part(html, "approach", "doshas")).toContain(">02<");
    expect(part(html, "conditions", "seasons")).toContain(">08<");
    // Education runs in year order.
    const creds = html.slice(html.indexOf('id="credentials"'), html.indexOf('id="clinics"'));
    expect(creds.indexOf("Vaidyaratnam Ayurveda College")).toBeGreaterThan(-1);
    expect(creds.indexOf("Vaidyaratnam Ayurveda College")).toBeLessThan(creds.indexOf("Government Ayurveda College"));
    expect(creds).toContain("Maharashtra Council of Indian Medicine");
    // Panchakarma appears only for a doctor who offers it.
    const noPk = render({ ...demo, services: demo.services.filter((s) => ayurvedaGroup(s.name) !== "panchakarma") });
    expect(noPk).not.toContain('id="panchakarma"');
    expect(noPk).not.toContain(PANCHAKARMA[0]!.text);
    expect(part(noPk, "conditions", "seasons")).toContain(">07<");
    // Consultations come before therapies, and Kerala therapies count as therapies.
    expect(html.indexOf(">Follow-up consultation<")).toBeLessThan(html.indexOf(">Shirodhara<"));
    expect(["Elakizhi", "Njavarakizhi", "Pizhichil"].map(ayurvedaGroup)).toEqual(["therapy", "therapy", "therapy"]);
    const bare = render({ ...demo, services: [], conditionsTreated: [], gallery: [], awards: [], memberships: [], publications: [], qualifications: [], interests: [], interestsPhoto: undefined, interestsStory: undefined, registration: { ...demo.registration, council: undefined } });
    for (const id of ["treatments", "panchakarma", "conditions", "credentials", "beyond", "gallery"]) expect(bare, id).not.toContain(`id="${id}"`);
    for (const id of ["approach", "doshas", "body", "consultation", "seasons", "safety"]) expect(bare, id).toContain(`id="${id}"`);
    expect(html).not.toMatch(NMC);
  });

  it("has general content that stays within the rules", () => {
    expect(SAPTA_DHATU.map((x) => x.name)).toEqual(["Rasa", "Rakta", "Mamsa", "Meda", "Asthi", "Majja", "Shukra"]);
    expect(AGNI_STATES).toHaveLength(4);
    expect(CARE_PILLARS.map((p) => p.name)).toEqual(["Ahara", "Vihara", "Aushadha", "Chikitsa"]);
    expect(JSON.stringify([SAPTA_DHATU, AGNI_STATES, CARE_PILLARS, KERALA_THERAPIES.map(({ re: _re, ...t }) => t)])).not.toMatch(NMC);
  });

  it("has its demo doctor: Ayurveda, reserved subdomain, uploaded photos, a working dashboard form", () => {
    expect(SAMPLE_PUBLIC_DOCTORS["nikhil-panicker"]).toBe(demo);
    expect(demo.portfolioTemplateId).toBe("t14");
    expect(demo.systemLabel).toBe("Ayurveda");
    expect(demo.degreesLine).toBe("BAMS, MD (Ayurveda)");
    expect(SAMPLE_SUBDOMAINS[demo.subdomain!]).toBe("nikhil-panicker");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(demo.subdomain);
    expect(demo.registration.number).toMatch(/^DEMO-/);
    for (const url of [demo.photo!.url, demo.interestsPhoto!.url, ...demo.gallery.map((g) => g.url)]) expect(isUploadedDemoPhoto(url), url).toBe(true);
    const form = demoDoctorForm(DEMO_DOCTORS.find((d) => d.key === "nikhil-panicker")!);
    expect(form.portfolioTemplateId).toBe("t14");
    const options = demoEditorOptions();
    expect(options.templates.map((t) => t.key)).toContain("t14");
    expect(options.councils.map((c) => c.id)).toContain(form.registration.councilId);
    for (const id of [form.primarySpecialtyId, ...form.secondarySpecialtyIds]) expect(options.specialties.map((s) => s.id)).toContain(id);
    for (const q of form.qualifications) expect(options.degrees.map((x) => x.id)).toContain(q.degreeId);
    for (const c of form.clinics) expect(options.areas.map((a) => a.id)).toContain(c.areaId);
  });

  it("has a visiting card in the same colours, for print and phone", () => {
    for (const variant of ["print", "phone"] as const) {
      const html = renderToStaticMarkup(createElement(CardT14, cardProps(demo, variant, "html")));
      expect(html).toContain(demo.fullName);
      expect(html.toLowerCase()).toContain("#2a1012");
      expect(html.toLowerCase()).toContain("#d8b15e");
    }
  });
});
