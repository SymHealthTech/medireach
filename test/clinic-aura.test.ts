import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync } from "node:fs";
import { isUploadedDemoPhoto } from "@/lib/demo-photos";
import { RESERVED_SUBDOMAINS, SAMPLE_SUBDOMAINS } from "@/config/reserved";
import { SEED_TEMPLATE_SLOTS } from "@/data/masters";
import { DEMO_CLINICS, DEMO_PUBLIC_CLINICS, demoBase, demoClinicForm, demoClinicUid, demoSiteEditorOptions } from "@/fixtures/demo-clinics";
import { KANTI_CLINIC } from "@/fixtures/demo-clinics/kanti-clinic";
import { SLOT_KEYS } from "@/lib/constants";
import { scanText } from "@/lib/compliance/scan";
import { sectionPayload, sectionSchemas } from "@/lib/establishments/form";
import { comingSoonClinicTypes, homeGallery } from "@/lib/home-gallery";
import { DESIGN_GROUPS, intakeDataSchema } from "@/lib/intake/form";
import { PHOTO_DESCRIPTION_MAX } from "@/lib/procedures";
import ClinicAura from "@/templates/clinic/t7";
import { registry } from "@/templates/registry";
import { CLINIC_DESIGNS, designNumber, siteDesignByValue, siteDesignPalette, siteDesignValue } from "@/templates/site-designs";
import type { PublicEstablishment } from "@/templates/types";

const site = DEMO_PUBLIC_CLINICS["kanti-clinic"]!;
// next/image URL-encodes local paths in srcsets; decode slashes so tests can look for plain paths.
const render = (s: PublicEstablishment) =>
  renderToStaticMarkup(createElement(ClinicAura, { site: s, seo: { heading: createElement("h1", null, s.name), intro: "INTRO", quickFacts: null } })).replace(/%2F/gi, "/");

describe("skin clinic design 3: Aura (clinic slot t7)", () => {
  const aura = CLINIC_DESIGNS.find((d) => d.key === "t7")!;

  it("is Design 3 for skin clinics only, in its own slot, with its own card colours", () => {
    expect(SLOT_KEYS.clinic).toContain("t7");
    expect(SEED_TEMPLATE_SLOTS.clinic[6]).toBe("Aura");
    expect(registry.clinic.t7).toBe(ClinicAura);
    expect(aura).toMatchObject({ name: "Aura", value: "aura", ready: true, sample: "kanti-clinic", types: ["skin"], audience: "Skin clinic" });
    expect(designNumber("clinic", aura)).toBe(3);
    const skin = DESIGN_GROUPS.clinic.find((g) => g.value === "skin")!;
    expect(skin.designs[2]).toMatchObject({ value: "aura", ready: true, sampleHref: "/sample/clinic/kanti-clinic" });
    expect(intakeDataSchema("clinic").parse({ websiteDesign: "aura" }).websiteDesign).toBe("aura");
    expect(siteDesignByValue("clinic", "aura")?.key).toBe("t7");
    expect(siteDesignValue("clinic", "t7", "skin")).toBe("aura");
    expect(siteDesignPalette("clinic", "t7")?.primary).toBe("#2F3527");
    expect(homeGallery().clinic.find((d) => d.value === "aura")).toMatchObject({ n: 3, audience: "Skin clinic" });
    expect(comingSoonClinicTypes().map((t) => t.value)).not.toContain("skin");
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
    expect(html).toContain('href="tel:+912000000901"');
    for (const d of site.doctors) expect(html).toContain(d.name);
    // Every service and its group are visible in the colour blocks.
    for (const sv of site.services) expect(html).toContain(sv.name);
    for (const g of ["Skin", "Hair and scalp", "Nails", "Procedures"]) expect(html).toContain(`>${g}</h3>`);
    // Notes: every article with its photo, an address of its own and its whole text in the page.
    for (const p of site.procedures) {
      expect(html).toContain(p.name);
      expect(html).toContain(p.photo.url.split("/image/upload/").pop()!); // the loader adds resize settings before the path
      expect(html).toContain(p.description.split("\n")[0]!.slice(0, 60));
    }
    expect(html).toContain('id="t-chemical-peels"');
    expect(html).toContain('href="/sample/clinic/kanti-clinic/login"');
    expect(html).not.toMatch(/testimonial|\brating|★|before and after|before\/after/i);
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
    });
    for (const id of ['id="treatments"', 'id="journal"', 'id="doctors"', 'id="timings"', 'id="facilities"', 'id="gallery"']) expect(html, id).not.toContain(id);
    expect(html).toContain('id="appointment"');
    expect(html).toContain("/templates/aura/about.jpg");
  });
});

describe("demo skin clinic (fixtures/demo-clinics/kanti-clinic)", () => {
  it("is fictional, at /sample/clinic with a reserved subdomain and impossible phone numbers", () => {
    expect(DEMO_CLINICS).toContain(KANTI_CLINIC);
    expect(site).toMatchObject({ kind: "clinic", siteTemplateId: "t7", category: { slug: "skin" } });
    expect(demoBase(KANTI_CLINIC)).toBe("/sample/clinic/kanti-clinic");
    expect(SAMPLE_SUBDOMAINS[KANTI_CLINIC.subdomain]).toBe("clinic/kanti-clinic");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(KANTI_CLINIC.subdomain);
    expect(demoClinicUid(KANTI_CLINIC)).toBe("MRC-100006");
    expect(KANTI_CLINIC.registration.number).toMatch(/^DEMO-/);
    for (const n of [...KANTI_CLINIC.phones, KANTI_CLINIC.whatsapp, ...KANTI_CLINIC.inquiries.map((q) => q.phone)]) expect(n).toMatch(/^200000\d{4}$/);
  });

  it("has every photo on disk, no blank doctor photos and NMC-clean text", () => {
    const c = KANTI_CLINIC;
    expect(c.doctors.every((d) => d.photo)).toBe(true);
    const files = [
      c.logo.url,
      c.cover.url,
      ...c.doctors.map((d) => d.photo!.url),
      ...(c.procedures ?? []).map((p) => p.photo.url),
      ...c.gallery.map((g) => g.url),
      ...["reel-1", "reel-2", "reel-4", "reel-5", "reel-6", "band", "about"].map((f) => `/templates/aura/${f}.jpg`),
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
    const form = demoClinicForm(KANTI_CLINIC);
    expect(form.siteTemplateId).toBe("t7");
    for (const step of ["timings", "services", "extras", "gallery"] as const) {
      const r = sectionSchemas[step].safeParse(sectionPayload(step, form));
      expect(r.success, `${step}: ${r.success ? "" : JSON.stringify(r.error.issues.slice(0, 3))}`).toBe(true);
    }
    expect(form.gallery.filter((g) => g.description).length).toBe(KANTI_CLINIC.procedures!.length);
    expect(demoSiteEditorOptions().templates.find((t) => t.type === "clinic" && t.key === "t7")?.status).toBe("ready");
  });
});
