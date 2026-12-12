import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DASHBOARD_SCREENS, designScreens, pickerScreens } from "@/lib/design-screens";
import { comingSoonClinicTypes, galleryGroups, homeGallery } from "@/lib/home-gallery";
import { DESIGN_GROUPS, DESIGN_OPTIONS, DOCTOR_DESIGN_GROUPS } from "@/lib/intake/form";
import { SAMPLE_DESIGNS } from "@/lib/sample-designs";
import { SITE_DESIGNS } from "@/templates/site-designs";

const onDisk = (url: string) => existsSync(path.join(process.cwd(), "public", url));

describe("design screenshots", () => {
  it("has desktop, full-page and phone screenshots of every built design (npm run screens)", () => {
    const missing: string[] = [];
    const check = (label: string, s: ReturnType<typeof designScreens>) => {
      if (!s) return missing.push(`${label}: not in the manifest`);
      for (const f of [s.desktop, s.full, s.phone]) if (!onDisk(f)) missing.push(f);
    };
    for (const d of SAMPLE_DESIGNS.filter((x) => x.ready)) check(`doctor/${d.key}`, designScreens("doctor", d.key));
    for (const kind of ["clinic", "hospital"] as const) for (const d of SITE_DESIGNS[kind].filter((x) => x.ready)) check(`${kind}/${d.value}`, designScreens(kind, d.value));
    // Demo dashboard and appointment queue (homepage, product pages, /appointment-app).
    for (const d of DASHBOARD_SCREENS) check(`dashboard/${d.value}`, designScreens("dashboard", d.value));
    expect(missing).toEqual([]);
  });

  it("gives every built design in the pickers a screenshot", () => {
    for (const o of DESIGN_OPTIONS.doctor.filter((x) => x.ready)) expect(pickerScreens("doctor", o.value), `doctor/${o.value}`).not.toBeNull();
    for (const kind of ["clinic", "hospital"] as const) {
      for (const d of DESIGN_GROUPS[kind].flatMap((g) => g.designs).filter((x) => x.ready)) expect(pickerScreens(kind, d.value), `${kind}/${d.value}`).not.toBeNull();
    }
  });

  it("lists built designs with demo links in the homepage gallery, and the rest as coming soon", () => {
    const g = homeGallery();
    expect(g.doctor).toHaveLength(SAMPLE_DESIGNS.length);
    for (const d of [...g.doctor, ...g.clinic, ...g.hospital]) {
      if (d.screens) {
        expect(d.demoHref).toMatch(/^\/sample\//);
        expect(d.startHref).toBe(`/get-started/${d.kind}?design=${d.value}`);
        expect(d.host).toMatch(/\.medireach\.co\.in$/);
      } else {
        expect(d.demoHref).toBeUndefined();
        expect(d.startHref).toBeUndefined();
      }
    }
    // Specialty clinic types without a design are "coming soon" (skin has Radiance, dental has Pearl); General / Multispecialty are not.
    const soon = comingSoonClinicTypes().map((t) => t.value);
    expect(soon).toContain("eye");
    expect(soon).not.toContain("dental");
    expect(soon).not.toContain("skin");
    expect(soon).not.toContain("general-opd");
    expect(soon).not.toContain("multispecialty");
  });

  it("groups the homepage gallery by specialty, as the design pickers do", () => {
    const groups = galleryGroups();
    const gallery = homeGallery();
    // Doctors open on the general designs; each specialty shows only its own.
    expect(groups.doctor[0]).toMatchObject({ value: "general", designs: ["classic", "t2", "t3", "t4", "t5"] });
    expect(groups.doctor.find((g) => g.value === "dermatologist")?.designs).toEqual(["t6", "t7", "t8"]);
    expect(groups.clinic.find((g) => g.value === "skin")?.designs).toEqual(["radiance", "velvet", "aura"]);
    expect(groups.hospital.length).toBeGreaterThan(0);
    // Every specialty is listed: those still coming have no designs, their slots, and come after the built ones.
    expect(groups.doctor).toHaveLength(DOCTOR_DESIGN_GROUPS.length);
    expect(groups.clinic).toHaveLength(DESIGN_GROUPS.clinic.length);
    expect(groups.doctor.find((g) => g.value === "cardiologist")).toMatchObject({ designs: [], slots: 3 });
    expect(groups.clinic.find((g) => g.value === "eye")).toMatchObject({ designs: [], slots: 3 });
    for (const kind of ["doctor", "clinic", "hospital"] as const) {
      const firstSoon = groups[kind].findIndex((g) => g.designs.length === 0);
      if (firstSoon >= 0) expect(groups[kind].slice(firstSoon).every((g) => g.designs.length === 0), kind).toBe(true);
    }
    // Every built design is under at least one chip, and every chip design is in the gallery.
    for (const kind of ["doctor", "clinic", "hospital"] as const) {
      const shown = new Set(groups[kind].flatMap((g) => g.designs));
      for (const d of gallery[kind].filter((x) => x.screens)) expect(shown.has(d.value), `${kind} ${d.value}`).toBe(true);
      for (const v of shown) expect(gallery[kind].some((d) => d.value === v), `${kind} ${v}`).toBe(true);
    }
  });
});
