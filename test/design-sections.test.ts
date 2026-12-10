import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { DEMO_PUBLIC_DOCTORS } from "@/fixtures/demo-doctors";
import { DEMO_PUBLIC_CLINICS } from "@/fixtures/demo-clinics";
import { SAMPLE_PUBLIC_DOCTORS } from "@/fixtures/sample-public";
import { SAMPLE_DESIGNS } from "@/lib/sample-designs";
import { sectionSchemas as doctorSchemas } from "@/lib/doctors/form";
import { sectionSchemas as siteSchemas } from "@/lib/establishments/form";
import { intakeDataSchema } from "@/lib/intake/form";
import { registry } from "@/templates/registry";
import { SITE_DESIGNS } from "@/templates/site-designs";
import {
  cleanHiddenSections,
  designSections,
  hiddenFor,
  hideableSections,
  setSectionHidden,
  showAllSections,
  TIPS_SECTION,
  visibleLinks,
  type SectionKind,
} from "@/templates/design-sections";
import type { PublicDoctor, PublicEstablishment } from "@/templates/types";

const seo = (name: string) => ({ heading: createElement("h1", null, name), intro: "INTRO", quickFacts: null });

/** Every built design with its demo data and a renderer. */
const designs: { kind: SectionKind; value: string; name: string; render: (hidden?: string[]) => string }[] = [
  ...SAMPLE_DESIGNS.filter((d) => d.ready).map((d) => {
    const doctor = (DEMO_PUBLIC_DOCTORS[d.sample] ?? SAMPLE_PUBLIC_DOCTORS[d.sample])!;
    const T = registry.portfolio[d.key as keyof typeof registry.portfolio];
    return {
      kind: "doctor" as const,
      value: d.key,
      name: d.name,
      render: (hidden?: string[]) => renderToStaticMarkup(createElement(T, { doctor: { ...doctor, hiddenSections: hidden } as PublicDoctor, seo: seo(doctor.fullName) })),
    };
  }),
  ...(["clinic", "hospital"] as const).flatMap((kind) =>
    SITE_DESIGNS[kind]
      .filter((d) => d.ready && d.sample)
      .map((d) => {
        const site = DEMO_PUBLIC_CLINICS[d.sample!]!;
        const T = (registry[kind] as Record<string, typeof registry.clinic.classic>)[d.key]!;
        return {
          kind,
          value: d.value,
          name: d.name,
          render: (hidden?: string[]) => renderToStaticMarkup(createElement(T, { site: { ...site, hiddenSections: hidden } as PublicEstablishment, seo: seo(site.name) })),
        };
      }),
  ),
];

const idOn = (html: string, id: string) => new RegExp(`\\sid="${id}"`).test(html);
const linkTo = (html: string, id: string) => html.includes(`href="#${id}"`);

describe("design sections (show or hide per design)", () => {
  it("lists the sections of every built design, the top and contact always shown", () => {
    expect(designs.length).toBe(17 + 15 + 3);
    for (const d of designs) {
      const list = designSections(d.kind, d.value);
      expect(list.length, d.name).toBeGreaterThan(6);
      expect(new Set(list.map((s) => s.id)).size, `${d.name}: ids are unique`).toBe(list.length);
      expect(list[0]!.locked, `${d.name}: the top of the page is always shown`).toBe(true);
      expect(list.some((s) => s.locked && (s.id === "appointment" || s.id === "contact")), `${d.name}: contact is always shown`).toBe(true);
      expect(hideableSections(d.kind, d.value).length, d.name).toBeGreaterThan(3);
      for (const s of list) expect(s.label.trim(), `${d.name}: #${s.id} has a name`).not.toBe("");
    }
  });

  it("each listed section is on the demo page, in page order", () => {
    for (const d of designs) {
      const html = d.render();
      const positions = designSections(d.kind, d.value)
        .filter((s) => idOn(html, s.id))
        .map((s) => html.search(new RegExp(`\\sid="${s.id}"`)));
      // The demo shows nearly all of them (some need content the demo leaves out).
      expect(positions.length, `${d.name}: sections found on the demo page`).toBeGreaterThanOrEqual(designSections(d.kind, d.value).length - 3);
      expect(positions, `${d.name}: sections listed in page order`).toEqual([...positions].sort((a, b) => a - b));
    }
  });

  it("a hidden section leaves the page with its menu links; the rest stay", () => {
    for (const d of designs) {
      const all = d.render();
      const hide = hideableSections(d.kind, d.value)
        .map((s) => s.id)
        .filter((id) => !(d.kind === "doctor" && id === TIPS_SECTION) && idOn(all, id));
      expect(hide.length, d.name).toBeGreaterThan(2);
      const html = d.render(hide);
      for (const id of hide) {
        expect(idOn(html, id), `${d.name}: #${id} hidden`).toBe(false);
        expect(linkTo(html, id), `${d.name}: no link to hidden #${id}`).toBe(false);
      }
      for (const s of designSections(d.kind, d.value).filter((s) => s.locked)) {
        if (idOn(all, s.id)) expect(idOn(html, s.id), `${d.name}: locked #${s.id} stays`).toBe(true);
      }
      // Hiding one section leaves every other one in place.
      const one = hide[0]!;
      const html1 = d.render([one]);
      expect(idOn(html1, one)).toBe(false);
      for (const id of hide.slice(1)) expect(idOn(html1, id), `${d.name}: #${id} stays when only #${one} is hidden`).toBe(true);
    }
  });

  it("stores choices per design and keeps only real, hideable sections", () => {
    let list: string[] = [];
    list = setSectionHidden(list, "t17", "faq", true);
    list = setSectionHidden(list, "t17", "gallery", true);
    list = setSectionHidden(list, "t15", "faq", true);
    expect(hiddenFor(list, "t17")).toEqual(["faq", "gallery"]);
    expect(hiddenFor(list, "t15")).toEqual(["faq"]);
    expect(hiddenFor(list, "t16")).toEqual([]);
    expect(hiddenFor(setSectionHidden(list, "t17", "faq", false), "t17")).toEqual(["gallery"]);
    expect(showAllSections(list, "t17")).toEqual(["t15:faq"]);
    // Locked, unknown and doctors' health tips (their own switch) are dropped; duplicates once.
    expect(cleanHiddenSections("doctor", ["t17:faq", "t17:faq", "t17:top", "t17:appointment", "t17:alongside", "t17:nope", "t99:faq", "t17:health-tips", "junk", 7])).toEqual(["t17:faq"]);
    expect(cleanHiddenSections(["clinic", "hospital"], ["bright-care:gallery", "prime-care:insurance", "bright-care:contact", "t2:gallery"])).toEqual(["bright-care:gallery", "prime-care:insurance"]);
  });

  it("saves through every form: the editors' design steps and Get started", () => {
    expect(doctorSchemas.templates.parse({ portfolioTemplateId: "t17", designPhotos: [], hiddenSections: ["t17:faq", "t17:top"] }).hiddenSections).toEqual(["t17:faq"]);
    expect(doctorSchemas.templates.parse({ portfolioTemplateId: "t17", designPhotos: [] }).hiddenSections).toEqual([]);
    expect(siteSchemas.design.parse({ themeKey: "general-opd", siteTemplateId: "t2", designPhotos: [], hiddenSections: ["bright-care:gallery", "bright-care:hero"] }).hiddenSections).toEqual(["bright-care:gallery"]);
    const intake = intakeDataSchema("clinic").parse({ websiteDesign: "bright-care", hiddenSections: "bright-care:gallery\nbright-care:hero\nbright-care:quick-facts" });
    expect(intake.hiddenSections).toBe("bright-care:gallery\nbright-care:quick-facts");
  });

  it("menu links skip hidden sections, other links stay", () => {
    const links = [
      { label: "About", href: "#about" },
      { label: "FAQ", href: "#faq" },
      { label: "Card", href: "/card" },
    ];
    expect(visibleLinks(["faq"], links).map((l) => l.label)).toEqual(["About", "Card"]);
    expect(visibleLinks(undefined, links)).toBe(links);
  });
});
