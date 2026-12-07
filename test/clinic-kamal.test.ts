import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync } from "node:fs";
import { isUploadedDemoPhoto } from "@/lib/demo-photos";
import { RESERVED_SUBDOMAINS, SAMPLE_SUBDOMAINS } from "@/config/reserved";
import { SEED_TEMPLATE_SLOTS } from "@/data/masters";
import { DEMO_CLINICS, DEMO_PUBLIC_CLINICS, demoBase, demoClinicForm, demoClinicUid, demoSiteEditorOptions } from "@/fixtures/demo-clinics";
import { NILA_AYURVEDA } from "@/fixtures/demo-clinics/nila-ayurveda";
import { bySlot, SLOT_KEYS } from "@/lib/constants";
import { scanText } from "@/lib/compliance/scan";
import { sectionPayload, sectionSchemas } from "@/lib/establishments/form";
import { homeGallery } from "@/lib/home-gallery";
import { DESIGN_GROUPS, intakeDataSchema } from "@/lib/intake/form";
import { PHOTO_DESCRIPTION_MAX } from "@/lib/procedures";
import ClinicKamal from "@/templates/clinic/t16";
import { registry } from "@/templates/registry";
import { CLINIC_DESIGNS, designNumber, siteDesignByValue, siteDesignPalette, siteDesignValue } from "@/templates/site-designs";
import type { PublicEstablishment } from "@/templates/types";

const site = DEMO_PUBLIC_CLINICS["nila-ayurveda"]!;
/** Text as React writes it into HTML (apostrophes escaped). */
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;");
// next/image URL-encodes local paths in srcsets; decode slashes so tests can look for plain paths.
/** One section's markup, from its id to the end of the section. */
const section = (html: string, id: string) => {
  const from = html.indexOf(`id="${id}"`);
  return from < 0 ? "" : html.slice(from, html.indexOf("</section>", from));
};
const render = (s: PublicEstablishment) =>
  renderToStaticMarkup(createElement(ClinicKamal, { site: s, seo: { heading: createElement("h1", null, s.name), intro: "INTRO", quickFacts: null } })).replace(/%2F/gi, "/");

describe("Ayurveda clinic design 3: Kamal (clinic slot t16)", () => {
  const kamal = CLINIC_DESIGNS.find((d) => d.key === "t16")!;

  it("is Design 3 for Ayurveda clinics only, in its own slot, with its own card colours", () => {
    expect(SLOT_KEYS.clinic).toContain("t16");
    expect(["t16", "t15", "t2", "classic"].map((key) => ({ type: "clinic", key })).sort(bySlot).map((x) => x.key)).toEqual(["classic", "t2", "t15", "t16"]);
    expect(SEED_TEMPLATE_SLOTS.clinic[15]).toBe("Kamal");
    expect(SEED_TEMPLATE_SLOTS.clinic).toHaveLength(SLOT_KEYS.clinic.length);
    expect(registry.clinic.t16).toBe(ClinicKamal);
    expect(kamal).toMatchObject({ name: "Kamal", value: "kamal", ready: true, sample: "nila-ayurveda", types: ["ayurveda"], audience: "Ayurveda clinic" });
    expect(designNumber("clinic", kamal)).toBe(3);
    const ayurveda = DESIGN_GROUPS.clinic.find((g) => g.value === "ayurveda")!;
    expect(ayurveda.designs[2]).toMatchObject({ value: "kamal", ready: true, sampleHref: "/sample/clinic/nila-ayurveda" });
    expect(intakeDataSchema("clinic").parse({ websiteDesign: "kamal" }).websiteDesign).toBe("kamal");
    expect(siteDesignByValue("clinic", "kamal")?.key).toBe("t16");
    expect(siteDesignValue("clinic", "t16", "ayurveda")).toBe("kamal");
    expect(siteDesignPalette("clinic", "t16")?.primary).toBe("#3A1630");
    expect(homeGallery().clinic.find((d) => d.value === "kamal")).toMatchObject({ n: 3, audience: "Ayurveda clinic" });
    // Other clinic types are not offered Kamal.
    expect(DESIGN_GROUPS.clinic.find((g) => g.value === "homeopathy")!.designs.map((d) => d.value)).not.toContain("kamal");
  });

  it("renders every section from the clinic's details", () => {
    const html = render(site);
    for (const id of [
      'id="hero"',
      'id="about"',
      'id="ayurveda"',
      'id="nature"',
      'id="treatments"',
      'id="therapies"',
      'id="consultation"',
      'id="seasons"',
      'id="guides"',
      'id="doctors"',
      'id="facilities"',
      'id="timings"',
      'id="gallery"',
      'id="appointment"',
      'id="contact"',
    ]) {
      expect(html, id).toContain(id);
    }
    expect(html).toContain('href="tel:+912000001801"');
    expect(html).toContain('id="km-petal"');
    expect(html).toContain("km-petal");
    expect(html).toContain("km-open");
    for (const d of site.doctors) expect(html).toContain(d.name);
    // Every service is in the page, under its group.
    for (const sv of site.services) expect(html).toContain(esc(sv.name));
    for (const g of ["Consultations", "Kerala therapies", "Panchakarma", "What patients come for"]) expect(html).toContain(`>${g}<`);
    // Notes: every article with its photo, an address of its own and its whole text in the page.
    for (const p of site.procedures) {
      expect(html).toContain(esc(p.name));
      expect(html).toContain(p.photo.url.split("/image/upload/").pop()!);
    }
    expect(html).toContain('id="t-your-first-visit-what-to-expect"');
    // The nature questions, the doshas and the season shown first are in the page.
    for (const t of ["Vata", "Pitta", "Kapha", "Your build", "Varsha", "Shishira", "Hemanta", "Karkidakam"]) expect(html).toContain(t);
    // Kerala therapies the clinic lists, with what each name means; none it doesn't.
    const therapies = section(html, "therapies");
    for (const t of ["Elakizhi", "Njavarakizhi", "Pizhichil", "Shirodhara", "Thalapothichil", "Ela, leaf"]) expect(therapies).toContain(t);
    expect(therapies).not.toContain("Podikizhi");
    expect(therapies).not.toContain("Takradhara");
    for (const t of ["Nadi", "Jihva", "Akriti", "Purvakarma", "Raktamokshana"]) expect(html).toContain(t);
    // Information about Ayurveda, and that it doesn't replace other care.
    expect(html).toContain("A replacement for emergency care, surgery or a specialist");
    expect(html).toContain("National Commission for Indian System of Medicine");
    expect(html).toContain("not an assessment");
    expect(html).toContain("call 108");
    expect(html).toContain('href="/sample/clinic/nila-ayurveda/login"');
    expect(html).not.toMatch(/testimonial|\brating|★|before\/after|no side effects|100% (?:natural|safe)|permanent cure|guarantee/i);
  });

  it("shows two doctors as offset cards, one as a feature and many as a grid", () => {
    const two = render(site);
    expect(two).toContain("your physicians");
    expect(two).toContain("sm:mt-20");
    expect(two).toContain("MD (Ayurveda) Swasthavritta");
    const one = render({ ...site, doctors: [site.doctors[0]!] });
    expect(one).toContain("Your physician");
    expect(one).not.toContain("your physicians");
    const noPhoto = render({ ...site, doctors: [...site.doctors, { name: "Dr. Kiran Patil", specialty: "Ayurvedic physician", qualifications: "BAMS" }] });
    expect(noPhoto).toContain("Dr. Kiran Patil");
    expect(noPhoto).toContain("KP");
    expect(noPhoto).not.toContain("sm:mt-20");
  });

  it("shows Kerala therapies and Panchakarma only to clinics that list them", () => {
    const noKerala = render({ ...site, services: site.services.filter((x) => x.group !== "Kerala therapies") });
    expect(noKerala).toContain('id="therapies"');
    expect(noKerala).toContain("step by step");
    expect(section(noKerala, "therapies")).not.toContain("Elakizhi");
    const none = render({
      ...site,
      services: site.services.filter((x) => x.group !== "Kerala therapies" && !/panchakarma|virechan|basti|nasya/i.test(`${x.name} ${x.description ?? ""}`)),
      facilities: site.facilities.filter((f) => !/panchakarma/i.test(f.name)),
      equipment: site.equipment.filter((e) => !/panchakarma/i.test(e.name)),
    });
    expect(none).not.toContain('id="therapies"');
    expect(none).not.toContain("Purvakarma");
    expect(none).toContain('id="ayurveda"');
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
    for (const id of ['id="treatments"', 'id="therapies"', 'id="guides"', 'id="doctors"', 'id="timings"', 'id="facilities"', 'id="gallery"']) expect(html, id).not.toContain(id);
    for (const id of ['id="ayurveda"', 'id="nature"', 'id="consultation"', 'id="seasons"', 'id="appointment"']) expect(html, id).toContain(id);
    expect(html).toContain("/templates/kamal/about.jpg");
    expect(html).toContain("/templates/kamal/hero-1.jpg");
    expect(html).toContain("/templates/kamal/band.jpg");
  });

  it("keeps the design's own copy NMC-clean", () => {
    const html = render(site).replace(/<[^>]+>/g, " ");
    expect(scanText(html)).toEqual([]);
  });
});

describe("demo Ayurveda clinic (fixtures/demo-clinics/nila-ayurveda)", () => {
  it("is fictional, at /sample/clinic with a reserved subdomain and impossible phone numbers", () => {
    expect(DEMO_CLINICS).toContain(NILA_AYURVEDA);
    expect(site).toMatchObject({ kind: "clinic", siteTemplateId: "t16", category: { slug: "ayurveda" } });
    expect(demoBase(NILA_AYURVEDA)).toBe("/sample/clinic/nila-ayurveda");
    expect(SAMPLE_SUBDOMAINS[NILA_AYURVEDA.subdomain]).toBe("clinic/nila-ayurveda");
    expect(RESERVED_SUBDOMAINS as readonly string[]).toContain(NILA_AYURVEDA.subdomain);
    expect(demoClinicUid(NILA_AYURVEDA)).toBe("MRC-100015");
    expect(NILA_AYURVEDA.registration.number).toMatch(/^DEMO-/);
    for (const n of [...NILA_AYURVEDA.phones, NILA_AYURVEDA.whatsapp, ...NILA_AYURVEDA.inquiries.map((q) => q.phone)]) expect(n).toMatch(/^200000\d{4}$/);
  });

  it("has every photo uploaded, no blank doctor photos and NMC-clean text", () => {
    const c = NILA_AYURVEDA;
    expect(c.doctors.every((d) => d.photo)).toBe(true);
    const files = [
      c.logo.url,
      c.cover.url,
      ...c.doctors.map((d) => d.photo!.url),
      ...(c.procedures ?? []).map((p) => p.photo.url),
      ...c.gallery.map((g) => g.url),
      ...["hero-1", "hero-2", "hero-3", "about", "band"].map((f) => `/templates/kamal/${f}.jpg`),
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
    for (const t of texts) expect(t, t).not.toMatch(/\bcures?\b|no side effects|guarantee|100% (?:natural|safe)/i);
    for (const p of c.procedures ?? []) expect(p.description.length, p.name).toBeLessThanOrEqual(PHOTO_DESCRIPTION_MAX);
  });

  it("fits the clinic photo limit and feeds the demo dashboard editor with values it accepts", () => {
    const form = demoClinicForm(NILA_AYURVEDA);
    expect(form.siteTemplateId).toBe("t16");
    for (const step of ["timings", "services", "extras", "gallery"] as const) {
      const r = sectionSchemas[step].safeParse(sectionPayload(step, form));
      expect(r.success, `${step}: ${r.success ? "" : JSON.stringify(r.error.issues.slice(0, 3))}`).toBe(true);
    }
    expect(form.gallery.filter((g) => g.description).length).toBe(NILA_AYURVEDA.procedures!.length);
    expect(demoSiteEditorOptions().templates.find((t) => t.type === "clinic" && t.key === "t16")?.status).toBe("ready");
  });
});
