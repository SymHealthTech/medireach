import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DASHBOARD_SCREENS, designScreens, pickerScreens } from "@/lib/design-screens";
import { comingSoonClinicTypes, homeGallery } from "@/lib/home-gallery";
import { DESIGN_GROUPS, DESIGN_OPTIONS } from "@/lib/intake/form";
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
});
