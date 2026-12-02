import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync } from "node:fs";
import { isUploadedDemoPhoto } from "@/lib/demo-photos";
import { RESERVED_SUBDOMAINS, SAMPLE_SUBDOMAINS } from "@/config/reserved";
import { SEED_TEMPLATE_SLOTS } from "@/data/masters";
import { DEMO_CLINICS, DEMO_PUBLIC_CLINICS, demoBase, demoClinicForm, demoClinicUid, demoSiteEditorOptions } from "@/fixtures/demo-clinics";
import { TVACHA_CLINIC } from "@/fixtures/demo-clinics/tvacha-clinic";
import { scanText } from "@/lib/compliance/scan";
import { sectionPayload, sectionSchemas } from "@/lib/establishments/form";
import { comingSoonClinicTypes, homeGallery } from "@/lib/home-gallery";
import { DESIGN_GROUPS, intakeDataSchema } from "@/lib/intake/form";
import { PHOTO_DESCRIPTION_MAX } from "@/lib/procedures";
import ClinicRadiance from "@/templates/clinic/t5";
import { CLINIC_DESIGNS, designNumber, designPeers, siteDesignByValue, siteDesignPalette, siteDesignValue } from "@/templates/site-designs";
import type { PublicEstablishment } from "@/templates/types";

const site = DEMO_PUBLIC_CLINICS["tvacha-clinic"]!;
// next/image URL-encodes local paths in srcsets; decode slashes so tests can look for plain paths.
const render = (s: PublicEstablishment) =>
  renderToStaticMarkup(createElement(ClinicRadiance, { site: s, seo: { heading: createElement("h1", null, s.name), intro: "INTRO", quickFacts: null } })).replace(/%2F/gi, "/");

describe("skin clinic design 1: Radiance (clinic slot t5)", () => {
  const radiance = CLINIC_DESIGNS.find((d) => d.key === "t5")!;

  it("is Design 1 for skin clinics only, with its own card colours", () => {
    expect(radiance).toMatchObject({ name: "Radiance", value: "radiance", ready: true, sample: "tvacha-clinic", types: ["skin"], audience: "Skin clinic" });
    expect(SEED_TEMPLATE_SLOTS.clinic[4]).toBe("Radiance");
    const skin = DESIGN_GROUPS.clinic.find((g) => g.value === "skin")!;
    expect(skin.designs[0]).toMatchObject({ value: "radiance", ready: true, sampleHref: "/sample/clinic/tvacha-clinic" });
    expect(skin.designs.map((d) => [d.value, d.ready])).toEqual([["radiance", true], ["velvet", true], ["aura", true]]);
    // General clinics keep their three designs.
    expect(DESIGN_GROUPS.clinic.find((g) => g.value === "general-opd")!.designs.map((d) => d.value)).toEqual(["fresh-wellness", "bright-care", "emerald-care"]);
    expect(designPeers("clinic", radiance).map((d) => d.value)).toEqual(["radiance", "velvet", "aura"]);
    expect(designNumber("clinic", radiance)).toBe(1);
    expect(designNumber("clinic", CLINIC_DESIGNS.find((d) => d.value === "emerald-care")!)).toBe(3);
    expect(intakeDataSchema("clinic").parse({ websiteDesign: "radiance" }).websiteDesign).toBe("radiance");
    expect(siteDesignByValue("clinic", "radiance")?.key).toBe("t5");
    expect(siteDesignValue("clinic", "t5", "skin")).toBe("radiance");
    expect(siteDesignPalette("clinic", "t5")?.primary).toBe("#33212A");
    expect(comingSoonClinicTypes().map((t) => t.value)).not.toContain("skin");
    expect(homeGallery().clinic.find((d) => d.value === "radiance")).toMatchObject({ n: 1, audience: "Skin clinic" });
  });

  it("renders every section from the clinic's details", () => {
    const html = render(site);
    for (const id of ['id="hero"', 'id="about"', 'id="treatments"', 'id="journal"', 'id="doctors"', 'id="timings"', 'id="facilities"', 'id="gallery"', 'id="appointment"', 'id="contact"']) {
      expect(html, id).toContain(id);
    }
    expect(html).toContain('href="tel:+912000000701"');
    for (const d of site.doctors) expect(html).toContain(d.name);
    // Journal: every article with its photo, an address of its own and its whole text in the page.
    for (const p of site.procedures) {
      expect(html).toContain(p.name);
      expect(html).toContain(p.photo.url.split("/image/upload/").pop()!); // the loader adds resize settings before the path
      expect(html).toContain(p.description.split("\n")[0]!.slice(0, 60));
    }
    expect(html).toContain('id="t-chemical-peels"');
    expect(html).toContain("Featured treatment");
    expect(html).toContain('href="/sample/clinic/tvacha-clinic/login"');
    expect(html).not.toMatch(/testimonial|\brating|★|before and after|before\/after/i);
  });

  it("hides what a clinic didn't give", () => {
    const html = render({ ...site, procedures: [], gallery: [], facilities: [], equipment: [], awards: [], insurance: undefined, timings: [], services: [], doctors: [], logo: undefined });
    for (const id of ['id="treatments"', 'id="journal"', 'id="doctors"', 'id="timings"', 'id="facilities"', 'id="gallery"']) expect(html, id).not.toContain(id);
    expect(html).toContain('id="appointment"');
    expect(html).toContain("/templates/radiance/about.jpg");
  });
});

describe("demo skin clinic (fixtures/demo-clinics/tvacha-clinic)", () => {
  it("is fictional, at /sample/clinic with a reserved subdomain and impossible phone numbers", () => {
    expect(DEMO_CLINICS).toContain(TVACHA_CLINIC);
    expect(site).toMatchObject({ kind: "clinic", siteTemplateId: "t5", category: { slug: "skin" } });
    expect(demoBase(TVACHA_CLINIC)).toBe("/sample/clinic/tvacha-clinic");
    expect(SAMPLE_SUBDOMAINS[TVACHA_CLINIC.subdomain]).toBe("clinic/tvacha-clinic");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(TVACHA_CLINIC.subdomain);
    expect(demoClinicUid(TVACHA_CLINIC)).toBe("MRC-100004");
    expect(TVACHA_CLINIC.registration.number).toMatch(/^DEMO-/);
    for (const n of [...TVACHA_CLINIC.phones, TVACHA_CLINIC.whatsapp, ...TVACHA_CLINIC.inquiries.map((q) => q.phone)]) expect(n).toMatch(/^200000\d{4}$/);
  });

  it("has every photo on disk, no blank doctor photos and NMC-clean text", () => {
    const c = TVACHA_CLINIC;
    expect(c.doctors.every((d) => d.photo)).toBe(true);
    const files = [
      c.logo.url,
      c.cover.url,
      ...c.doctors.map((d) => d.photo!.url),
      ...(c.procedures ?? []).map((p) => p.photo.url),
      ...c.gallery.map((g) => g.url),
      ...["hero-1", "hero-2", "hero-3", "band", "about"].map((f) => `/templates/radiance/${f}.jpg`),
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
    const form = demoClinicForm(TVACHA_CLINIC);
    expect(form.siteTemplateId).toBe("t5");
    for (const step of ["timings", "services", "extras", "gallery"] as const) {
      const r = sectionSchemas[step].safeParse(sectionPayload(step, form));
      expect(r.success, `${step}: ${r.success ? "" : JSON.stringify(r.error.issues.slice(0, 3))}`).toBe(true);
    }
    expect(form.gallery.filter((g) => g.description).length).toBe(TVACHA_CLINIC.procedures!.length);
    expect(demoSiteEditorOptions().templates.find((t) => t.type === "clinic" && t.key === "t5")?.status).toBe("ready");
  });
});
