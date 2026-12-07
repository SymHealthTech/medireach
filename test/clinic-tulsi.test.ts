import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync } from "node:fs";
import { isUploadedDemoPhoto } from "@/lib/demo-photos";
import { RESERVED_SUBDOMAINS, SAMPLE_SUBDOMAINS } from "@/config/reserved";
import { SEED_TEMPLATE_SLOTS } from "@/data/masters";
import { DEMO_CLINICS, DEMO_PUBLIC_CLINICS, demoBase, demoClinicForm, demoClinicUid, demoSiteEditorOptions } from "@/fixtures/demo-clinics";
import { DHANVANTARI_AYURVEDA } from "@/fixtures/demo-clinics/dhanvantari-ayurveda";
import { bySlot, SLOT_KEYS } from "@/lib/constants";
import { scanText } from "@/lib/compliance/scan";
import { sectionPayload, sectionSchemas } from "@/lib/establishments/form";
import { homeGallery } from "@/lib/home-gallery";
import { DESIGN_GROUPS, intakeDataSchema } from "@/lib/intake/form";
import { PHOTO_DESCRIPTION_MAX } from "@/lib/procedures";
import ClinicTulsi from "@/templates/clinic/t14";
import { registry } from "@/templates/registry";
import { CLINIC_DESIGNS, designNumber, siteDesignByValue, siteDesignPalette, siteDesignValue } from "@/templates/site-designs";
import type { PublicEstablishment } from "@/templates/types";

const site = DEMO_PUBLIC_CLINICS["dhanvantari-ayurveda"]!;
/** Text as React writes it into HTML (apostrophes escaped). */
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;");
// next/image URL-encodes local paths in srcsets; decode slashes so tests can look for plain paths.
const render = (s: PublicEstablishment) =>
  renderToStaticMarkup(createElement(ClinicTulsi, { site: s, seo: { heading: createElement("h1", null, s.name), intro: "INTRO", quickFacts: null } })).replace(/%2F/gi, "/");

describe("Ayurveda clinic design 1: Tulsi (clinic slot t14)", () => {
  const tulsi = CLINIC_DESIGNS.find((d) => d.key === "t14")!;

  it("is Design 1 for Ayurveda clinics only, in its own slot, with its own card colours", () => {
    expect(SLOT_KEYS.clinic).toContain("t14");
    expect(["t14", "t13", "t2", "classic"].map((key) => ({ type: "clinic", key })).sort(bySlot).map((x) => x.key)).toEqual(["classic", "t2", "t13", "t14"]);
    expect(SEED_TEMPLATE_SLOTS.clinic[13]).toBe("Tulsi");
    expect(SEED_TEMPLATE_SLOTS.clinic).toHaveLength(SLOT_KEYS.clinic.length);
    expect(registry.clinic.t14).toBe(ClinicTulsi);
    expect(tulsi).toMatchObject({ name: "Tulsi", value: "tulsi", ready: true, sample: "dhanvantari-ayurveda", types: ["ayurveda"], audience: "Ayurveda clinic" });
    expect(designNumber("clinic", tulsi)).toBe(1);
    const ayurveda = DESIGN_GROUPS.clinic.find((g) => g.value === "ayurveda")!;
    expect(ayurveda.designs[0]).toMatchObject({ value: "tulsi", ready: true, sampleHref: "/sample/clinic/dhanvantari-ayurveda" });
    expect(intakeDataSchema("clinic").parse({ websiteDesign: "tulsi" }).websiteDesign).toBe("tulsi");
    expect(siteDesignByValue("clinic", "tulsi")?.key).toBe("t14");
    expect(siteDesignValue("clinic", "t14", "ayurveda")).toBe("tulsi");
    expect(siteDesignPalette("clinic", "t14")?.primary).toBe("#2B6A40");
    expect(homeGallery().clinic.find((d) => d.value === "tulsi")).toMatchObject({ n: 1, audience: "Ayurveda clinic" });
    // Other clinic types are not offered Tulsi.
    expect(DESIGN_GROUPS.clinic.find((g) => g.value === "homeopathy")!.designs.map((d) => d.value)).not.toContain("tulsi");
  });

  it("renders every section from the clinic's details", () => {
    const html = render(site);
    for (const id of [
      'id="hero"',
      'id="about"',
      'id="ayurveda"',
      'id="treatments"',
      'id="consultation"',
      'id="panchakarma"',
      'id="rhythm"',
      'id="guides"',
      'id="doctors"',
      'id="facilities"',
      'id="timings"',
      'id="gallery"',
      'id="appointment"',
      'id="contact"',
    ]) {
      expect(html, id).toContain(id);
    }
    expect(html).toContain('href="tel:+912000001601"');
    expect(html).toContain('id="tl-arch"');
    expect(html).toContain("tl-palm");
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
    expect(html).toContain('id="t-your-first-ayurvedic-consultation"');
    // Every dosha's and season's text is in the page (only the chosen dosha is shown).
    for (const t of ["Vata", "Pitta", "Kapha", "Shishira", "Vasanta", "Grishma", "Varsha", "Sharad", "Hemanta"]) expect(html).toContain(t);
    // Information about Ayurveda, and that it doesn't replace other care.
    expect(html).toContain("National Commission for Indian System of Medicine");
    expect(html).toContain("Charaka Samhita");
    expect(html).toContain("call 108");
    expect(html).toContain('href="/sample/clinic/dhanvantari-ayurveda/login"');
    expect(html).not.toMatch(/testimonial|\brating|★|before\/after|no side effects|100% (?:natural|safe)|permanent cure|guarantee/i);
  });

  it("shows one doctor as a feature and several as cards", () => {
    const two = render(site);
    expect(two).toContain("your physicians");
    const one = render({ ...site, doctors: [site.doctors[0]!] });
    expect(one).toContain("Your physician");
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
    for (const id of ['id="ayurveda"', 'id="consultation"', 'id="rhythm"', 'id="appointment"']) expect(html, id).toContain(id);
    expect(html).toContain("/templates/tulsi/about.jpg");
    expect(html).toContain("/templates/tulsi/hero-1.jpg");
    expect(html).toContain("/templates/tulsi/band.jpg");
  });

  it("keeps the design's own copy NMC-clean", () => {
    const html = render(site).replace(/<[^>]+>/g, " ");
    expect(scanText(html)).toEqual([]);
  });
});

describe("demo Ayurveda clinic (fixtures/demo-clinics/dhanvantari-ayurveda)", () => {
  it("is fictional, at /sample/clinic with a reserved subdomain and impossible phone numbers", () => {
    expect(DEMO_CLINICS).toContain(DHANVANTARI_AYURVEDA);
    expect(site).toMatchObject({ kind: "clinic", siteTemplateId: "t14", category: { slug: "ayurveda" } });
    expect(demoBase(DHANVANTARI_AYURVEDA)).toBe("/sample/clinic/dhanvantari-ayurveda");
    expect(SAMPLE_SUBDOMAINS[DHANVANTARI_AYURVEDA.subdomain]).toBe("clinic/dhanvantari-ayurveda");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(DHANVANTARI_AYURVEDA.subdomain);
    expect(demoClinicUid(DHANVANTARI_AYURVEDA)).toBe("MRC-100013");
    expect(DHANVANTARI_AYURVEDA.registration.number).toMatch(/^DEMO-/);
    for (const n of [...DHANVANTARI_AYURVEDA.phones, DHANVANTARI_AYURVEDA.whatsapp, ...DHANVANTARI_AYURVEDA.inquiries.map((q) => q.phone)]) expect(n).toMatch(/^200000\d{4}$/);
  });

  it("has every photo uploaded, no blank doctor photos and NMC-clean text", () => {
    const c = DHANVANTARI_AYURVEDA;
    expect(c.doctors.every((d) => d.photo)).toBe(true);
    const files = [
      c.logo.url,
      c.cover.url,
      ...c.doctors.map((d) => d.photo!.url),
      ...(c.procedures ?? []).map((p) => p.photo.url),
      ...c.gallery.map((g) => g.url),
      ...["hero-1", "hero-2", "hero-3", "about", "band"].map((f) => `/templates/tulsi/${f}.jpg`),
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
    const form = demoClinicForm(DHANVANTARI_AYURVEDA);
    expect(form.siteTemplateId).toBe("t14");
    for (const step of ["timings", "services", "extras", "gallery"] as const) {
      const r = sectionSchemas[step].safeParse(sectionPayload(step, form));
      expect(r.success, `${step}: ${r.success ? "" : JSON.stringify(r.error.issues.slice(0, 3))}`).toBe(true);
    }
    expect(form.gallery.filter((g) => g.description).length).toBe(DHANVANTARI_AYURVEDA.procedures!.length);
    expect(demoSiteEditorOptions().templates.find((t) => t.type === "clinic" && t.key === "t14")?.status).toBe("ready");
  });
});
