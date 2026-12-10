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
import SepiaPortfolio from "@/templates/portfolio/t17";
import CardT17 from "@/templates/card/t17";
import type { PublicDoctor } from "@/templates/types";

const demo = DEMO_PUBLIC_DOCTORS["pranav-shenoy"]!;
const NMC = /before and after|before\/after|testimonial|rating|best\b|\bcures?\b|no side effects|100% (natural|safe)|guarantee/i;
// next/image URL-encodes paths in srcsets; decode slashes so tests can look for plain paths.
const render = (d: PublicDoctor) =>
  renderToStaticMarkup(createElement(SepiaPortfolio, { doctor: d, seo: { heading: createElement("h1", null, d.fullName), intro: "INTRO" } })).replace(/%2F/gi, "/");
const esc = (s: string) => s.replace(/'/g, "&#x27;").replace(/"/g, "&quot;");

describe("doctor slot t17: Sepia (homoeopathic doctors' design 3)", () => {
  it("is a doctor slot, ready to be marked in the database", () => {
    expect(DOCTOR_TEMPLATE_KEYS).toContain("t17");
    expect(SEED_TEMPLATE_SLOTS.portfolio[16]).toBe("Sepia");
    expect(registry.portfolio.t17).toBe(SepiaPortfolio);
    expect(registry.card.t17).toBe(CardT17);
    expect(resolvePortfolioTemplate("t17", { portfolio: ["classic"] })).toBe(registry.portfolio.classic);
    expect(resolvePortfolioTemplate("t17", { portfolio: ["classic", "t17"] })).toBe(SepiaPortfolio);
    expect(sectionSchemas.templates.parse({ portfolioTemplateId: "t17", designPhotos: [] }).portfolioTemplateId).toBe("t17");
  });

  it("is listed for homoeopathic doctors as their Design 3, with its own photos", () => {
    const sepia = SAMPLE_DESIGNS.find((d) => d.key === "t17")!;
    expect(sepia).toMatchObject({ name: "Sepia", ready: true, sample: "pranav-shenoy", categories: ["homeopathy"] });
    expect(doctorDesignNumber(sepia)).toBe(3);
    expect(doctorDesignPeers(sepia).map((d) => d.key)).toEqual(["t15", "t16", "t17"]);
    // A category design keeps the homoeopathy photos, whatever specialty is added.
    expect(doctorDesignPhotoGroup("t17", "heart")).toBe("homeo");
    const group = DOCTOR_DESIGN_GROUPS.find((g) => g.value === "homeopathy")!;
    expect(group.designs[2]).toMatchObject({ value: "t17", label: "Design 3", sub: "Sepia", ready: true, sampleHref: "/sample/pranav-shenoy?design=t17" });
    const tile = homeGallery().doctor.find((d) => d.value === "t17")!;
    expect(tile).toMatchObject({ n: 3, name: "Sepia", demoHref: "/sample/pranav-shenoy?design=t17" });
  });

  it("shows the homoeopathy photos in the hero prints and the portrait as the large print", () => {
    const html = render({ ...demo, primarySpecialty: { slug: "cardiologist", name: "Cardiologist", plural: "Cardiologists" } });
    for (const p of [PHOTO_SETS.homeo.hero[0]!, PHOTO_SETS.homeo.band, PHOTO_SETS.homeo.side, PHOTO_SETS.homeo.feature]) expect(html).toContain(p.src);
    expect(html).toContain("pranav-shenoy/portrait-square.jpg");
    // The two remedy prints start on the first two photos; the others take turns in them later.
    for (const h of PHOTO_SETS.homeo.hero.slice(0, 2)) {
      expect(html).toContain(h.src);
      expect(html).toContain(esc(h.alt));
      expect(html).toContain(`>${h.caption}<`);
    }
    const slots = designPhotoSlots("doctor", "t17", "homeo");
    expect(slots.map((s) => s.key)).toEqual(["hero-1", "hero-2", "hero-3", "hero-4", "band", "side", "feature"]);
    for (const s of slots) expect(existsSync(`public${s.src}`), s.src).toBe(true);
    const own = render({ ...demo, designPhotos: { "hero-1": "/own-hero.jpg", band: "/own-band.jpg" } });
    expect(own).toContain("/own-hero.jpg");
    expect(own).toContain("/own-band.jpg");
    expect(own).not.toContain(PHOTO_SETS.homeo.band.src);
    expect(render({ ...demo, photo: undefined })).toContain(">PS<");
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
    for (const x of [...TAKING_CARE, ...ALONGSIDE, ...CARE_KINDS, ...FOLLOW_UP_STEPS, ...HOMOEO_FACTS]) expect(html).toContain(esc(x.text));
    // The label shows one potency and one form at a time; the potencies can be chosen on it from the start.
    expect(html).toContain(esc(POTENCY_STEPS[2]!.text));
    expect(html).toContain(esc(MEDICINE_FORMS[0]!.name));
    for (const p of POTENCY_STEPS) expect(html).toContain(`>${p.label}<`);
    // Sections are numbered by the stylesheet, so a hidden one leaves no gap.
    expect(html.match(/class="se-sec /g)?.length).toBeGreaterThanOrEqual(10);
    for (const f of homoeoFaqs(demo)) expect(html).toContain(esc(f.q));
    // Conditions fall into areas, children's problems first.
    expect(homoeoArea("Recurrent tonsillitis in children")).toBe("children");
    expect(homoeoArea("Asthma, alongside your inhalers")).toBe("breathing");
    expect(demo.conditionsTreated.filter((c) => homoeoArea(c) === "other")).toEqual([]);
    // The certificate: qualifications in year order, then the registration.
    const creds = html.slice(html.indexOf('id="credentials"'), html.indexOf('id="clinics"'));
    expect(creds.indexOf("Father Muller Homoeopathic")).toBeGreaterThan(-1);
    expect(creds.indexOf("Father Muller Homoeopathic")).toBeLessThan(creds.indexOf("D. Y. Patil Homoeopathic"));
    expect(creds.indexOf("D. Y. Patil Homoeopathic")).toBeLessThan(creds.indexOf("Maharashtra Council of Homoeopathy"));
    expect(creds).toContain("Indian Institute of Homoeopathic Physicians");
    // Consultations are tagged on their index cards.
    const care = html.slice(html.indexOf('id="care"'), html.indexOf('id="conditions"'));
    expect(care.match(/>Consultation</g)?.length).toBe(4);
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
    expect(SAMPLE_PUBLIC_DOCTORS["pranav-shenoy"]).toBe(demo);
    expect(demo.portfolioTemplateId).toBe("t17");
    expect(demo.systemLabel).toBe("Homeopathy");
    expect(demo.degreesLine).toBe("BHMS, MD (Homoeopathy)");
    expect(SAMPLE_SUBDOMAINS[demo.subdomain!]).toBe("pranav-shenoy");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(demo.subdomain);
    expect(demo.registration.number).toMatch(/^DEMO-/);
    for (const url of [demo.photo!.url, demo.interestsPhoto!.url, ...demo.gallery.map((g) => g.url)]) expect(isUploadedDemoPhoto(url), url).toBe(true);
    const form = demoDoctorForm(DEMO_DOCTORS.find((d) => d.key === "pranav-shenoy")!);
    expect(form.portfolioTemplateId).toBe("t17");
    const options = demoEditorOptions();
    expect(options.templates.map((t) => t.key)).toContain("t17");
    expect(options.councils.map((c) => c.id)).toContain(form.registration.councilId);
    for (const id of [form.primarySpecialtyId, ...form.secondarySpecialtyIds]) expect(options.specialties.map((s) => s.id)).toContain(id);
    for (const q of form.qualifications) expect(options.degrees.map((x) => x.id)).toContain(q.degreeId);
    for (const c of form.clinics) expect(options.areas.map((a) => a.id)).toContain(c.areaId);
  });

  it("has a visiting card in the same colours, for print and phone", () => {
    for (const variant of ["print", "phone"] as const) {
      const html = renderToStaticMarkup(createElement(CardT17, cardProps(demo, variant, "html")));
      expect(html).toContain(demo.fullName);
      expect(html.toLowerCase()).toContain("#2a1d15");
      expect(html.toLowerCase()).toContain("#1b6163");
    }
  });
});
