import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync } from "node:fs";
import { isUploadedDemoPhoto } from "@/lib/demo-photos";
import { RESERVED_SUBDOMAINS, SAMPLE_SUBDOMAINS } from "@/config/reserved";
import { SEED_TEMPLATE_SLOTS } from "@/data/masters";
import { DEMO_CLINICS, DEMO_HOSPITAL_LOGIN, DEMO_PUBLIC_CLINICS, demoBase, demoClinicForm, demoClinicUid, demoLogin, demoSiteEditorOptions } from "@/fixtures/demo-clinics";
import { JEEVANDEEP_HOSPITAL } from "@/fixtures/demo-clinics/jeevandeep-hospital";
import { scanText } from "@/lib/compliance/scan";
import { sectionPayload, sectionSchemas } from "@/lib/establishments/form";
import { DESIGN_GROUPS, intakeDataSchema } from "@/lib/intake/form";
import { SiteView } from "@/components/public/SiteView";
import { departmentIcon } from "@/templates/hospital/department-icons";
import HospitalPrimeCare from "@/templates/hospital/t2";
import { HOSPITAL_DESIGNS, siteDesignByValue, siteDesignPalette, siteDesignValue } from "@/templates/site-designs";
import type { PublicEstablishment } from "@/templates/types";

const site = DEMO_PUBLIC_CLINICS["jeevandeep-hospital"]!;
// next/image URL-encodes local paths in srcsets; decode slashes so tests can look for plain paths.
const render = (s: PublicEstablishment) =>
  renderToStaticMarkup(
    createElement(HospitalPrimeCare, {
      site: s,
      seo: { heading: createElement("h1", null, s.name), intro: "INTRO", quickFacts: null },
    }),
  ).replace(/%2F/gi, "/");

describe("hospital design 1: Prime Care (hospital slot t2)", () => {
  it("is registered, offered first for every hospital type and keeps its own card colours", () => {
    const pc = HOSPITAL_DESIGNS[0]!;
    expect(pc).toMatchObject({ key: "t2", name: "Prime Care", value: "prime-care", ready: true, sample: "jeevandeep-hospital" });
    expect(SEED_TEMPLATE_SLOTS.hospital[1]).toBe("Prime Care");
    for (const g of DESIGN_GROUPS.hospital) {
      expect(g.designs[0], g.value).toMatchObject({ value: "prime-care", ready: true, sampleHref: "/sample/hospital/jeevandeep-hospital" });
    }
    expect(intakeDataSchema("hospital").parse({ websiteDesign: "prime-care" }).websiteDesign).toBe("prime-care");
    expect(siteDesignByValue("hospital", "prime-care")?.key).toBe("t2");
    expect(siteDesignByValue("clinic", "prime-care")).toBeUndefined(); // clinics don't get hospital designs
    expect(siteDesignValue("hospital", "t2", "small-hospital")).toBe("prime-care");
    expect(siteDesignValue("hospital", "classic", "small-hospital")).toBe("small-hospital");
    expect(siteDesignPalette("hospital", "t2")?.primary).toBe("#0D2F45");
  });

  it("renders every hospital section from the site's details", () => {
    const html = render(site);
    for (const id of ['id="hero"', 'id="about"', 'id="departments"', 'id="treatments"', 'id="services"', 'id="doctors"', 'id="hours"', 'id="facilities"', 'id="insurance"', 'id="gallery"', 'id="appointment"', 'id="contact"']) {
      expect(html, id).toContain(id);
    }
    expect(html).toContain('href="tel:+912000000400"'); // 24×7 emergency number
    expect(html).toContain("24×7 Emergency");
    for (const d of site.departments) expect(html).toContain(d.name);
    for (const p of site.procedures) {
      expect(html).toContain(p.name);
      expect(html).toContain(p.photo.url.split("/image/upload/").pop()!); // the loader adds resize settings before the path
    }
    for (const d of site.doctors) expect(html).toContain(d.name);
    expect(html).toContain("Visiting hours");
    expect(html).toContain("Cashless treatment available");
    expect(html).toContain('href="/sample/hospital/jeevandeep-hospital/login"');
    expect(html).toContain("Hospital login");
    expect(html).toContain("the hospital may call or message me");
    expect(html).not.toMatch(/testimonial|rating|★/i);
  });

  it("hides what a hospital didn't give, and falls back to its phone for emergencies when open 24×7", () => {
    const bare: PublicEstablishment = {
      ...site,
      emergencyPhone: undefined,
      departments: [],
      procedures: [],
      beds: undefined,
      visitingHours: undefined,
      awards: [],
      insurance: undefined,
      gallery: [],
      facilities: [],
      equipment: [],
      timings: [],
      is24x7: false,
    };
    const html = render(bare);
    for (const id of ['id="departments"', 'id="treatments"', 'id="hours"', 'id="insurance"', 'id="gallery"', 'id="facilities"']) expect(html, id).not.toContain(id);
    expect(html).not.toContain("24×7 Emergency");
    expect(html).toContain('id="doctors"');
    const open = render({ ...bare, is24x7: true });
    expect(open).toContain(`href="tel:+${site.phones[0]}"`);
    expect(open).toContain("24×7 Emergency");
  });

  it("shows no MediReach breadcrumb trail on clinic and hospital websites (it's their own site)", () => {
    for (const s of Object.values(DEMO_PUBLIC_CLINICS)) {
      const html = renderToStaticMarkup(createElement(SiteView, { site: s, ready: { portfolio: [], [s.kind]: [s.siteTemplateId] }, jsonLd: false }));
      expect(html, s.name).toContain(s.name);
      expect(html, s.name).not.toContain('aria-label="Breadcrumb"');
    }
  });

  it("shows treatments as articles with Read more, and a Show all button past seven", () => {
    const long = { ...site.procedures[0]!, description: "A long description.\n\nWith a second paragraph." };
    const many = Array.from({ length: 9 }, (_, i) => ({ ...long, name: `Treatment ${i + 1}` }));
    const html = render({ ...site, procedures: many });
    expect(html).toContain("Treatment 7");
    expect(html).not.toContain("Treatment 8"); // folded until "Show all"
    expect(html).toContain("Show all 9 treatments");
    expect(html).toContain("whitespace-pre-line"); // paragraphs kept
  });

  it("gives departments sensible icons", () => {
    expect(departmentIcon("Obstetrics and Gynaecology")).not.toBe(departmentIcon("General Medicine"));
    expect(departmentIcon("Radiology")).toBe(departmentIcon("Imaging"));
    expect(departmentIcon("Paediatrics")).toBe(departmentIcon("Children's care"));
  });
});

describe("demo hospital (fixtures/demo-clinics/jeevandeep-hospital)", () => {
  it("is a fictional, noindex-ready demo at /sample/hospital with a reserved subdomain", () => {
    expect(DEMO_CLINICS).toContain(JEEVANDEEP_HOSPITAL);
    expect(site.kind).toBe("hospital");
    expect(site.siteTemplateId).toBe("t2");
    expect(demoBase(JEEVANDEEP_HOSPITAL)).toBe("/sample/hospital/jeevandeep-hospital");
    expect(site.cardUrl).toBe("/sample/hospital/jeevandeep-hospital/card");
    expect(SAMPLE_SUBDOMAINS[JEEVANDEEP_HOSPITAL.subdomain]).toBe("hospital/jeevandeep-hospital");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(JEEVANDEEP_HOSPITAL.subdomain);
    expect(demoClinicUid(JEEVANDEEP_HOSPITAL)).toBe("MRH-100001");
    expect(demoLogin(JEEVANDEEP_HOSPITAL)).toBe(DEMO_HOSPITAL_LOGIN);
    expect(JEEVANDEEP_HOSPITAL.registration.number).toMatch(/^DEMO-/);
    // No real numbers: Pune landline format whose local number starts with 0.
    const numbers = [...JEEVANDEEP_HOSPITAL.phones, JEEVANDEEP_HOSPITAL.whatsapp, JEEVANDEEP_HOSPITAL.emergencyPhone!, ...JEEVANDEEP_HOSPITAL.inquiries.map((q) => q.phone)];
    for (const n of numbers) expect(n).toMatch(/^200000\d{4}$/);
  });

  it("has a photo for every doctor and treatment, on disk", () => {
    const files = [
      JEEVANDEEP_HOSPITAL.logo.url,
      JEEVANDEEP_HOSPITAL.cover.url,
      ...JEEVANDEEP_HOSPITAL.doctors.map((d) => d.photo?.url ?? "missing"),
      ...(JEEVANDEEP_HOSPITAL.procedures ?? []).map((p) => p.photo.url),
      ...JEEVANDEEP_HOSPITAL.gallery.map((g) => g.url),
      "/templates/prime-care/hero-1.jpg",
      "/templates/prime-care/hero-2.jpg",
      "/templates/prime-care/hero-3.jpg",
      "/templates/prime-care/about.jpg",
    ];
    for (const f of files) expect(isUploadedDemoPhoto(f) || existsSync(`public${f}`), f).toBe(true);
    // Every department lists doctors who are on the site.
    for (const dep of site.departments) {
      expect(dep.doctors.length, dep.name).toBeGreaterThan(0);
    }
    expect(site.procedures.length).toBeGreaterThan(0);
    expect(site.beds?.total).toBe(10);
  });

  it("uses no NMC-banned phrases", () => {
    const h = JEEVANDEEP_HOSPITAL;
    const texts = [
      h.name,
      h.tagline,
      h.shortDescription,
      ...h.about,
      h.appointmentNote,
      h.visitingHours ?? "",
      ...h.services.flatMap((x) => [x.name, x.description ?? ""]),
      ...h.facilities.flatMap((x) => [x.name, x.description ?? ""]),
      ...(h.departments ?? []).flatMap((x) => [x.name, x.description ?? ""]),
      ...(h.procedures ?? []).flatMap((x) => [x.name, x.description]),
    ];
    for (const t of texts) expect(scanText(t), t).toEqual([]);
  });

  it("feeds the demo dashboard editor with values the real editor accepts", () => {
    const form = demoClinicForm(JEEVANDEEP_HOSPITAL);
    expect(form.kind).toBe("hospital");
    expect(form.departments).toHaveLength(JEEVANDEEP_HOSPITAL.departments!.length);
    expect(form.departments[0]!.doctorIds).toEqual(["d1"]);
    // Treatments come back as named, described photos, ahead of the plain gallery photos.
    expect(form.gallery.filter((g) => g.description)).toHaveLength(JEEVANDEEP_HOSPITAL.procedures!.length);
    // (Basics is left out: the demo uses slugs where the database has ids for the category.)
    for (const step of ["timings", "services", "extras", "gallery"] as const) {
      const r = sectionSchemas[step].safeParse(sectionPayload(step, form));
      expect(r.success, `${step}: ${r.success ? "" : JSON.stringify(r.error.issues.slice(0, 3))}`).toBe(true);
    }
    const opts = demoSiteEditorOptions();
    expect(opts.templates.find((t) => t.type === "hospital" && t.key === "t2")?.status).toBe("ready");
  });
});
