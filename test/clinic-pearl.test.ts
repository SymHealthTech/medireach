import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync } from "node:fs";
import { isUploadedDemoPhoto } from "@/lib/demo-photos";
import { RESERVED_SUBDOMAINS, SAMPLE_SUBDOMAINS } from "@/config/reserved";
import { SEED_TEMPLATE_SLOTS } from "@/data/masters";
import { DEMO_CLINICS, DEMO_PUBLIC_CLINICS, demoBase, demoClinicForm, demoClinicUid, demoSiteEditorOptions } from "@/fixtures/demo-clinics";
import { MUSKAAN_DENTAL } from "@/fixtures/demo-clinics/muskaan-dental";
import { SLOT_KEYS } from "@/lib/constants";
import { scanText } from "@/lib/compliance/scan";
import { sectionPayload, sectionSchemas } from "@/lib/establishments/form";
import { comingSoonClinicTypes, homeGallery } from "@/lib/home-gallery";
import { DESIGN_GROUPS, intakeDataSchema } from "@/lib/intake/form";
import { PHOTO_DESCRIPTION_MAX } from "@/lib/procedures";
import ClinicPearl from "@/templates/clinic/t8";
import { registry } from "@/templates/registry";
import { CLINIC_DESIGNS, designNumber, siteDesignByValue, siteDesignPalette, siteDesignValue } from "@/templates/site-designs";
import type { PublicEstablishment } from "@/templates/types";

const site = DEMO_PUBLIC_CLINICS["muskaan-dental"]!;
/** Text as React writes it into HTML (apostrophes escaped). */
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;");
// next/image URL-encodes local paths in srcsets; decode slashes so tests can look for plain paths.
const render = (s: PublicEstablishment) =>
  renderToStaticMarkup(createElement(ClinicPearl, { site: s, seo: { heading: createElement("h1", null, s.name), intro: "INTRO", quickFacts: null } })).replace(/%2F/gi, "/");

describe("dental clinic design 1: Pearl (clinic slot t8)", () => {
  const pearl = CLINIC_DESIGNS.find((d) => d.key === "t8")!;

  it("is Design 1 for dental clinics only, in its own slot, with its own card colours", () => {
    expect(SLOT_KEYS.clinic).toContain("t8");
    expect(SEED_TEMPLATE_SLOTS.clinic[7]).toBe("Pearl");
    expect(SEED_TEMPLATE_SLOTS.clinic).toHaveLength(SLOT_KEYS.clinic.length);
    expect(registry.clinic.t8).toBe(ClinicPearl);
    expect(pearl).toMatchObject({ name: "Pearl", value: "pearl", ready: true, sample: "muskaan-dental", types: ["dental"], audience: "Dental clinic" });
    expect(designNumber("clinic", pearl)).toBe(1);
    const dental = DESIGN_GROUPS.clinic.find((g) => g.value === "dental")!;
    expect(dental.designs[0]).toMatchObject({ value: "pearl", ready: true, sampleHref: "/sample/clinic/muskaan-dental" });
    expect(intakeDataSchema("clinic").parse({ websiteDesign: "pearl" }).websiteDesign).toBe("pearl");
    expect(siteDesignByValue("clinic", "pearl")?.key).toBe("t8");
    expect(siteDesignValue("clinic", "t8", "dental")).toBe("pearl");
    expect(siteDesignPalette("clinic", "t8")?.primary).toBe("#0B2B40");
    expect(homeGallery().clinic.find((d) => d.value === "pearl")).toMatchObject({ n: 1, audience: "Dental clinic" });
    expect(comingSoonClinicTypes().map((t) => t.value)).not.toContain("dental");
    // Other clinic types are not offered Pearl.
    expect(DESIGN_GROUPS.clinic.find((g) => g.value === "skin")!.designs.map((d) => d.value)).not.toContain("pearl");
  });

  it("renders every section from the clinic's details", () => {
    const html = render(site);
    for (const id of ['id="hero"', 'id="about"', 'id="treatments"', 'id="guides"', 'id="doctors"', 'id="facilities"', 'id="timings"', 'id="gallery"', 'id="appointment"', 'id="contact"']) {
      expect(html, id).toContain(id);
    }
    expect(html).toContain('href="tel:+912000001001"');
    expect(html).toContain('id="pl-tooth-clip"');
    for (const d of site.doctors) expect(html).toContain(d.name);
    // Every group is a tab and every service is in the page (inactive tabs are hidden, not left out).
    for (const sv of site.services) expect(html).toContain(esc(sv.name));
    for (const g of ["Check-ups and cleaning", "Fillings and root canals", "Braces and aligners", "Implants and dentures"]) expect(html).toContain(`<span>${g}</span>`);
    // Guides: every article with its photo, an address of its own and its whole text in the page.
    for (const p of site.procedures) {
      expect(html).toContain(esc(p.name));
      expect(html).toContain(p.photo.url.split("/image/upload/").pop()!);
      expect(html).toContain(esc(p.description.split("\n")[0]!.slice(0, 60)));
    }
    expect(html).toContain('id="t-root-canal-treatment"');
    expect(html).toContain('href="/sample/clinic/muskaan-dental/login"');
    expect(html).not.toMatch(/testimonial|\brating|★|before and after|before\/after|painless/i);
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
    expect(html).toContain('id="appointment"');
    expect(html).toContain("/templates/pearl/about.jpg");
    expect(html).toContain("/templates/pearl/hero-1.jpg");
  });
});

describe("demo dental clinic (fixtures/demo-clinics/muskaan-dental)", () => {
  it("is fictional, at /sample/clinic with a reserved subdomain and impossible phone numbers", () => {
    expect(DEMO_CLINICS).toContain(MUSKAAN_DENTAL);
    expect(site).toMatchObject({ kind: "clinic", siteTemplateId: "t8", category: { slug: "dental" } });
    expect(demoBase(MUSKAAN_DENTAL)).toBe("/sample/clinic/muskaan-dental");
    expect(SAMPLE_SUBDOMAINS[MUSKAAN_DENTAL.subdomain]).toBe("clinic/muskaan-dental");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(MUSKAAN_DENTAL.subdomain);
    expect(demoClinicUid(MUSKAAN_DENTAL)).toBe("MRC-100007");
    expect(MUSKAAN_DENTAL.registration.number).toMatch(/^DEMO-/);
    for (const n of [...MUSKAAN_DENTAL.phones, MUSKAAN_DENTAL.whatsapp, ...MUSKAAN_DENTAL.inquiries.map((q) => q.phone)]) expect(n).toMatch(/^200000\d{4}$/);
  });

  it("has every photo uploaded, no blank doctor photos and NMC-clean text", () => {
    const c = MUSKAAN_DENTAL;
    expect(c.doctors.every((d) => d.photo)).toBe(true);
    const files = [
      c.logo.url,
      c.cover.url,
      ...c.doctors.map((d) => d.photo!.url),
      ...(c.procedures ?? []).map((p) => p.photo.url),
      ...c.gallery.map((g) => g.url),
      ...["hero-1", "hero-2", "hero-3", "about", "band"].map((f) => `/templates/pearl/${f}.jpg`),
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
    const form = demoClinicForm(MUSKAAN_DENTAL);
    expect(form.siteTemplateId).toBe("t8");
    for (const step of ["timings", "services", "extras", "gallery"] as const) {
      const r = sectionSchemas[step].safeParse(sectionPayload(step, form));
      expect(r.success, `${step}: ${r.success ? "" : JSON.stringify(r.error.issues.slice(0, 3))}`).toBe(true);
    }
    expect(form.gallery.filter((g) => g.description).length).toBe(MUSKAAN_DENTAL.procedures!.length);
    expect(demoSiteEditorOptions().templates.find((t) => t.type === "clinic" && t.key === "t8")?.status).toBe("ready");
  });
});
