import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync } from "node:fs";
import { isUploadedDemoPhoto } from "@/lib/demo-photos";
import { RESERVED_SUBDOMAINS, SAMPLE_SUBDOMAINS } from "@/config/reserved";
import { SEED_TEMPLATE_SLOTS } from "@/data/masters";
import { DEMO_CLINICS, DEMO_PUBLIC_CLINICS, demoBase, demoClinicForm, demoClinicUid, demoSiteEditorOptions } from "@/fixtures/demo-clinics";
import { VATSALYA_HOSPITAL } from "@/fixtures/demo-clinics/vatsalya-hospital";
import { scanText } from "@/lib/compliance/scan";
import { sectionPayload, sectionSchemas } from "@/lib/establishments/form";
import { DESIGN_GROUPS, intakeDataSchema } from "@/lib/intake/form";
import HospitalGraceCare from "@/templates/hospital/t3";
import { HOSPITAL_DESIGNS, siteDesignByValue, siteDesignPalette, siteDesignValue } from "@/templates/site-designs";
import type { PublicEstablishment } from "@/templates/types";

const site = DEMO_PUBLIC_CLINICS["vatsalya-hospital"]!;
// next/image URL-encodes local paths in srcsets; decode slashes so tests can look for plain paths.
const render = (s: PublicEstablishment) =>
  renderToStaticMarkup(createElement(HospitalGraceCare, { site: s, seo: { heading: createElement("h1", null, s.name), intro: "INTRO", quickFacts: null } })).replace(/%2F/gi, "/");

describe("hospital design 2: Grace Care (hospital slot t3)", () => {
  it("is registered as Design 2 for every hospital type, with its own card colours", () => {
    expect(HOSPITAL_DESIGNS[1]).toMatchObject({ key: "t3", name: "Grace Care", value: "grace-care", ready: true, sample: "vatsalya-hospital" });
    expect(SEED_TEMPLATE_SLOTS.hospital[2]).toBe("Grace Care");
    for (const g of DESIGN_GROUPS.hospital) {
      expect(g.designs.map((d) => d.value).slice(0, 2), g.value).toEqual(["prime-care", "grace-care"]);
      expect(g.designs[1]).toMatchObject({ ready: true, sampleHref: "/sample/hospital/vatsalya-hospital" });
    }
    expect(intakeDataSchema("hospital").parse({ websiteDesign: "grace-care" }).websiteDesign).toBe("grace-care");
    expect(siteDesignByValue("hospital", "grace-care")?.key).toBe("t3");
    expect(siteDesignValue("hospital", "t3", "small-hospital")).toBe("grace-care");
    expect(siteDesignPalette("hospital", "t3")?.primary).toBe("#4B1D3F");
  });

  it("renders every section from the hospital's details", () => {
    const html = render(site);
    for (const id of [
      'id="hero"',
      'id="about"',
      'id="specialities"',
      'id="treatments"',
      'id="services"',
      'id="doctors"',
      'id="patient-info"',
      'id="facilities"',
      'id="gallery"',
      'id="appointment"',
      'id="contact"',
    ]) {
      expect(html, id).toContain(id);
    }
    expect(html).toContain('href="tel:+912000000500"');
    expect(html).toContain("Emergency 24×7");
    for (const d of site.departments) expect(html).toContain(d.name);
    for (const d of site.doctors) expect(html).toContain(d.name);
    // Treatments as stories: the first four, then "Show all".
    for (const p of site.procedures.slice(0, 4)) expect(html).toContain(p.name);
    expect(html).toContain(`Show all ${site.procedures.length} treatments`);
    expect(html).toContain("OPD hours"); // the first info tab
    expect(html).toContain('href="/sample/hospital/vatsalya-hospital/login"');
    expect(html).toContain("the hospital may call or message me");
    expect(html).not.toMatch(/testimonial|\brating|★/i);
  });

  it("hides what a hospital didn't give", () => {
    const html = render({
      ...site,
      emergencyPhone: undefined,
      is24x7: false,
      departments: [],
      procedures: [],
      beds: undefined,
      visitingHours: undefined,
      insurance: undefined,
      awards: [],
      gallery: [],
      facilities: [],
      equipment: [],
      timings: [],
    });
    for (const id of ['id="specialities"', 'id="treatments"', 'id="patient-info"', 'id="facilities"', 'id="gallery"']) expect(html, id).not.toContain(id);
    expect(html).not.toContain("Emergency 24×7");
    expect(html).toContain('id="doctors"');
  });
});

describe("demo hospital 2 (fixtures/demo-clinics/vatsalya-hospital)", () => {
  it("is fictional, at /sample/hospital with a reserved subdomain and impossible phone numbers", () => {
    expect(DEMO_CLINICS).toContain(VATSALYA_HOSPITAL);
    expect(site).toMatchObject({ kind: "hospital", siteTemplateId: "t3" });
    expect(demoBase(VATSALYA_HOSPITAL)).toBe("/sample/hospital/vatsalya-hospital");
    expect(SAMPLE_SUBDOMAINS[VATSALYA_HOSPITAL.subdomain]).toBe("hospital/vatsalya-hospital");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(VATSALYA_HOSPITAL.subdomain);
    expect(demoClinicUid(VATSALYA_HOSPITAL)).toBe("MRH-100002");
    expect(VATSALYA_HOSPITAL.registration.number).toMatch(/^DEMO-/);
    const numbers = [...VATSALYA_HOSPITAL.phones, VATSALYA_HOSPITAL.whatsapp, VATSALYA_HOSPITAL.emergencyPhone!, ...VATSALYA_HOSPITAL.inquiries.map((q) => q.phone)];
    for (const n of numbers) expect(n).toMatch(/^200000\d{4}$/);
    expect(site.beds?.total).toBeLessThanOrEqual(10);
  });

  it("has every photo on disk and NMC-clean text", () => {
    const h = VATSALYA_HOSPITAL;
    const files = [
      h.logo.url,
      h.cover.url,
      ...h.doctors.map((d) => d.photo?.url ?? "missing"),
      ...(h.procedures ?? []).map((p) => p.photo.url),
      ...h.gallery.map((g) => g.url),
      "/templates/grace-care/hero-1.jpg",
      "/templates/grace-care/hero-2.jpg",
      "/templates/grace-care/hero-3.jpg",
      "/templates/grace-care/about.jpg",
    ];
    for (const f of files) expect(isUploadedDemoPhoto(f) || existsSync(`public${f}`), f).toBe(true);
    const texts = [
      h.name,
      h.tagline,
      h.shortDescription,
      ...h.about,
      h.appointmentNote,
      h.visitingHours ?? "",
      ...h.services.flatMap((x) => [x.name, x.description ?? ""]),
      ...(h.departments ?? []).flatMap((x) => [x.name, x.description ?? ""]),
      ...(h.procedures ?? []).flatMap((x) => [x.name, x.description]),
    ];
    for (const t of texts) expect(scanText(t), t).toEqual([]);
  });

  it("feeds the demo dashboard editor with values the real editor accepts", () => {
    const form = demoClinicForm(VATSALYA_HOSPITAL);
    expect(form.kind).toBe("hospital");
    expect(form.siteTemplateId).toBe("t3");
    for (const step of ["timings", "services", "extras", "gallery"] as const) {
      const r = sectionSchemas[step].safeParse(sectionPayload(step, form));
      expect(r.success, `${step}: ${r.success ? "" : JSON.stringify(r.error.issues.slice(0, 3))}`).toBe(true);
    }
    expect(demoSiteEditorOptions().templates.find((t) => t.type === "hospital" && t.key === "t3")?.status).toBe("ready");
  });
});
