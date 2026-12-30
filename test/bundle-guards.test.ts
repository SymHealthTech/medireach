import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { cardGallery } from "@/lib/cards/gallery";

/**
 * Guards for page weight, from the December 2026 audit: every page of the site
 * loaded the browser code of all 37 website designs (150 KB extra), because
 * the share-image files imported the design registry, and Next.js puts whatever
 * browser code an opengraph-image file can reach into the script every page loads.
 */

const ROOT = join(__dirname, "..");
const SRC = join(ROOT, "src");

function resolveImport(from: string, spec: string): string | undefined {
  const base = spec.startsWith("@/") ? join(SRC, spec.slice(2)) : spec.startsWith(".") ? resolve(dirname(from), spec) : undefined;
  if (!base) return undefined;
  return [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts"), join(base, "index.tsx")].find((f) => existsSync(f) && statSync(f).isFile());
}

/** Client components a server file can reach through its imports (type-only imports don't count). */
function clientFilesOf(entry: string): string[] {
  const seen = new Set([entry]);
  const queue = [entry];
  const clients: string[] = [];
  while (queue.length) {
    const file = queue.shift()!;
    const src = readFileSync(file, "utf8");
    if (/^\s*["']use client["']/.test(src)) {
      clients.push(relative(SRC, file).replaceAll("\\", "/"));
      continue;
    }
    for (const m of src.matchAll(/(?:^|\n)\s*(?:import|export)\s+(?!type\b)(?:[^"';]*?from\s*)?["']([^"']+)["']/g)) {
      const next = resolveImport(file, m[1]!);
      if (next && !seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  return clients;
}

const filesUnder = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? filesUnder(join(dir, e.name)) : [join(dir, e.name)]));

describe("page weight", () => {
  const imageFiles = filesUnder(join(SRC, "app")).filter((f) => /[\\/](opengraph-image|twitter-image|icon|apple-icon)\.tsx?$/.test(f));

  it("share images reach no browser code", () => {
    expect(imageFiles.length).toBeGreaterThanOrEqual(4);
    for (const f of imageFiles) expect(clientFilesOf(f), relative(SRC, f)).toEqual([]);
  });

  it.each([
    ["app/[city]/doctor/[slug]/website/page.tsx", "portfolio"],
    ["app/[city]/clinic/[slug]/website/page.tsx", "clinic"],
    ["app/[city]/hospital/[slug]/website/page.tsx", "hospital"],
  ])("%s ships no registry with every design", (page, own) => {
    const clients = clientFilesOf(join(SRC, page));
    expect(clients.some((c) => c.startsWith(`templates/${own}/`))).toBe(true);
    const lastOfOthers = { portfolio: "templates/portfolio/t17/", clinic: "templates/clinic/t16/", hospital: "templates/hospital/t4/" };
    for (const [kind, dir] of Object.entries(lastOfOthers)) if (kind !== own) expect(clients.filter((c) => c.startsWith(dir))).toEqual([]);
  });
});

describe("visiting card gallery", () => {
  it("has a picture of every card (npm run cards:gallery)", () => {
    const missing = cardGallery().flatMap((g) => Object.values(g.images).filter((url) => !existsSync(join(ROOT, "public", url))));
    expect(missing).toEqual([]);
  });
});
