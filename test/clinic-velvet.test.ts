import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync } from "node:fs";
import { isUploadedDemoPhoto } from "@/lib/demo-photos";
import { RESERVED_SUBDOMAINS, SAMPLE_SUBDOMAINS } from "@/config/reserved";
import { SEED_TEMPLATE_SLOTS } from "@/data/masters";
import { DEMO_CLINICS, DEMO_PUBLIC_CLINICS, demoBase, demoClinicForm, demoClinicUid, demoSiteEditorOptions } from "@/fixtures/demo-clinics";
import { AABHA_CLINIC } from "@/fixtures/demo-clinics/aabha-clinic";
import { BASE_TEMPLATE_KEYS, DOCTOR_TEMPLATE_KEYS, SLOT_KEYS, TEMPLATE_KEYS } from "@/lib/constants";
import { scanText } from "@/lib/compliance/scan";
import { sectionPayload, sectionSchemas } from "@/lib/establishments/form";
import { homeGallery } from "@/lib/home-gallery";
import { DESIGN_GROUPS, intakeDataSchema } from "@/lib/intake/form";
import { PHOTO_DESCRIPTION_MAX } from "@/lib/procedures";
import ClinicVelvet from "@/templates/clinic/t6";
import { registry, resolveSiteTemplate } from "@/templates/registry";
import { CLINIC_DESIGNS, designNumber, siteDesignByValue, siteDesignPalette, siteDesignValue } from "@/templates/site-designs";
import type { PublicEstablishment } from "@/templates/types";

const site = DEMO_PUBLIC_CLINICS["aabha-clinic"]!;
// next/image URL-encodes local paths in srcsets; decode slashes so tests can look for plain paths.
const render = (s: PublicEstablishment) =>
  renderToStaticMarkup(createElement(ClinicVelvet, { site: s, seo: { heading: createElement("h1", null, s.name), intro: "INTRO", quickFacts: null } })).replace(/%2F/gi, "/");

describe("clinic slot t6 (the first extra specialty slot)", () => {
  it("exists for clinics and doctors (separate slots); hospitals keep their 5 slots", () => {
    expect(TEMPLATE_KEYS).toContain("t6");
    expect(SLOT_KEYS.clinic).toEqual([...BASE_TEMPLATE_KEYS, "t6", "t7", "t8", "t9", "t10", "t11", "t12", "t13", "t14", "t15", "t16"]);
    expect(SLOT_KEYS.portfolio).toEqual(DOCTOR_TEMPLATE_KEYS);
    expect(SLOT_KEYS.hospital).toEqual(BASE_TEMPLATE_KEYS);
    expect(SEED_TEMPLATE_SLOTS.clinic).toHaveLength(SLOT_KEYS.clinic.length);
    expect(SEED_TEMPLATE_SLOTS.clinic[5]).toBe("Velvet");
    expect(registry.clinic.t6).toBe(ClinicVelvet);
    // A hospital asked for t6 (or anything unknown) renders Classic.
    expect(resolveSiteTemplate("hospital", "t6")).toBe(registry.hospital.classic);
    expect(resolveSiteTemplate("clinic", "constructor")).toBe(registry.clinic.classic);
    expect(resolveSiteTemplate("clinic", "t6", { portfolio: [], clinic: ["classic"] })).toBe(registry.clinic.classic);
    expect(resolveSiteTemplate("clinic", "t6", { portfolio: [], clinic: ["classic", "t6"] })).toBe(ClinicVelvet);
    expect(
      demoSiteEditorOptions()
        .templates.filter((t) => t.type === "hospital")
        .map((t) => t.key),
    ).toEqual([...BASE_TEMPLATE_KEYS]);
  });
});

describe("skin clinic design 2: Velvet (clinic slot t6)", () => {
  const velvet = CLINIC_DESIGNS.find((d) => d.key === "t6")!;

  it("is Design 2 for skin clinics only, with its own card colours", () => {
    expect(velvet).toMatchObject({ name: "Velvet", value: "velvet", ready: true, sample: "aabha-clinic", types: ["skin"], audience: "Skin clinic" });
    expect(designNumber("clinic", velvet)).toBe(2);
    const skin = DESIGN_GROUPS.clinic.find((g) => g.value === "skin")!;
    expect(skin.designs[1]).toMatchObject({ value: "velvet", ready: true, sampleHref: "/sample/clinic/aabha-clinic" });
    expect(DESIGN_GROUPS.clinic.find((g) => g.value === "general-opd")!.designs.map((d) => d.value)).not.toContain("velvet");
    expect(intakeDataSchema("clinic").parse({ websiteDesign: "velvet" }).websiteDesign).toBe("velvet");
    expect(siteDesignByValue("clinic", "velvet")?.key).toBe("t6");
    expect(siteDesignValue("clinic", "t6", "skin")).toBe("velvet");
    expect(siteDesignPalette("clinic", "t6")?.primary).toBe("#17131A");
    expect(homeGallery().clinic.find((d) => d.value === "velvet")).toMatchObject({ n: 2, audience: "Skin clinic" });
  });

  it("renders every section from the clinic's details", () => {
    const html = render(site);
    for (const id of [
      'id="hero"',
      'id="about"',
      'id="treatments"',
      'id="journal"',
      'id="doctors"',
      'id="timings"',
      'id="facilities"',
      'id="gallery"',
      'id="appointment"',
      'id="contact"',
    ]) {
      expect(html, id).toContain(id);
    }
    expect(html).toContain('href="tel:+912000000801"');
    expect(html).toContain("Dr. Anjali Rao");
    // Every service is in the page, closed rows included.
    for (const sv of site.services) expect(html).toContain(sv.name);
    // Journal: every article with its photo, an address of its own and its whole text in the page.
    for (const p of site.procedures) {
      expect(html).toContain(p.name);
      expect(html).toContain(p.photo.url.split("/image/upload/").pop()!); // the loader adds resize settings before the path
      expect(html).toContain(p.description.split("\n")[0]!.slice(0, 60));
    }
    expect(html).toContain('id="t-skin-analysis"');
    expect(html).toContain('href="/sample/clinic/aabha-clinic/login"');
    expect(html).not.toMatch(/testimonial|\brating|★|before and after|before\/after/i);
  });

  it("lays out several doctors as cards and hides what a clinic didn't give", () => {
    const two = render({ ...site, doctors: [...site.doctors, { name: "Dr. Kiran Sawant", specialty: "Dermatologist" }] });
    expect(two).toContain("Meet the");
    expect(two).toContain("Dr. Kiran Sawant");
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
    });
    for (const id of ['id="treatments"', 'id="journal"', 'id="doctors"', 'id="timings"', 'id="facilities"', 'id="gallery"']) expect(html, id).not.toContain(id);
    expect(html).toContain('id="appointment"');
    expect(html).toContain("/templates/velvet/about.jpg");
  });
});

describe("demo skin clinic (fixtures/demo-clinics/aabha-clinic)", () => {
  it("is fictional, at /sample/clinic with a reserved subdomain and impossible phone numbers", () => {
    expect(DEMO_CLINICS).toContain(AABHA_CLINIC);
    expect(site).toMatchObject({ kind: "clinic", siteTemplateId: "t6", category: { slug: "skin" } });
    expect(demoBase(AABHA_CLINIC)).toBe("/sample/clinic/aabha-clinic");
    expect(SAMPLE_SUBDOMAINS[AABHA_CLINIC.subdomain]).toBe("clinic/aabha-clinic");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(AABHA_CLINIC.subdomain);
    expect(demoClinicUid(AABHA_CLINIC)).toBe("MRC-100005");
    expect(AABHA_CLINIC.registration.number).toMatch(/^DEMO-/);
    for (const n of [...AABHA_CLINIC.phones, AABHA_CLINIC.whatsapp, ...AABHA_CLINIC.inquiries.map((q) => q.phone)]) expect(n).toMatch(/^200000\d{4}$/);
  });

  it("has every photo on disk, no blank doctor photos and NMC-clean text", () => {
    const c = AABHA_CLINIC;
    expect(c.doctors.every((d) => d.photo)).toBe(true);
    const files = [
      c.logo.url,
      c.cover.url,
      ...c.doctors.map((d) => d.photo!.url),
      ...(c.procedures ?? []).map((p) => p.photo.url),
      ...c.gallery.map((g) => g.url),
      ...["hero-1", "hero-2", "hero-3", "band", "about"].map((f) => `/templates/velvet/${f}.jpg`),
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
    for (const p of c.procedures ?? []) expect(p.description.length, p.name).toBeLessThanOrEqual(PHOTO_DESCRIPTION_MAX);
  });

  it("fits the clinic photo limit and feeds the demo dashboard editor with values it accepts", () => {
    const form = demoClinicForm(AABHA_CLINIC);
    expect(form.siteTemplateId).toBe("t6");
    for (const step of ["timings", "services", "extras", "gallery"] as const) {
      const r = sectionSchemas[step].safeParse(sectionPayload(step, form));
      expect(r.success, `${step}: ${r.success ? "" : JSON.stringify(r.error.issues.slice(0, 3))}`).toBe(true);
    }
    expect(form.gallery.filter((g) => g.description).length).toBe(AABHA_CLINIC.procedures!.length);
    expect(demoSiteEditorOptions().templates.find((t) => t.type === "clinic" && t.key === "t6")?.status).toBe("ready");
  });
});
