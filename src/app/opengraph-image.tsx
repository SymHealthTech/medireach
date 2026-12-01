import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { BRAND } from "@/content/marketing";
import { cardFonts } from "@/lib/cards/render";

/** Site-wide Open Graph image for the marketing pages (doctor pages have their own). */

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `MediReach: ${BRAND.tagline.join(" ")}`;

const INK = "#0A3F3F";
const PAPER = "#F7F9FA";
const MARIGOLD = "#F2994A";
const SAGE = "#E0F2F1";

export default async function OgImage() {
  const icon = `data:image/png;base64,${(await readFile(join(process.cwd(), "public", "icon-192.png"))).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: INK, padding: "72px 80px", fontFamily: "Jakarta" }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 44, fontWeight: 600, color: PAPER, fontFamily: "Fraunces" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs a plain img */}
          <img src={icon} width={60} height={60} alt="" style={{ marginRight: 16 }} />
          MediReach
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {BRAND.tagline.map((t, i) => (
            <div key={t} style={{ fontSize: 70, fontWeight: 600, color: i === BRAND.tagline.length - 1 ? MARIGOLD : PAPER, lineHeight: 1.08, fontFamily: "Fraunces" }}>
              {t}
            </div>
          ))}
          <div style={{ fontSize: 32, color: SAGE, marginTop: 26, maxWidth: 980 }}>{BRAND.line}</div>
        </div>
        <div style={{ display: "flex", fontSize: 28, color: MARIGOLD, fontWeight: 600 }}>Websites · Digital visiting cards · Across India</div>
      </div>
    ),
    { ...size, fonts: await cardFonts() },
  );
}
