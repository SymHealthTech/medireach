import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync } from "node:fs";
import { isUploadedDemoPhoto } from "@/lib/demo-photos";
import { RESERVED_SUBDOMAINS, SAMPLE_SUBDOMAINS } from "@/config/reserved";
import { SEED_TEMPLATE_SLOTS } from "@/data/masters";
import { DEMO_CLINICS, DEMO_PUBLIC_CLINICS, demoBase, demoClinicForm, demoClinicUid, demoSiteEditorOptions } from "@/fixtures/demo-clinics";
import { KHUSHI_DENTAL } from "@/fixtures/demo-clinics/khushi-dental";
import { bySlot, SLOT_KEYS } from "@/lib/constants";
import { scanText } from "@/lib/compliance/scan";
import { sectionPayload, sectionSchemas } from "@/lib/establishments/form";
import { comingSoonClinicTypes, homeGallery } from "@/lib/home-gallery";
import { DESIGN_GROUPS, intakeDataSchema } from "@/lib/intake/form";
import { PHOTO_DESCRIPTION_MAX } from "@/lib/procedures";
import ClinicSorbet from "@/templates/clinic/t10";
import { registry } from "@/templates/registry";
import { CLINIC_DESIGNS, designNumber, siteDesignByValue, siteDesignPalette, siteDesignValue } from "@/templates/site-designs";
import type { PublicEstablishment } from "@/templates/types";

const site = DEMO_PUBLIC_CLINICS["khushi-dental"]!;
/** Text as React writes it into HTML (apostrophes escaped). */
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;");
// next/image URL-encodes local paths in srcsets; decode slashes so tests can look for plain paths.
const render = (s: PublicEstablishment) =>
  renderToStaticMarkup(createElement(ClinicSorbet, { site: s, seo: { heading: createElement("h1", null, s.name), intro: "INTRO", quickFacts: null } })).replace(/%2F/gi, "/");

describe("dental clinic design 3: Sorbet (clinic slot t10)", () => {
  const sorbet = CLINIC_DESIGNS.find((d) => d.key === "t10")!;

  it("is Design 3 for dental clinics only, in its own slot, with its own card colours", () => {
    expect(SLOT_KEYS.clinic).toContain("t10");
    // The first two-digit slot: lists sort by slot position, not as text ("t10" < "t2").
    expect(["t10", "t2", "classic", "t9"].map((key) => ({ type: "clinic", key })).sort(bySlot).map((x) => x.key)).toEqual(["classic", "t2", "t9", "t10"]);
    expect(SEED_TEMPLATE_SLOTS.clinic[9]).toBe("Sorbet");
    expect(SEED_TEMPLATE_SLOTS.clinic).toHaveLength(SLOT_KEYS.clinic.length);
    expect(registry.clinic.t10).toBe(ClinicSorbet);
    expect(sorbet).toMatchObject({ name: "Sorbet", value: "sorbet", ready: true, sample: "khushi-dental", types: ["dental"], audience: "Dental clinic" });
    expect(designNumber("clinic", sorbet)).toBe(3);
    const dental = DESIGN_GROUPS.clinic.find((g) => g.value === "dental")!;
    expect(dental.designs[2]).toMatchObject({ value: "sorbet", ready: true, sampleHref: "/sample/clinic/khushi-dental" });
    expect(intakeDataSchema("clinic").parse({ websiteDesign: "sorbet" }).websiteDesign).toBe("sorbet");
    expect(siteDesignByValue("clinic", "sorbet")?.key).toBe("t10");
    expect(siteDesignValue("clinic", "t10", "dental")).toBe("sorbet");
    expect(siteDesignPalette("clinic", "t10")?.primary).toBe("#2B2251");
    expect(homeGallery().clinic.find((d) => d.value === "sorbet")).toMatchObject({ n: 3, audience: "Dental clinic" });
    expect(comingSoonClinicTypes().map((t) => t.value)).not.toContain("dental");
    // Other clinic types are not offered Sorbet.
    expect(DESIGN_GROUPS.clinic.find((g) => g.value === "skin")!.designs.map((d) => d.value)).not.toContain("sorbet");
  });

  it("renders every section from the clinic's details", () => {
    const html = render(site);
    for (const id of ['id="hero"', 'id="about"', 'id="treatments"', 'id="guides"', 'id="doctors"', 'id="facilities"', 'id="timings"', 'id="gallery"', 'id="appointment"', 'id="contact"']) {
      expect(html, id).toContain(id);
    }
    expect(html).toContain('href="tel:+912000001201"');
    expect(html).toContain("sb-blob");
    for (const d of site.doctors) expect(html).toContain(d.name);
    // Every group is a tab and every service is in the page (inactive tabs are hidden, not left out).
    for (const sv of site.services) expect(html).toContain(esc(sv.name));
    for (const g of ["For children", "Braces", "Check-ups and cleaning", "Fillings, root canals and crowns"]) expect(html).toContain(`>${g}<`);
    // Groups are native details: the first is open, every treatment is in the page.
    expect(html).toMatch(/<details[^>]*open/);
    // Guides: every article with its photo, an address of its own and its whole text in the page.
    for (const p of site.procedures) {
      expect(html).toContain(esc(p.name));
      expect(html).toContain(p.photo.url.split("/image/upload/").pop()!);
      expect(html).toContain(esc(p.description.split("\n")[0]!.slice(0, 60)));
    }
    expect(html).toContain('id="t-your-child-s-first-visit"');
    expect(html).toContain('href="/sample/clinic/khushi-dental/login"');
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
    expect(html).toContain("/templates/sorbet/about.jpg");
    expect(html).toContain("/templates/sorbet/blob-1.jpg");
  });
});

describe("demo family dental clinic (fixtures/demo-clinics/khushi-dental)", () => {
  it("is fictional, at /sample/clinic with a reserved subdomain and impossible phone numbers", () => {
    expect(DEMO_CLINICS).toContain(KHUSHI_DENTAL);
    expect(site).toMatchObject({ kind: "clinic", siteTemplateId: "t10", category: { slug: "dental" } });
    expect(demoBase(KHUSHI_DENTAL)).toBe("/sample/clinic/khushi-dental");
    expect(SAMPLE_SUBDOMAINS[KHUSHI_DENTAL.subdomain]).toBe("clinic/khushi-dental");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(KHUSHI_DENTAL.subdomain);
    expect(demoClinicUid(KHUSHI_DENTAL)).toBe("MRC-100009");
    expect(KHUSHI_DENTAL.registration.number).toMatch(/^DEMO-/);
    for (const n of [...KHUSHI_DENTAL.phones, KHUSHI_DENTAL.whatsapp, ...KHUSHI_DENTAL.inquiries.map((q) => q.phone)]) expect(n).toMatch(/^200000\d{4}$/);
  });

  it("has every photo uploaded, no blank doctor photos and NMC-clean text", () => {
    const c = KHUSHI_DENTAL;
    expect(c.doctors.every((d) => d.photo)).toBe(true);
    const files = [
      c.logo.url,
      c.cover.url,
      ...c.doctors.map((d) => d.photo!.url),
      ...(c.procedures ?? []).map((p) => p.photo.url),
      ...c.gallery.map((g) => g.url),
      ...["blob-1", "blob-2", "blob-3", "about", "band"].map((f) => `/templates/sorbet/${f}.jpg`),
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
    const form = demoClinicForm(KHUSHI_DENTAL);
    expect(form.siteTemplateId).toBe("t10");
    for (const step of ["timings", "services", "extras", "gallery"] as const) {
      const r = sectionSchemas[step].safeParse(sectionPayload(step, form));
      expect(r.success, `${step}: ${r.success ? "" : JSON.stringify(r.error.issues.slice(0, 3))}`).toBe(true);
    }
    expect(form.gallery.filter((g) => g.description).length).toBe(KHUSHI_DENTAL.procedures!.length);
    expect(demoSiteEditorOptions().templates.find((t) => t.type === "clinic" && t.key === "t10")?.status).toBe("ready");
  });
});
