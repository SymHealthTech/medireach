import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync } from "node:fs";
import { isUploadedDemoPhoto } from "@/lib/demo-photos";
import { RESERVED_SUBDOMAINS, SAMPLE_SUBDOMAINS } from "@/config/reserved";
import { SEED_TEMPLATE_SLOTS } from "@/data/masters";
import { DEMO_CLINICS, DEMO_PUBLIC_CLINICS, demoBase, demoClinicForm, demoClinicUid, demoSiteEditorOptions } from "@/fixtures/demo-clinics";
import { AMRUT_HOMOEOPATHY } from "@/fixtures/demo-clinics/amrut-homoeopathy";
import { bySlot, SLOT_KEYS } from "@/lib/constants";
import { scanText } from "@/lib/compliance/scan";
import { sectionPayload, sectionSchemas } from "@/lib/establishments/form";
import { homeGallery } from "@/lib/home-gallery";
import { DESIGN_GROUPS, intakeDataSchema } from "@/lib/intake/form";
import { PHOTO_DESCRIPTION_MAX } from "@/lib/procedures";
import ClinicArnica from "@/templates/clinic/t11";
import { registry } from "@/templates/registry";
import { CLINIC_DESIGNS, designNumber, siteDesignByValue, siteDesignPalette, siteDesignValue } from "@/templates/site-designs";
import type { PublicEstablishment } from "@/templates/types";

const site = DEMO_PUBLIC_CLINICS["amrut-homoeopathy"]!;
/** Text as React writes it into HTML (apostrophes escaped). */
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;");
// next/image URL-encodes local paths in srcsets; decode slashes so tests can look for plain paths.
const render = (s: PublicEstablishment) =>
  renderToStaticMarkup(createElement(ClinicArnica, { site: s, seo: { heading: createElement("h1", null, s.name), intro: "INTRO", quickFacts: null } })).replace(/%2F/gi, "/");

describe("homoeopathy clinic design 1: Arnica (clinic slot t11)", () => {
  const arnica = CLINIC_DESIGNS.find((d) => d.key === "t11")!;

  it("is Design 1 for homoeopathy clinics only, in its own slot, with its own card colours", () => {
    expect(SLOT_KEYS.clinic).toContain("t11");
    expect(["t11", "t10", "t2", "classic"].map((key) => ({ type: "clinic", key })).sort(bySlot).map((x) => x.key)).toEqual(["classic", "t2", "t10", "t11"]);
    expect(SEED_TEMPLATE_SLOTS.clinic[10]).toBe("Arnica");
    expect(SEED_TEMPLATE_SLOTS.clinic).toHaveLength(SLOT_KEYS.clinic.length);
    expect(registry.clinic.t11).toBe(ClinicArnica);
    expect(arnica).toMatchObject({ name: "Arnica", value: "arnica", ready: true, sample: "amrut-homoeopathy", types: ["homeopathy"], audience: "Homoeopathy clinic" });
    expect(designNumber("clinic", arnica)).toBe(1);
    const homeo = DESIGN_GROUPS.clinic.find((g) => g.value === "homeopathy")!;
    expect(homeo.designs[0]).toMatchObject({ value: "arnica", ready: true, sampleHref: "/sample/clinic/amrut-homoeopathy" });
    expect(intakeDataSchema("clinic").parse({ websiteDesign: "arnica" }).websiteDesign).toBe("arnica");
    expect(siteDesignByValue("clinic", "arnica")?.key).toBe("t11");
    expect(siteDesignValue("clinic", "t11", "homeopathy")).toBe("arnica");
    expect(siteDesignPalette("clinic", "t11")?.primary).toBe("#3F5B45");
    expect(homeGallery().clinic.find((d) => d.value === "arnica")).toMatchObject({ n: 1, audience: "Homoeopathy clinic" });
    // Other clinic types are not offered Arnica.
    expect(DESIGN_GROUPS.clinic.find((g) => g.value === "ayurveda")!.designs.map((d) => d.value)).not.toContain("arnica");
  });

  it("renders every section from the clinic's details", () => {
    const html = render(site);
    for (const id of ['id="hero"', 'id="about"', 'id="homoeopathy"', 'id="treatments"', 'id="consultation"', 'id="guides"', 'id="doctors"', 'id="facilities"', 'id="timings"', 'id="gallery"', 'id="appointment"', 'id="contact"']) {
      expect(html, id).toContain(id);
    }
    expect(html).toContain('href="tel:+912000001301"');
    expect(html).toContain("ar-label");
    for (const d of site.doctors) expect(html).toContain(d.name);
    // Every service is in the page, under its group.
    for (const sv of site.services) expect(html).toContain(esc(sv.name));
    for (const g of ["Consultations", "Skin and hair", "Allergies and breathing", "Women&#x27;s health", "Children", "Digestion and other complaints"]) expect(html).toContain(`>${g}<`);
    // Notes: every article with its photo, an address of its own and its whole text in the page.
    for (const p of site.procedures) {
      expect(html).toContain(esc(p.name));
      expect(html).toContain(p.photo.url.split("/image/upload/").pop()!);
      expect(html).toContain(esc(p.description.split("\n")[0]!.slice(0, 60)));
    }
    expect(html).toContain('id="t-your-first-homoeopathic-consultation"');
    // Information about homoeopathy, and that it doesn't replace other care.
    expect(html).toContain("National Commission for Homoeopathy");
    expect(html).toContain("call 108");
    expect(html).toContain('href="/sample/clinic/amrut-homoeopathy/login"');
    // ("Before and after food" in the medicines note is fine; before/after photos or results are not.)
    expect(html).not.toMatch(/testimonial|\brating|★|before and after (?:photo|picture|result)|before\/after|no side effects|permanent cure|guarantee/i);
  });

  it("shows one doctor as a feature and several as cards", () => {
    const one = render(site);
    expect(one).toContain("Your homoeopath");
    const two = render({ ...site, doctors: [...site.doctors, { name: "Dr. Kiran Patil", specialty: "Homoeopathic physician", qualifications: "BHMS" }] });
    expect(two).toContain("your homoeopaths");
    expect(two).toContain("Dr. Kiran Patil");
    expect(two).toContain("KP");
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
    for (const id of ['id="treatments"', 'id="guides"', 'id="doctors"', 'id="timings"', 'id="facilities"', 'id="gallery"']) expect(html, id).not.toContain(id);
    for (const id of ['id="homoeopathy"', 'id="consultation"', 'id="appointment"']) expect(html, id).toContain(id);
    expect(html).toContain("/templates/arnica/about.jpg");
    expect(html).toContain("/templates/arnica/hero-1.jpg");
    expect(html).toContain("/templates/arnica/band.jpg");
  });

  it("keeps the design's own copy NMC-clean", () => {
    const html = render(site).replace(/<[^>]+>/g, " ");
    expect(scanText(html)).toEqual([]);
  });
});

describe("demo homoeopathy clinic (fixtures/demo-clinics/amrut-homoeopathy)", () => {
  it("is fictional, at /sample/clinic with a reserved subdomain and impossible phone numbers", () => {
    expect(DEMO_CLINICS).toContain(AMRUT_HOMOEOPATHY);
    expect(site).toMatchObject({ kind: "clinic", siteTemplateId: "t11", category: { slug: "homeopathy" } });
    expect(demoBase(AMRUT_HOMOEOPATHY)).toBe("/sample/clinic/amrut-homoeopathy");
    expect(SAMPLE_SUBDOMAINS[AMRUT_HOMOEOPATHY.subdomain]).toBe("clinic/amrut-homoeopathy");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(AMRUT_HOMOEOPATHY.subdomain);
    expect(demoClinicUid(AMRUT_HOMOEOPATHY)).toBe("MRC-100010");
    expect(AMRUT_HOMOEOPATHY.registration.number).toMatch(/^DEMO-/);
    for (const n of [...AMRUT_HOMOEOPATHY.phones, AMRUT_HOMOEOPATHY.whatsapp, ...AMRUT_HOMOEOPATHY.inquiries.map((q) => q.phone)]) expect(n).toMatch(/^200000\d{4}$/);
  });

  it("has every photo uploaded, no blank doctor photos and NMC-clean text", () => {
    const c = AMRUT_HOMOEOPATHY;
    expect(c.doctors.every((d) => d.photo)).toBe(true);
    const files = [
      c.logo.url,
      c.cover.url,
      ...c.doctors.map((d) => d.photo!.url),
      ...(c.procedures ?? []).map((p) => p.photo.url),
      ...c.gallery.map((g) => g.url),
      ...["hero-1", "hero-2", "hero-3", "about", "band"].map((f) => `/templates/arnica/${f}.jpg`),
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
    for (const t of texts) expect(t, t).not.toMatch(/\bcures?\b|no side effects|guarantee/i);
    for (const p of c.procedures ?? []) expect(p.description.length, p.name).toBeLessThanOrEqual(PHOTO_DESCRIPTION_MAX);
  });

  it("fits the clinic photo limit and feeds the demo dashboard editor with values it accepts", () => {
    const form = demoClinicForm(AMRUT_HOMOEOPATHY);
    expect(form.siteTemplateId).toBe("t11");
    for (const step of ["timings", "services", "extras", "gallery"] as const) {
      const r = sectionSchemas[step].safeParse(sectionPayload(step, form));
      expect(r.success, `${step}: ${r.success ? "" : JSON.stringify(r.error.issues.slice(0, 3))}`).toBe(true);
    }
    expect(form.gallery.filter((g) => g.description).length).toBe(AMRUT_HOMOEOPATHY.procedures!.length);
    expect(demoSiteEditorOptions().templates.find((t) => t.type === "clinic" && t.key === "t11")?.status).toBe("ready");
  });
});
