import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * Brand fonts for images drawn on the server (visiting cards, share images).
 * In its own file so a share image never imports the card designs: Next.js
 * loads whatever browser code an opengraph-image file can reach on every page
 * (test/bundle-guards.test.ts).
 */

const FONT_DIR = join(process.cwd(), "src", "assets", "fonts");

type FontDef = { name: string; data: ArrayBuffer; weight: 400 | 600 | 700; style: "normal" };
let fontsPromise: Promise<FontDef[]> | null = null;

async function load(file: string): Promise<ArrayBuffer> {
  const buf = await readFile(join(FONT_DIR, file));
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
}

/** Brand fonts for Satori (WOFF; loaded once per server instance). */
export function cardFonts(): Promise<FontDef[]> {
  fontsPromise ??= Promise.all([
    load("fraunces-latin-600-normal.woff").then((data) => ({ name: "Fraunces", data, weight: 600 as const, style: "normal" as const })),
    load("plus-jakarta-sans-latin-400-normal.woff").then((data) => ({ name: "Jakarta", data, weight: 400 as const, style: "normal" as const })),
    load("plus-jakarta-sans-latin-600-normal.woff").then((data) => ({ name: "Jakarta", data, weight: 600 as const, style: "normal" as const })),
    load("plus-jakarta-sans-latin-700-normal.woff").then((data) => ({ name: "Jakarta", data, weight: 700 as const, style: "normal" as const })),
  ]).catch((err) => {
    fontsPromise = null;
    throw err;
  });
  return fontsPromise;
}
