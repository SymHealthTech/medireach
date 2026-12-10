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
  ALONGSIDE,
  CARE_KINDS,
  CASE_AREAS,
  FOLLOW_UP_STEPS,
  HOMOEO_FACTS,
  homoeoArea,
  homoeoFaqs,
  MEDICINE_FORMS,
  POTENCY_STEPS,
  TAKING_CARE,
} from "@/templates/shared/homoeopathy";
import IrisPortfolio from "@/templates/portfolio/t16";
import CardT16 from "@/templates/card/t16";
import type { PublicDoctor } from "@/templates/types";

const demo = DEMO_PUBLIC_DOCTORS["sharmila-phadnis"]!;
const NMC = /before and after|before\/after|testimonial|rating|best\b|\bcures?\b|no side effects|100% (natural|safe)|guarantee/i;
// next/image URL-encodes paths in srcsets; decode slashes so tests can look for plain paths.
const render = (d: PublicDoctor) =>
  renderToStaticMarkup(createElement(IrisPortfolio, { doctor: d, seo: { heading: createElement("h1", null, d.fullName), intro: "INTRO" } })).replace(/%2F/gi, "/");
const esc = (s: string) => s.replace(/'/g, "&#x27;").replace(/"/g, "&quot;");

describe("doctor slot t16: Iris (homoeopathic doctors' design 2)", () => {
  it("is a doctor slot, ready to be marked in the database", () => {
    expect(DOCTOR_TEMPLATE_KEYS).toContain("t16");
    expect(SEED_TEMPLATE_SLOTS.portfolio[15]).toBe("Iris");
    expect(registry.portfolio.t16).toBe(IrisPortfolio);
    expect(registry.card.t16).toBe(CardT16);
    expect(resolvePortfolioTemplate("t16", { portfolio: ["classic"] })).toBe(registry.portfolio.classic);
    expect(resolvePortfolioTemplate("t16", { portfolio: ["classic", "t16"] })).toBe(IrisPortfolio);
    expect(sectionSchemas.templates.parse({ portfolioTemplateId: "t16", designPhotos: [] }).portfolioTemplateId).toBe("t16");
  });

  it("is listed for homoeopathic doctors as their Design 2, with its own photos", () => {
    const iris = SAMPLE_DESIGNS.find((d) => d.key === "t16")!;
    expect(iris).toMatchObject({ name: "Iris", ready: true, sample: "sharmila-phadnis", categories: ["homeopathy"] });
    expect(doctorDesignNumber(iris)).toBe(2);
    expect(doctorDesignPeers(iris).map((d) => d.key)).toEqual(["t15", "t16", "t17"]);
    // A category design keeps the homoeopathy photos, whatever specialty is added.
    expect(doctorDesignPhotoGroup("t16", "heart")).toBe("homeo");
    const group = DOCTOR_DESIGN_GROUPS.find((g) => g.value === "homeopathy")!;
    expect(group.designs[1]).toMatchObject({ value: "t16", label: "Design 2", sub: "Iris", ready: true, sampleHref: "/sample/sharmila-phadnis?design=t16" });
    const tile = homeGallery().doctor.find((d) => d.value === "t16")!;
    expect(tile).toMatchObject({ n: 2, name: "Iris", demoHref: "/sample/sharmila-phadnis?design=t16" });
  });

  it("shows the homoeopathy photos in the hero reel and the portrait in the arch", () => {
    const html = render({ ...demo, primarySpecialty: { slug: "cardiologist", name: "Cardiologist", plural: "Cardiologists" } });
    for (const p of [PHOTO_SETS.homeo.hero[0]!, PHOTO_SETS.homeo.band, PHOTO_SETS.homeo.side, PHOTO_SETS.homeo.feature]) expect(html).toContain(p.src);
    expect(html).toContain("sharmila-phadnis/portrait-square.jpg");
    for (const h of PHOTO_SETS.homeo.hero) {
      expect(html).toContain(h.src);
      expect(html).toContain(esc(h.alt));
      expect(html).toContain(`>${h.caption}<`);
    }
    const slots = designPhotoSlots("doctor", "t16", "homeo");
    expect(slots.map((s) => s.key)).toEqual(["hero-1", "hero-2", "hero-3", "hero-4", "band", "side", "feature"]);
    for (const s of slots) expect(existsSync(`public${s.src}`), s.src).toBe(true);
    const own = render({ ...demo, designPhotos: { "hero-1": "/own-hero.jpg", band: "/own-band.jpg" } });
    expect(own).toContain("/own-hero.jpg");
    expect(own).toContain("/own-band.jpg");
    expect(own).not.toContain(PHOTO_SETS.homeo.band.src);
    expect(render({ ...demo, photo: undefined })).toContain(">SP<");
  });

  it("renders the demo with every section, keeps hidden panels in the HTML, and hides empty sections", () => {
    const html = render(demo);
    for (const id of ["about", "case", "course", "medicines", "care", "conditions", "taking", "alongside", "credentials", "clinics", "appointment", "beyond", "gallery", "faq"]) expect(html, id).toContain(`id="${id}"`);
    // Everything a tab, scale or filter hides is still in the page.
    for (const c of demo.conditionsTreated) expect(html).toContain(esc(c));
    for (const s of demo.services) expect(html).toContain(esc(s.name));
    for (const c of demo.clinics) expect(html).toContain(c.fullAddress);
    for (const a of CASE_AREAS) {
      expect(html).toContain(esc(a.text));
      for (const q of a.asks) expect(html).toContain(esc(q));
    }
    for (const x of [...POTENCY_STEPS, ...MEDICINE_FORMS, ...TAKING_CARE, ...ALONGSIDE, ...CARE_KINDS, ...FOLLOW_UP_STEPS, ...HOMOEO_FACTS]) expect(html).toContain(esc(x.text));
    for (const f of homoeoFaqs(demo)) expect(html).toContain(esc(f.q));
    // Conditions fall into areas, children's problems first.
    expect(homoeoArea("Recurrent colds in children")).toBe("children");
    expect(homoeoArea("Asthma, alongside your inhalers")).toBe("breathing");
    expect(demo.conditionsTreated.filter((c) => homoeoArea(c) === "other")).toEqual([]);
    // Education runs in year order.
    const creds = html.slice(html.indexOf('id="credentials"'), html.indexOf('id="clinics"'));
    expect(creds.indexOf("K. B. Abad Homoeopathic")).toBeGreaterThan(-1);
    expect(creds.indexOf("K. B. Abad Homoeopathic")).toBeLessThan(creds.indexOf("Maharashtra Council of Homoeopathy"));
    expect(creds.indexOf("Maharashtra Council of Homoeopathy")).toBeLessThan(creds.indexOf("Chandaben Mohanbhai Patel"));
    // Consultations and care are listed apart.
    const care = html.slice(html.indexOf('id="care"'), html.indexOf('id="conditions"'));
    expect(care.indexOf("Consultations")).toBeLessThan(care.indexOf("First homoeopathic consultation"));
    expect(care.indexOf("First homoeopathic consultation")).toBeLessThan(care.indexOf("Women&#x27;s health"));
    // Always "alongside" other care, with the emergency number.
    expect(html).toContain('href="tel:108"');
    const bare = render({ ...demo, services: [], conditionsTreated: [], gallery: [], awards: [], memberships: [], publications: [], qualifications: [], interests: [], interestsPhoto: undefined, interestsStory: undefined, registration: { ...demo.registration, council: undefined } });
    for (const id of ["care", "conditions", "credentials", "beyond", "gallery"]) expect(bare, id).not.toContain(`id="${id}"`);
    for (const id of ["case", "course", "medicines", "taking", "alongside"]) expect(bare, id).toContain(`id="${id}"`);
    expect(html).not.toMatch(NMC);
  });

  it("has general content that stays within the rules", () => {
    expect(CASE_AREAS).toHaveLength(8);
    expect(POTENCY_STEPS.map((p) => p.label)).toEqual(["Q", "6C", "30C", "200C", "1M", "LM"]);
    expect(MEDICINE_FORMS).toHaveLength(6);
    expect(JSON.stringify([CASE_AREAS, POTENCY_STEPS, MEDICINE_FORMS, TAKING_CARE, ALONGSIDE, CARE_KINDS, FOLLOW_UP_STEPS, HOMOEO_FACTS, homoeoFaqs(demo)])).not.toMatch(NMC);
  });

  it("has its demo doctor: homoeopathy, reserved subdomain, uploaded photos, a working dashboard form", () => {
    expect(SAMPLE_PUBLIC_DOCTORS["sharmila-phadnis"]).toBe(demo);
    expect(demo.portfolioTemplateId).toBe("t16");
    expect(demo.systemLabel).toBe("Homeopathy");
    expect(demo.degreesLine).toBe("BHMS, MD (Homoeopathy)");
    expect(SAMPLE_SUBDOMAINS[demo.subdomain!]).toBe("sharmila-phadnis");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(demo.subdomain);
    expect(demo.registration.number).toMatch(/^DEMO-/);
    for (const url of [demo.photo!.url, demo.interestsPhoto!.url, ...demo.gallery.map((g) => g.url)]) expect(isUploadedDemoPhoto(url), url).toBe(true);
    const form = demoDoctorForm(DEMO_DOCTORS.find((d) => d.key === "sharmila-phadnis")!);
    expect(form.portfolioTemplateId).toBe("t16");
    const options = demoEditorOptions();
    expect(options.templates.map((t) => t.key)).toContain("t16");
    expect(options.councils.map((c) => c.id)).toContain(form.registration.councilId);
    for (const id of [form.primarySpecialtyId, ...form.secondarySpecialtyIds]) expect(options.specialties.map((s) => s.id)).toContain(id);
    for (const q of form.qualifications) expect(options.degrees.map((x) => x.id)).toContain(q.degreeId);
    for (const c of form.clinics) expect(options.areas.map((a) => a.id)).toContain(c.areaId);
  });

  it("has a visiting card in the same colours, for print and phone", () => {
    for (const variant of ["print", "phone"] as const) {
      const html = renderToStaticMarkup(createElement(CardT16, cardProps(demo, variant, "html")));
      expect(html).toContain(demo.fullName);
      expect(html.toLowerCase()).toContain("#24122f");
      expect(html.toLowerCase()).toContain("#ef8a2c");
    }
  });
});
