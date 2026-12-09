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
import { ASHTAVIDHA, ayurvedaGroup, CONSULT_STEPS, DOSHAS, MEDICINE_SAFETY, PANCHAKARMA, PANCHAKARMA_PHASES, PRAKRITI_QUESTIONS, RASAS, RITUS } from "@/templates/shared/ayurveda";
import ChandanPortfolio from "@/templates/portfolio/t13";
import CardT13 from "@/templates/card/t13";
import type { PublicDoctor } from "@/templates/types";

const demo = DEMO_PUBLIC_DOCTORS["mrunal-gadgil"]!;
const NMC = /before and after|before\/after|testimonial|rating|best\b|\bcures?\b|no side effects|100% (natural|safe)|guarantee/i;
// next/image URL-encodes paths in srcsets; decode slashes so tests can look for plain paths.
const render = (d: PublicDoctor) =>
  renderToStaticMarkup(createElement(ChandanPortfolio, { doctor: d, seo: { heading: createElement("h1", null, d.fullName), intro: "INTRO" } })).replace(/%2F/gi, "/");
const esc = (s: string) => s.replace(/'/g, "&#x27;");

describe("doctor slot t13: Chandan (Ayurveda doctors' design 2)", () => {
  it("is a doctor slot, ready to be marked in the database", () => {
    expect(DOCTOR_TEMPLATE_KEYS).toContain("t13");
    expect(SEED_TEMPLATE_SLOTS.portfolio[12]).toBe("Chandan");
    expect(registry.portfolio.t13).toBe(ChandanPortfolio);
    expect(registry.card.t13).toBe(CardT13);
    expect(resolvePortfolioTemplate("t13", { portfolio: ["classic"] })).toBe(registry.portfolio.classic);
    expect(resolvePortfolioTemplate("t13", { portfolio: ["classic", "t13"] })).toBe(ChandanPortfolio);
    expect(sectionSchemas.templates.parse({ portfolioTemplateId: "t13", designPhotos: [] }).portfolioTemplateId).toBe("t13");
  });

  it("is listed for Ayurveda doctors as their Design 2", () => {
    const chandan = SAMPLE_DESIGNS.find((d) => d.key === "t13")!;
    expect(chandan).toMatchObject({ name: "Chandan", ready: true, sample: "mrunal-gadgil", categories: ["ayurveda"] });
    expect(doctorDesignNumber(chandan)).toBe(2);
    expect(doctorDesignPeers(chandan).map((d) => d.key)).toEqual(["t12", "t13", "t14"]);
    expect(doctorDesignPhotoGroup("t13", "heart")).toBe("ayurveda");
    const group = DOCTOR_DESIGN_GROUPS.find((g) => g.value === "ayurveda")!;
    expect(group.designs[1]).toMatchObject({ value: "t13", label: "Design 2", sub: "Chandan", ready: true, sampleHref: "/sample/mrunal-gadgil?design=t13" });
    const tile = homeGallery().doctor.find((d) => d.value === "t13")!;
    expect(tile).toMatchObject({ n: 2, name: "Chandan", demoHref: "/sample/mrunal-gadgil?design=t13" });
  });

  it("shows the Ayurveda photos in the hero panel and the portrait in the ringed circle", () => {
    const html = render({ ...demo, primarySpecialty: { slug: "cardiologist", name: "Cardiologist", plural: "Cardiologists" } });
    for (const p of [PHOTO_SETS.ayurveda.hero[0]!, PHOTO_SETS.ayurveda.band, PHOTO_SETS.ayurveda.side, PHOTO_SETS.ayurveda.feature]) expect(html).toContain(p.src);
    expect(html).toContain("mrunal-gadgil/portrait-square.jpg");
    PHOTO_SETS.ayurveda.hero.forEach((h, i) => expect(html).toContain(`Show photo ${i + 1} of 4: ${h.caption}`));
    const slots = designPhotoSlots("doctor", "t13", "ayurveda");
    expect(slots.map((s) => s.key)).toEqual(["hero-1", "hero-2", "hero-3", "hero-4", "band", "side", "feature"]);
    for (const s of slots) expect(existsSync(`public${s.src}`), s.src).toBe(true);
    const own = render({ ...demo, designPhotos: { "hero-1": "/own-hero.jpg", band: "/own-band.jpg" } });
    expect(own).toContain("/own-hero.jpg");
    expect(own).toContain("/own-band.jpg");
    expect(own).not.toContain(PHOTO_SETS.ayurveda.band.src);
    expect(render({ ...demo, photo: undefined })).toContain(">MG<");
  });

  it("renders the demo with every section, and hides empty ones", () => {
    const html = render(demo);
    for (const id of ["about", "prakriti", "consultation", "treatments", "panchakarma", "conditions", "food", "safety", "credentials", "clinics", "appointment", "beyond", "gallery", "faq"]) expect(html, id).toContain(`id="${id}"`);
    // Everything an index, tab or wheel hides is still in the page.
    for (const c of demo.conditionsTreated) expect(html).toContain(esc(c));
    for (const s of demo.services) expect(html).toContain(esc(s.name));
    for (const c of demo.clinics) expect(html).toContain(c.fullAddress);
    for (const d of DOSHAS) expect(html).toContain(d.governs);
    for (const x of ASHTAVIDHA) expect(html).toContain(esc(x.text));
    for (const s of [...CONSULT_STEPS, ...MEDICINE_SAFETY]) expect(html).toContain(esc(s.text));
    for (const r of RASAS) expect(html).toContain(esc(r.note));
    for (const r of RITUS) expect(html).toContain(esc(r.advice));
    for (const p of PANCHAKARMA_PHASES) for (const s of p.steps) expect(html).toContain(esc(s));
    for (const q of demo.qualifications) expect(html).toContain(q.institute);
    expect(html).toContain(esc(PRAKRITI_QUESTIONS[0]!.options[0]));
    expect(html).toContain("not a diagnosis");
    // Credentials run in year order.
    const creds = html.slice(html.indexOf('id="credentials"'), html.indexOf('id="clinics"'));
    expect(creds.indexOf("Ashtang Ayurved Mahavidyalaya")).toBeGreaterThan(-1);
    expect(creds.indexOf("Ashtang Ayurved Mahavidyalaya")).toBeLessThan(creds.indexOf("Maharashtra Council of Indian Medicine"));
    expect(creds.indexOf("Maharashtra Council of Indian Medicine")).toBeLessThan(creds.indexOf("Bharati Vidyapeeth College of Ayurved"));
    // Panchakarma appears only for a doctor who offers it.
    const noPk = render({ ...demo, services: demo.services.filter((s) => ayurvedaGroup(s.name) !== "panchakarma") });
    expect(noPk).not.toContain('id="panchakarma"');
    expect(noPk).not.toContain(PANCHAKARMA[0]!.text);
    // Consultations come before therapies.
    expect(html.indexOf(">Follow-up consultation<")).toBeLessThan(html.indexOf(">Shirodhara<"));
    const bare = render({ ...demo, services: [], conditionsTreated: [], gallery: [], awards: [], memberships: [], publications: [], qualifications: [], interests: [], interestsPhoto: undefined, interestsStory: undefined, registration: { ...demo.registration, council: undefined } });
    for (const id of ["treatments", "panchakarma", "conditions", "credentials", "beyond", "gallery"]) expect(bare, id).not.toContain(`id="${id}"`);
    for (const id of ["prakriti", "consultation", "food", "safety"]) expect(bare, id).toContain(`id="${id}"`);
    expect(html).not.toMatch(NMC);
  });

  it("has general content that stays within the rules", () => {
    expect(PRAKRITI_QUESTIONS.length).toBeGreaterThanOrEqual(6);
    for (const q of PRAKRITI_QUESTIONS) expect(q.options).toHaveLength(3);
    expect(RASAS.map((r) => r.english)).toEqual(["Sweet", "Sour", "Salty", "Pungent", "Bitter", "Astringent"]);
    expect(PANCHAKARMA_PHASES.map((p) => p.name)).toEqual(["Purvakarma", "Pradhanakarma", "Paschatkarma"]);
    expect(ayurvedaGroup("Matra basti course")).toBe("panchakarma");
    expect(ayurvedaGroup("Udvartana")).toBe("therapy");
    expect(ayurvedaGroup("Women's health consultation")).toBe("consult");
    expect(JSON.stringify([PRAKRITI_QUESTIONS, RASAS, PANCHAKARMA_PHASES])).not.toMatch(NMC);
  });

  it("has its demo doctor: Ayurveda, reserved subdomain, uploaded photos, a working dashboard form", () => {
    expect(SAMPLE_PUBLIC_DOCTORS["mrunal-gadgil"]).toBe(demo);
    expect(demo.portfolioTemplateId).toBe("t13");
    expect(demo.systemLabel).toBe("Ayurveda");
    expect(demo.degreesLine).toBe("BAMS, MD (Ayurveda)");
    expect(SAMPLE_SUBDOMAINS[demo.subdomain!]).toBe("mrunal-gadgil");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(demo.subdomain);
    expect(demo.registration.number).toMatch(/^DEMO-/);
    for (const url of [demo.photo!.url, demo.interestsPhoto!.url, ...demo.gallery.map((g) => g.url)]) expect(isUploadedDemoPhoto(url), url).toBe(true);
    const form = demoDoctorForm(DEMO_DOCTORS.find((d) => d.key === "mrunal-gadgil")!);
    expect(form.portfolioTemplateId).toBe("t13");
    const options = demoEditorOptions();
    expect(options.templates.map((t) => t.key)).toContain("t13");
    expect(options.councils.map((c) => c.id)).toContain(form.registration.councilId);
    for (const id of [form.primarySpecialtyId, ...form.secondarySpecialtyIds]) expect(options.specialties.map((s) => s.id)).toContain(id);
    for (const q of form.qualifications) expect(options.degrees.map((x) => x.id)).toContain(q.degreeId);
    for (const c of form.clinics) expect(options.areas.map((a) => a.id)).toContain(c.areaId);
  });

  it("has a visiting card in the same colours, for print and phone", () => {
    for (const variant of ["print", "phone"] as const) {
      const html = renderToStaticMarkup(createElement(CardT13, cardProps(demo, variant, "html")));
      expect(html).toContain(demo.fullName);
      expect(html.toLowerCase()).toContain("#232b17");
      expect(html.toLowerCase()).toContain("#e2a82b");
    }
  });
});
