import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync } from "node:fs";
import { isUploadedDemoPhoto } from "@/lib/demo-photos";
import { RESERVED_SUBDOMAINS, SAMPLE_SUBDOMAINS } from "@/config/reserved";
import { SEED_TEMPLATE_SLOTS } from "@/data/masters";
import { DEMO_CLINICS, DEMO_PUBLIC_CLINICS, demoBase, demoClinicForm, demoClinicUid, demoSiteEditorOptions } from "@/fixtures/demo-clinics";
import { SAUMYA_HOMOEOPATHY } from "@/fixtures/demo-clinics/saumya-homoeopathy";
import { AMRUT_HOMOEOPATHY } from "@/fixtures/demo-clinics/amrut-homoeopathy";
import { bySlot, SLOT_KEYS } from "@/lib/constants";
import { scanText } from "@/lib/compliance/scan";
import { sectionPayload, sectionSchemas } from "@/lib/establishments/form";
import { homeGallery } from "@/lib/home-gallery";
import { DESIGN_GROUPS, intakeDataSchema } from "@/lib/intake/form";
import { PHOTO_DESCRIPTION_MAX } from "@/lib/procedures";
import ClinicPulsatilla from "@/templates/clinic/t12";
import { registry } from "@/templates/registry";
import { CLINIC_DESIGNS, designNumber, siteDesignByValue, siteDesignPalette, siteDesignValue } from "@/templates/site-designs";
import type { PublicEstablishment } from "@/templates/types";

const site = DEMO_PUBLIC_CLINICS["saumya-homoeopathy"]!;
/** Text as React writes it into HTML (apostrophes escaped). */
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;");
// next/image URL-encodes local paths in srcsets; decode slashes so tests can look for plain paths.
const render = (s: PublicEstablishment) =>
  renderToStaticMarkup(createElement(ClinicPulsatilla, { site: s, seo: { heading: createElement("h1", null, s.name), intro: "INTRO", quickFacts: null } })).replace(/%2F/gi, "/");

describe("homoeopathy clinic design 2: Pulsatilla (clinic slot t12)", () => {
  const pulsatilla = CLINIC_DESIGNS.find((d) => d.key === "t12")!;

  it("is Design 2 for homoeopathy clinics only, in its own slot, with its own card colours", () => {
    expect(SLOT_KEYS.clinic).toContain("t12");
    expect(["t12", "t11", "t2", "classic"].map((key) => ({ type: "clinic", key })).sort(bySlot).map((x) => x.key)).toEqual(["classic", "t2", "t11", "t12"]);
    expect(SEED_TEMPLATE_SLOTS.clinic[11]).toBe("Pulsatilla");
    expect(SEED_TEMPLATE_SLOTS.clinic).toHaveLength(SLOT_KEYS.clinic.length);
    expect(registry.clinic.t12).toBe(ClinicPulsatilla);
    expect(pulsatilla).toMatchObject({ name: "Pulsatilla", value: "pulsatilla", ready: true, sample: "saumya-homoeopathy", types: ["homeopathy"], audience: "Homoeopathy clinic" });
    expect(designNumber("clinic", pulsatilla)).toBe(2);
    const homeo = DESIGN_GROUPS.clinic.find((g) => g.value === "homeopathy")!;
    expect(homeo.designs[1]).toMatchObject({ value: "pulsatilla", ready: true, sampleHref: "/sample/clinic/saumya-homoeopathy" });
    expect(intakeDataSchema("clinic").parse({ websiteDesign: "pulsatilla" }).websiteDesign).toBe("pulsatilla");
    expect(siteDesignByValue("clinic", "pulsatilla")?.key).toBe("t12");
    expect(siteDesignValue("clinic", "t12", "homeopathy")).toBe("pulsatilla");
    expect(siteDesignPalette("clinic", "t12")?.primary).toBe("#6A4C9C");
    expect(homeGallery().clinic.find((d) => d.value === "pulsatilla")).toMatchObject({ n: 2, audience: "Homoeopathy clinic" });
    expect(DESIGN_GROUPS.clinic.find((g) => g.value === "ayurveda")!.designs.map((d) => d.value)).not.toContain("pulsatilla");
  });

  it("renders every section from the clinic's details", () => {
    const html = render(site);
    for (const id of ['id="hero"', 'id="about"', 'id="homoeopathy"', 'id="treatments"', 'id="consultation"', 'id="guides"', 'id="doctors"', 'id="facilities"', 'id="timings"', 'id="gallery"', 'id="appointment"', 'id="contact"']) {
      expect(html, id).toContain(id);
    }
    expect(html).toContain('href="tel:+912000001401"');
    expect(html).toContain("pu-orb");
    for (const d of site.doctors) expect(html).toContain(d.name);
    for (const sv of site.services) expect(html).toContain(esc(sv.name));
    for (const g of ["Consultations", "Children", "Skin", "Allergies and breathing", "Women&#x27;s health", "Mind, sleep and headaches", "Digestion and joints"]) expect(html).toContain(`>${g}<`);
    for (const p of site.procedures) {
      expect(html).toContain(esc(p.name));
      expect(html).toContain(p.photo.url.split("/image/upload/").pop()!);
      expect(html).toContain(esc(p.description.split("\n")[0]!.slice(0, 60)));
    }
    expect(html).toContain('id="t-when-a-fever-or-cough-needs-a-hospital"');
    // Information about homoeopathy: how a medicine is made, in India, questions; and that it doesn't replace other care.
    expect(html).toContain("Homoeopathic Pharmacopoeia of India");
    expect(html).toContain("National Commission for Homoeopathy");
    expect(html).toContain("Is homoeopathy recognised in India?");
    expect(html).toContain("call 108");
    expect(html).toContain("doesn&#x27;t replace vaccination");
    expect(html).toContain('href="/sample/clinic/saumya-homoeopathy/login"');
    // ("Before and after food" may appear in notes; before/after photos or results may not.)
    expect(html).not.toMatch(/testimonial|\brating|★|before and after (?:photo|picture|result)|before\/after|no side effects|permanent cure|guarantee/i);
  });

  it("shows several doctors as cards and one as a feature", () => {
    expect(render(site)).toContain("your homoeopaths");
    const one = render({ ...site, doctors: [site.doctors[0]!] });
    expect(one).toContain("Your homoeopath");
    expect(render({ ...site, doctors: [{ name: "Dr. Kiran Patil", specialty: "Homoeopathic physician", qualifications: "BHMS" }] })).toContain("KP");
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
    expect(html).not.toContain("pu-marquee");
    expect(html).toContain("/templates/pulsatilla/about.jpg");
    expect(html).toContain("/templates/pulsatilla/hero-1.jpg");
    expect(html).toContain("/templates/pulsatilla/band.jpg");
  });

  it("keeps the design's own copy NMC-clean", () => {
    const html = render(site).replace(/<[^>]+>/g, " ");
    expect(scanText(html)).toEqual([]);
  });
});

describe("demo homoeopathy clinic (fixtures/demo-clinics/saumya-homoeopathy)", () => {
  it("is fictional, at /sample/clinic with a reserved subdomain and impossible phone numbers", () => {
    expect(DEMO_CLINICS).toContain(SAUMYA_HOMOEOPATHY);
    expect(site).toMatchObject({ kind: "clinic", siteTemplateId: "t12", category: { slug: "homeopathy" } });
    expect(demoBase(SAUMYA_HOMOEOPATHY)).toBe("/sample/clinic/saumya-homoeopathy");
    expect(SAMPLE_SUBDOMAINS[SAUMYA_HOMOEOPATHY.subdomain]).toBe("clinic/saumya-homoeopathy");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(SAUMYA_HOMOEOPATHY.subdomain);
    expect(demoClinicUid(SAUMYA_HOMOEOPATHY)).toBe("MRC-100011");
    expect(SAUMYA_HOMOEOPATHY.registration.number).toMatch(/^DEMO-/);
    for (const n of [...SAUMYA_HOMOEOPATHY.phones, SAUMYA_HOMOEOPATHY.whatsapp, ...SAUMYA_HOMOEOPATHY.inquiries.map((q) => q.phone)]) expect(n).toMatch(/^200000\d{4}$/);
  });

  it("has every photo uploaded, its own photos and guides, and NMC-clean text", () => {
    const c = SAUMYA_HOMOEOPATHY;
    expect(c.doctors.length).toBe(2);
    expect(c.doctors.every((d) => d.photo)).toBe(true);
    const files = [
      c.logo.url,
      c.cover.url,
      ...c.doctors.map((d) => d.photo!.url),
      ...(c.procedures ?? []).map((p) => p.photo.url),
      ...c.gallery.map((g) => g.url),
      ...["hero-1", "hero-2", "hero-3", "about", "band"].map((f) => `/templates/pulsatilla/${f}.jpg`),
    ];
    for (const f of files) expect(isUploadedDemoPhoto(f) || existsSync(`public${f}`), f).toBe(true);
    // Its guides are not Amrut's (Design 1's demo).
    const amrut = new Set((AMRUT_HOMOEOPATHY.procedures ?? []).map((p) => p.name));
    for (const p of c.procedures ?? []) expect(amrut.has(p.name), p.name).toBe(false);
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
    const form = demoClinicForm(SAUMYA_HOMOEOPATHY);
    expect(form.siteTemplateId).toBe("t12");
    for (const step of ["timings", "services", "extras", "gallery"] as const) {
      const r = sectionSchemas[step].safeParse(sectionPayload(step, form));
      expect(r.success, `${step}: ${r.success ? "" : JSON.stringify(r.error.issues.slice(0, 3))}`).toBe(true);
    }
    expect(form.gallery.filter((g) => g.description).length).toBe(SAUMYA_HOMOEOPATHY.procedures!.length);
    expect(demoSiteEditorOptions().templates.find((t) => t.type === "clinic" && t.key === "t12")?.status).toBe("ready");
  });
});
