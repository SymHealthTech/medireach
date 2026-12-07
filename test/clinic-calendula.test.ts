import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync } from "node:fs";
import { isUploadedDemoPhoto } from "@/lib/demo-photos";
import { RESERVED_SUBDOMAINS, SAMPLE_SUBDOMAINS } from "@/config/reserved";
import { SEED_TEMPLATE_SLOTS } from "@/data/masters";
import { DEMO_CLINICS, DEMO_PUBLIC_CLINICS, demoBase, demoClinicForm, demoClinicUid, demoSiteEditorOptions } from "@/fixtures/demo-clinics";
import { PRAKRUTI_HOMOEOPATHY } from "@/fixtures/demo-clinics/prakruti-homoeopathy";
import { SAUMYA_HOMOEOPATHY } from "@/fixtures/demo-clinics/saumya-homoeopathy";
import { AMRUT_HOMOEOPATHY } from "@/fixtures/demo-clinics/amrut-homoeopathy";
import { bySlot, SLOT_KEYS } from "@/lib/constants";
import { scanText } from "@/lib/compliance/scan";
import { sectionPayload, sectionSchemas } from "@/lib/establishments/form";
import { homeGallery } from "@/lib/home-gallery";
import { DESIGN_GROUPS, intakeDataSchema } from "@/lib/intake/form";
import { PHOTO_DESCRIPTION_MAX } from "@/lib/procedures";
import ClinicCalendula from "@/templates/clinic/t13";
import { registry } from "@/templates/registry";
import { CLINIC_DESIGNS, designNumber, siteDesignByValue, siteDesignPalette, siteDesignValue } from "@/templates/site-designs";
import type { PublicEstablishment } from "@/templates/types";

const site = DEMO_PUBLIC_CLINICS["prakruti-homoeopathy"]!;
/** Text as React writes it into HTML (apostrophes escaped). */
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;");
// next/image URL-encodes local paths in srcsets; decode slashes so tests can look for plain paths.
const render = (s: PublicEstablishment) =>
  renderToStaticMarkup(createElement(ClinicCalendula, { site: s, seo: { heading: createElement("h1", null, s.name), intro: "INTRO", quickFacts: null } })).replace(/%2F/gi, "/");

describe("homoeopathy clinic design 3: Calendula (clinic slot t13)", () => {
  const calendula = CLINIC_DESIGNS.find((d) => d.key === "t13")!;

  it("is Design 3 for homoeopathy clinics only, in its own slot, with its own card colours", () => {
    expect(SLOT_KEYS.clinic).toContain("t13");
    expect(["t13", "t12", "t2", "classic"].map((key) => ({ type: "clinic", key })).sort(bySlot).map((x) => x.key)).toEqual(["classic", "t2", "t12", "t13"]);
    expect(SEED_TEMPLATE_SLOTS.clinic[12]).toBe("Calendula");
    expect(SEED_TEMPLATE_SLOTS.clinic).toHaveLength(SLOT_KEYS.clinic.length);
    expect(registry.clinic.t13).toBe(ClinicCalendula);
    expect(calendula).toMatchObject({ name: "Calendula", value: "calendula", ready: true, sample: "prakruti-homoeopathy", types: ["homeopathy"], audience: "Homoeopathy clinic" });
    expect(designNumber("clinic", calendula)).toBe(3);
    const homeo = DESIGN_GROUPS.clinic.find((g) => g.value === "homeopathy")!;
    expect(homeo.designs[2]).toMatchObject({ value: "calendula", ready: true, sampleHref: "/sample/clinic/prakruti-homoeopathy" });
    expect(intakeDataSchema("clinic").parse({ websiteDesign: "calendula" }).websiteDesign).toBe("calendula");
    expect(siteDesignByValue("clinic", "calendula")?.key).toBe("t13");
    expect(siteDesignValue("clinic", "t13", "homeopathy")).toBe("calendula");
    expect(siteDesignPalette("clinic", "t13")?.primary).toBe("#1F6F6C");
    expect(homeGallery().clinic.find((d) => d.value === "calendula")).toMatchObject({ n: 3, audience: "Homoeopathy clinic" });
    expect(DESIGN_GROUPS.clinic.find((g) => g.value === "ayurveda")!.designs.map((d) => d.value)).not.toContain("calendula");
  });

  it("renders every section from the clinic's details", () => {
    const html = render(site);
    for (const id of ['id="hero"', 'id="about"', 'id="homoeopathy"', 'id="treatments"', 'id="consultation"', 'id="journey"', 'id="guides"', 'id="doctors"', 'id="facilities"', 'id="timings"', 'id="gallery"', 'id="appointment"', 'id="contact"']) {
      expect(html, id).toContain(id);
    }
    expect(html).toContain('href="tel:+912000001501"');
    expect(html).toContain("ca-slide");
    for (const d of site.doctors) expect(html).toContain(d.name);
    for (const sv of site.services) expect(html).toContain(esc(sv.name));
    for (const g of ["Consultations", "Children", "Skin and hair", "Allergies", "Women&#x27;s health", "Older adults", "Stress and digestion"]) expect(html).toContain(`>${g}<`);
    for (const p of site.procedures) {
      expect(html).toContain(esc(p.name));
      expect(html).toContain(p.photo.url.split("/image/upload/").pop()!);
      expect(html).toContain(esc(p.description.split("\n")[0]!.slice(0, 60)));
    }
    expect(html).toContain('id="t-monsoon-colds-and-coughs-in-children"');
    // Information about homoeopathy: principles, in India, misunderstandings, the consultation; and that it doesn't replace other care.
    expect(html).toContain("Homoeopathic Pharmacopoeia of India");
    expect(html).toContain("National Commission for Homoeopathy");
    expect(html).toContain("Often misunderstood");
    expect(html).toContain("Family history");
    expect(html).toContain("The doctor may ask");
    expect(html).toContain("call 108");
    expect(html).toContain("doesn&#x27;t replace vaccination");
    expect(html).toContain('href="/sample/clinic/prakruti-homoeopathy/login"');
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
    expect(html).not.toContain('href="#treatments"');
    expect(html).toContain("/templates/calendula/about.jpg");
    expect(html).toContain("/templates/calendula/hero-1.jpg");
    expect(html).toContain("/templates/calendula/band.jpg");
  });

  it("keeps the design's own copy NMC-clean", () => {
    const html = render(site).replace(/<[^>]+>/g, " ");
    expect(scanText(html)).toEqual([]);
  });
});

describe("demo homoeopathy clinic (fixtures/demo-clinics/prakruti-homoeopathy)", () => {
  it("is fictional, at /sample/clinic with a reserved subdomain and impossible phone numbers", () => {
    expect(DEMO_CLINICS).toContain(PRAKRUTI_HOMOEOPATHY);
    expect(site).toMatchObject({ kind: "clinic", siteTemplateId: "t13", category: { slug: "homeopathy" } });
    expect(demoBase(PRAKRUTI_HOMOEOPATHY)).toBe("/sample/clinic/prakruti-homoeopathy");
    expect(SAMPLE_SUBDOMAINS[PRAKRUTI_HOMOEOPATHY.subdomain]).toBe("clinic/prakruti-homoeopathy");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(PRAKRUTI_HOMOEOPATHY.subdomain);
    expect(demoClinicUid(PRAKRUTI_HOMOEOPATHY)).toBe("MRC-100012");
    expect(PRAKRUTI_HOMOEOPATHY.registration.number).toMatch(/^DEMO-/);
    for (const n of [...PRAKRUTI_HOMOEOPATHY.phones, PRAKRUTI_HOMOEOPATHY.whatsapp, ...PRAKRUTI_HOMOEOPATHY.inquiries.map((q) => q.phone)]) expect(n).toMatch(/^200000\d{4}$/);
  });

  it("has every photo uploaded, its own photos and guides, and NMC-clean text", () => {
    const c = PRAKRUTI_HOMOEOPATHY;
    expect(c.doctors.length).toBe(2);
    expect(c.doctors.every((d) => d.photo)).toBe(true);
    const files = [
      c.logo.url,
      c.cover.url,
      ...c.doctors.map((d) => d.photo!.url),
      ...(c.procedures ?? []).map((p) => p.photo.url),
      ...c.gallery.map((g) => g.url),
      ...["hero-1", "hero-2", "hero-3", "about", "band"].map((f) => `/templates/calendula/${f}.jpg`),
    ];
    for (const f of files) expect(isUploadedDemoPhoto(f) || existsSync(`public${f}`), f).toBe(true);
    // Its guides are not Amrut's or Saumya's (Designs 1 and 2's demos).
    const amrut = new Set([...(AMRUT_HOMOEOPATHY.procedures ?? []), ...(SAUMYA_HOMOEOPATHY.procedures ?? [])].map((p) => p.name));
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
    const form = demoClinicForm(PRAKRUTI_HOMOEOPATHY);
    expect(form.siteTemplateId).toBe("t13");
    for (const step of ["timings", "services", "extras", "gallery"] as const) {
      const r = sectionSchemas[step].safeParse(sectionPayload(step, form));
      expect(r.success, `${step}: ${r.success ? "" : JSON.stringify(r.error.issues.slice(0, 3))}`).toBe(true);
    }
    expect(form.gallery.filter((g) => g.description).length).toBe(PRAKRUTI_HOMOEOPATHY.procedures!.length);
    expect(demoSiteEditorOptions().templates.find((t) => t.type === "clinic" && t.key === "t13")?.status).toBe("ready");
  });
});
