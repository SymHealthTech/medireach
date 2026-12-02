import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync } from "node:fs";
import { isUploadedDemoPhoto } from "@/lib/demo-photos";
import { RESERVED_SUBDOMAINS, SAMPLE_SUBDOMAINS } from "@/config/reserved";
import { SEED_TEMPLATE_SLOTS } from "@/data/masters";
import { DEMO_CLINICS, DEMO_PUBLIC_CLINICS, demoBase, demoClinicForm, demoClinicUid, demoSiteEditorOptions } from "@/fixtures/demo-clinics";
import { ASHWATH_HOSPITAL } from "@/fixtures/demo-clinics/ashwath-hospital";
import { scanText } from "@/lib/compliance/scan";
import { sectionPayload, sectionSchemas } from "@/lib/establishments/form";
import { DESIGN_GROUPS, intakeDataSchema } from "@/lib/intake/form";
import HospitalSereneCare from "@/templates/hospital/t4";
import { HOSPITAL_DESIGNS, siteDesignByValue, siteDesignPalette, siteDesignValue } from "@/templates/site-designs";
import type { PublicEstablishment } from "@/templates/types";

const site = DEMO_PUBLIC_CLINICS["ashwath-hospital"]!;
// next/image URL-encodes local paths in srcsets; decode slashes so tests can look for plain paths.
const render = (s: PublicEstablishment) =>
  renderToStaticMarkup(createElement(HospitalSereneCare, { site: s, seo: { heading: createElement("h1", null, s.name), intro: "INTRO", quickFacts: null } })).replace(/%2F/gi, "/");

describe("hospital design 3: Serene Care (hospital slot t4)", () => {
  it("is registered as Design 3 for every hospital type, with its own card colours", () => {
    expect(HOSPITAL_DESIGNS[2]).toMatchObject({ key: "t4", name: "Serene Care", value: "serene-care", ready: true, sample: "ashwath-hospital" });
    expect(SEED_TEMPLATE_SLOTS.hospital[3]).toBe("Serene Care");
    for (const g of DESIGN_GROUPS.hospital) {
      expect(g.designs.map((d) => d.value).slice(0, 3), g.value).toEqual(["prime-care", "grace-care", "serene-care"]);
      expect(g.designs[2]).toMatchObject({ ready: true, sampleHref: "/sample/hospital/ashwath-hospital" });
    }
    expect(intakeDataSchema("hospital").parse({ websiteDesign: "serene-care" }).websiteDesign).toBe("serene-care");
    expect(siteDesignByValue("hospital", "serene-care")?.key).toBe("t4");
    expect(siteDesignValue("hospital", "t4", "small-hospital")).toBe("serene-care");
    expect(siteDesignPalette("hospital", "t3")?.primary).toBe("#4B1D3F");
    expect(siteDesignPalette("hospital", "t4")?.primary).toBe("#0D7377");
  });

  it("renders every section from the hospital's details", () => {
    const html = render(site);
    for (const id of [
      'id="hero"',
      'id="about"',
      'id="departments"',
      'id="treatments"',
      'id="services"',
      'id="doctors"',
      'id="hours"',
      'id="insurance"',
      'id="facilities"',
      'id="gallery"',
      'id="appointment"',
      'id="contact"',
    ]) {
      expect(html, id).toContain(id);
    }
    expect(html).toContain('href="tel:+912000000600"');
    expect(html).toContain("Emergency 24×7");
    for (const d of site.departments) expect(html).toContain(d.name);
    for (const d of site.doctors) expect(html).toContain(d.name);
    // Treatments reader: every title, with its photo.
    for (const p of site.procedures) {
      expect(html).toContain(p.name);
      expect(html).toContain(p.photo.url.split("/image/upload/").pop()!); // the loader adds resize settings before the path
    }
    expect(html).toContain("Visiting hours");
    expect(html).toContain("Cashless treatment available");
    expect(html).toContain('href="/sample/hospital/ashwath-hospital/login"');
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
    for (const id of ['id="departments"', 'id="treatments"', 'id="hours"', 'id="insurance"', 'id="facilities"', 'id="gallery"']) expect(html, id).not.toContain(id);
    expect(html).not.toContain("Emergency 24×7");
    expect(html).toContain('id="doctors"');
  });
});

describe("demo hospital 3 (fixtures/demo-clinics/ashwath-hospital)", () => {
  it("is fictional, at /sample/hospital with a reserved subdomain and impossible phone numbers", () => {
    expect(DEMO_CLINICS).toContain(ASHWATH_HOSPITAL);
    expect(site).toMatchObject({ kind: "hospital", siteTemplateId: "t4" });
    expect(demoBase(ASHWATH_HOSPITAL)).toBe("/sample/hospital/ashwath-hospital");
    expect(SAMPLE_SUBDOMAINS[ASHWATH_HOSPITAL.subdomain]).toBe("hospital/ashwath-hospital");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(ASHWATH_HOSPITAL.subdomain);
    expect(demoClinicUid(ASHWATH_HOSPITAL)).toBe("MRH-100003");
    expect(ASHWATH_HOSPITAL.registration.number).toMatch(/^DEMO-/);
    const numbers = [...ASHWATH_HOSPITAL.phones, ASHWATH_HOSPITAL.whatsapp, ASHWATH_HOSPITAL.emergencyPhone!, ...ASHWATH_HOSPITAL.inquiries.map((q) => q.phone)];
    for (const n of numbers) expect(n).toMatch(/^200000\d{4}$/);
    expect(site.beds?.total).toBeLessThanOrEqual(10);
  });

  it("has every photo on disk and NMC-clean text", () => {
    const h = ASHWATH_HOSPITAL;
    const files = [
      h.logo.url,
      h.cover.url,
      ...h.doctors.map((d) => d.photo?.url ?? "missing"),
      ...(h.procedures ?? []).map((p) => p.photo.url),
      ...h.gallery.map((g) => g.url),
      "/templates/serene-care/hero-1.jpg",
      "/templates/serene-care/hero-2.jpg",
      "/templates/serene-care/hero-3.jpg",
      "/templates/serene-care/about.jpg",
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
    const form = demoClinicForm(ASHWATH_HOSPITAL);
    expect(form.kind).toBe("hospital");
    expect(form.siteTemplateId).toBe("t4");
    for (const step of ["timings", "services", "extras", "gallery"] as const) {
      const r = sectionSchemas[step].safeParse(sectionPayload(step, form));
      expect(r.success, `${step}: ${r.success ? "" : JSON.stringify(r.error.issues.slice(0, 3))}`).toBe(true);
    }
    expect(demoSiteEditorOptions().templates.find((t) => t.type === "hospital" && t.key === "t4")?.status).toBe("ready");
  });
});

describe("Serene Care department grid", () => {
  it("leaves no empty cells for any number of departments", async () => {
    const { bentoLayout } = await import("@/templates/hospital/t4/layout");
    for (let n = 1; n <= 12; n++) {
      const l = bentoLayout(n);
      const cells = n + (l.big ? 3 : 0);
      if (n > 1) expect(cells % l.cols, `n=${n}`).toBe(0);
    }
  });
});
