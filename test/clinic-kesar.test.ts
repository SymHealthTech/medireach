import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync } from "node:fs";
import { isUploadedDemoPhoto } from "@/lib/demo-photos";
import { RESERVED_SUBDOMAINS, SAMPLE_SUBDOMAINS } from "@/config/reserved";
import { SEED_TEMPLATE_SLOTS } from "@/data/masters";
import { DEMO_CLINICS, DEMO_PUBLIC_CLINICS, demoBase, demoClinicForm, demoClinicUid, demoSiteEditorOptions } from "@/fixtures/demo-clinics";
import { OJAS_AYURVEDA } from "@/fixtures/demo-clinics/ojas-ayurveda";
import { bySlot, SLOT_KEYS } from "@/lib/constants";
import { scanText } from "@/lib/compliance/scan";
import { sectionPayload, sectionSchemas } from "@/lib/establishments/form";
import { homeGallery } from "@/lib/home-gallery";
import { DESIGN_GROUPS, intakeDataSchema } from "@/lib/intake/form";
import { PHOTO_DESCRIPTION_MAX } from "@/lib/procedures";
import ClinicKesar from "@/templates/clinic/t15";
import { registry } from "@/templates/registry";
import { CLINIC_DESIGNS, designNumber, siteDesignByValue, siteDesignPalette, siteDesignValue } from "@/templates/site-designs";
import type { PublicEstablishment } from "@/templates/types";

const site = DEMO_PUBLIC_CLINICS["ojas-ayurveda"]!;
/** Text as React writes it into HTML (apostrophes escaped). */
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;");
// next/image URL-encodes local paths in srcsets; decode slashes so tests can look for plain paths.
const render = (s: PublicEstablishment) =>
  renderToStaticMarkup(createElement(ClinicKesar, { site: s, seo: { heading: createElement("h1", null, s.name), intro: "INTRO", quickFacts: null } })).replace(/%2F/gi, "/");

describe("Ayurveda clinic design 2: Kesar (clinic slot t15)", () => {
  const kesar = CLINIC_DESIGNS.find((d) => d.key === "t15")!;

  it("is Design 2 for Ayurveda clinics only, in its own slot, with its own card colours", () => {
    expect(SLOT_KEYS.clinic).toContain("t15");
    expect(["t15", "t14", "t2", "classic"].map((key) => ({ type: "clinic", key })).sort(bySlot).map((x) => x.key)).toEqual(["classic", "t2", "t14", "t15"]);
    expect(SEED_TEMPLATE_SLOTS.clinic[14]).toBe("Kesar");
    expect(SEED_TEMPLATE_SLOTS.clinic).toHaveLength(SLOT_KEYS.clinic.length);
    expect(registry.clinic.t15).toBe(ClinicKesar);
    expect(kesar).toMatchObject({ name: "Kesar", value: "kesar", ready: true, sample: "ojas-ayurveda", types: ["ayurveda"], audience: "Ayurveda clinic" });
    expect(designNumber("clinic", kesar)).toBe(2);
    const ayurveda = DESIGN_GROUPS.clinic.find((g) => g.value === "ayurveda")!;
    expect(ayurveda.designs[1]).toMatchObject({ value: "kesar", ready: true, sampleHref: "/sample/clinic/ojas-ayurveda" });
    expect(intakeDataSchema("clinic").parse({ websiteDesign: "kesar" }).websiteDesign).toBe("kesar");
    expect(siteDesignByValue("clinic", "kesar")?.key).toBe("t15");
    expect(siteDesignValue("clinic", "t15", "ayurveda")).toBe("kesar");
    expect(siteDesignPalette("clinic", "t15")?.primary).toBe("#1F2350");
    expect(homeGallery().clinic.find((d) => d.value === "kesar")).toMatchObject({ n: 2, audience: "Ayurveda clinic" });
    // Other clinic types are not offered Kesar.
    expect(DESIGN_GROUPS.clinic.find((g) => g.value === "homeopathy")!.designs.map((d) => d.value)).not.toContain("kesar");
  });

  it("renders every section from the clinic's details", () => {
    const html = render(site);
    for (const id of [
      'id="hero"',
      'id="about"',
      'id="ayurveda"',
      'id="tastes"',
      'id="treatments"',
      'id="consultation"',
      'id="panchakarma"',
      'id="rhythm"',
      'id="guides"',
      'id="doctors"',
      'id="faq"',
      'id="facilities"',
      'id="timings"',
      'id="gallery"',
      'id="appointment"',
      'id="contact"',
    ]) {
      expect(html, id).toContain(id);
    }
    expect(html).toContain('href="tel:+912000001701"');
    expect(html).toContain("ks-capsule");
    expect(html).toContain("ks-leaf");
    for (const d of site.doctors) expect(html).toContain(d.name);
    // Every service is in the page, under its group.
    for (const sv of site.services) expect(html).toContain(esc(sv.name));
    for (const g of ["Consultations", "Panchakarma", "Therapies", "What patients come for"]) expect(html).toContain(`>${g}<`);
    // Notes: every article with its photo, an address of its own and its whole text in the page.
    for (const p of site.procedures) {
      expect(html).toContain(esc(p.name));
      expect(html).toContain(p.photo.url.split("/image/upload/").pop()!);
      expect(html).toContain(esc(p.description.split("\n")[0]!.slice(0, 60)));
    }
    expect(html).toContain('id="t-your-first-visit-what-to-expect"');
    // Every dosha's, element's and taste's text is in the page (only the chosen one is shown).
    for (const t of ["Vata", "Pitta", "Kapha", "Akasha", "Vayu", "Agni", "Jala", "Prithvi", "Madhura", "Amla", "Lavana", "Katu", "Tikta", "Kashaya", "Kapha hours"]) expect(html).toContain(t);
    for (const t of ["Nadi", "Jihva", "Akriti", "Vamana", "Raktamokshana", "Paschat karma"]) expect(html).toContain(t);
    // Information about Ayurveda, and that it doesn't replace other care.
    expect(html).toContain("National Commission for Indian System of Medicine");
    expect(html).toContain("Charaka Samhita");
    expect(html).toContain("call 108");
    expect(html).toContain('href="/sample/clinic/ojas-ayurveda/login"');
    expect(html).not.toMatch(/testimonial|\brating|★|before\/after|no side effects|100% (?:natural|safe)|permanent cure|guarantee/i);
  });

  it("shows one doctor as a feature and several as cards", () => {
    const one = render(site);
    expect(one).toContain("Your physician");
    expect(one).toContain("MD (Ayurveda) Kayachikitsa");
    const two = render({ ...site, doctors: [...site.doctors, { name: "Dr. Gauri Pathak", specialty: "Panchakarma physician", qualifications: "BAMS, MD (Ayurveda) Panchakarma" }] });
    expect(two).toContain("your physicians");
    const noPhoto = render({ ...site, doctors: [...site.doctors, { name: "Dr. Kiran Patil", specialty: "Ayurvedic physician", qualifications: "BAMS" }] });
    expect(noPhoto).toContain("Dr. Kiran Patil");
    expect(noPhoto).toContain("KP");
  });

  it("shows Panchakarma only to clinics that list it", () => {
    const none = render({
      ...site,
      services: site.services.filter((x) => !/panchakarma|virechan|basti|nasya/i.test(`${x.name} ${x.group ?? ""} ${x.description ?? ""}`)),
      facilities: site.facilities.filter((f) => !/panchakarma/i.test(f.name)),
      equipment: site.equipment.filter((e) => !/panchakarma/i.test(e.name)),
    });
    expect(none).not.toContain('id="panchakarma"');
    expect(none).not.toContain("Do I need Panchakarma?");
    expect(none).toContain('id="ayurveda"');
  });

  it("hides what a clinic didn't give", () => {
    const html = render({
      ...site,
      procedures: [],
      gallery: [],
      facilities: [],
      equipment: [],
      awards: [],
      insurance: undefined,
      timings: [],
      services: [],
      doctors: [],
      logo: undefined,
      coverPhoto: undefined,
    });
    for (const id of ['id="treatments"', 'id="guides"', 'id="doctors"', 'id="timings"', 'id="facilities"', 'id="gallery"', 'id="panchakarma"']) expect(html, id).not.toContain(id);
    for (const id of ['id="ayurveda"', 'id="tastes"', 'id="consultation"', 'id="rhythm"', 'id="faq"', 'id="appointment"']) expect(html, id).toContain(id);
    expect(html).toContain("/templates/kesar/about.jpg");
    expect(html).toContain("/templates/kesar/hero-1.jpg");
    expect(html).toContain("/templates/kesar/band.jpg");
  });

  it("keeps the design's own copy NMC-clean", () => {
    const html = render(site).replace(/<[^>]+>/g, " ");
    expect(scanText(html)).toEqual([]);
  });
});

describe("demo Ayurveda clinic (fixtures/demo-clinics/ojas-ayurveda)", () => {
  it("is fictional, at /sample/clinic with a reserved subdomain and impossible phone numbers", () => {
    expect(DEMO_CLINICS).toContain(OJAS_AYURVEDA);
    expect(site).toMatchObject({ kind: "clinic", siteTemplateId: "t15", category: { slug: "ayurveda" } });
    expect(demoBase(OJAS_AYURVEDA)).toBe("/sample/clinic/ojas-ayurveda");
    expect(SAMPLE_SUBDOMAINS[OJAS_AYURVEDA.subdomain]).toBe("clinic/ojas-ayurveda");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(OJAS_AYURVEDA.subdomain);
    expect(demoClinicUid(OJAS_AYURVEDA)).toBe("MRC-100014");
    expect(OJAS_AYURVEDA.registration.number).toMatch(/^DEMO-/);
    for (const n of [...OJAS_AYURVEDA.phones, OJAS_AYURVEDA.whatsapp, ...OJAS_AYURVEDA.inquiries.map((q) => q.phone)]) expect(n).toMatch(/^200000\d{4}$/);
  });

  it("has every photo uploaded, no blank doctor photos and NMC-clean text", () => {
    const c = OJAS_AYURVEDA;
    expect(c.doctors.every((d) => d.photo)).toBe(true);
    const files = [
      c.logo.url,
      c.cover.url,
      ...c.doctors.map((d) => d.photo!.url),
      ...(c.procedures ?? []).map((p) => p.photo.url),
      ...c.gallery.map((g) => g.url),
      ...["hero-1", "hero-2", "hero-3", "about", "band"].map((f) => `/templates/kesar/${f}.jpg`),
    ];
    for (const f of files) expect(isUploadedDemoPhoto(f) || existsSync(`public${f}`), f).toBe(true);
    const texts = [
      c.name,
      c.tagline,
      c.shortDescription,
      ...c.about,
      c.appointmentNote,
      ...c.services.flatMap((x) => [x.name, x.description ?? ""]),
      ...c.facilities.flatMap((x) => [x.name, x.description ?? ""]),
      ...(c.procedures ?? []).flatMap((x) => [x.name, x.description]),
    ];
    for (const t of texts) expect(scanText(t), t).toEqual([]);
    for (const t of texts) expect(t, t).not.toMatch(/\bcures?\b|no side effects|guarantee|100% (?:natural|safe)/i);
    for (const p of c.procedures ?? []) expect(p.description.length, p.name).toBeLessThanOrEqual(PHOTO_DESCRIPTION_MAX);
  });

  it("fits the clinic photo limit and feeds the demo dashboard editor with values it accepts", () => {
    const form = demoClinicForm(OJAS_AYURVEDA);
    expect(form.siteTemplateId).toBe("t15");
    for (const step of ["timings", "services", "extras", "gallery"] as const) {
      const r = sectionSchemas[step].safeParse(sectionPayload(step, form));
      expect(r.success, `${step}: ${r.success ? "" : JSON.stringify(r.error.issues.slice(0, 3))}`).toBe(true);
    }
    expect(form.gallery.filter((g) => g.description).length).toBe(OJAS_AYURVEDA.procedures!.length);
    expect(demoSiteEditorOptions().templates.find((t) => t.type === "clinic" && t.key === "t15")?.status).toBe("ready");
  });
});
