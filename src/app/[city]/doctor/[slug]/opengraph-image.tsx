import { ImageResponse } from "next/og";
import { cloudinaryJpg } from "@/lib/cards/photo";
import { cardFonts } from "@/lib/cards/render";
import { doctorCardOwner } from "@/lib/cards/store";
import { noOgImage, storedOgImage } from "@/lib/og/stored";
import { getLiveDoctor } from "@/lib/public/data";
import { primaryClinic } from "@/lib/seo/profile";
import { SLUG_RE } from "@/lib/slug";

/**
 * Dynamic Open Graph image: this is the WhatsApp / social link preview.
 * Name, specialty, area, photo and the MediReach mark on the brand palette,
 * in the brand fonts (Fraunces + Plus Jakarta Sans).
 */

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Doctor profile on MediReach";
export const dynamic = "force-static"; // made once, then cached for every host and query string; never read the request here
export const revalidate = 604800; // a week: a safety net; edits clear this site's pages at once (doctorTag / siteTag)

const INK = "#0A3F3F";
const PAPER = "#F7F9FA";
const MARIGOLD = "#F2994A";
const SAGE = "#E0F2F1";
const MUTED = "#5B6573";

function initials(name: string): string {
  const parts = name.replace(/^Dr\.?\s+/i, "").split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.at(-1)?.[0] ?? "")).toUpperCase();
}

export default async function OgImage({ params }: { params: Promise<{ city: string; slug: string }> }) {
  const { city, slug } = await params;
  const d = SLUG_RE.test(city) && SLUG_RE.test(slug) ? await getLiveDoctor(city, slug) : null;
  if (!d) return noOgImage();

  const name = d.fullName;
  const clinic = primaryClinic(d);
  const specialty = d.primarySpecialty?.name ?? "Doctor";
  const place = clinic ? `${clinic.area.name}, ${clinic.city.name}` : "";
  const nameSize = name.length > 26 ? 60 : 72;

  const inputs = { name, specialty, place, degrees: d.degreesLine, photo: d.photo?.url ?? null };
  return storedOgImage(doctorCardOwner(d.id), inputs, async () => new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: PAPER, fontFamily: "Jakarta" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: "64px 56px 56px 72px" }}>
          <div style={{ display: "flex", alignItems: "flex-end", fontSize: 34, fontWeight: 600, color: INK, fontFamily: "Fraunces" }}>
            MediReach
            <div style={{ width: 10, height: 10, borderRadius: 999, background: MARIGOLD, marginLeft: 4, marginBottom: 9 }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: nameSize, fontWeight: 600, color: INK, lineHeight: 1.1, fontFamily: "Fraunces" }}>{name}</div>
            <div style={{ fontSize: 38, fontWeight: 600, color: INK, marginTop: 20 }}>{specialty}</div>
            {place && <div style={{ fontSize: 32, color: MUTED, marginTop: 10 }}>{place}</div>}
            {d.degreesLine && <div style={{ fontSize: 26, color: MUTED, marginTop: 10 }}>{d.degreesLine}</div>}
          </div>
          <div style={{ display: "flex", fontSize: 24, color: MUTED }}>Timings · Address · Contact</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 480, background: SAGE }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 360,
              height: 360,
              borderRadius: 999,
              border: `6px solid ${MARIGOLD}`,
              background: PAPER,
              overflow: "hidden",
            }}
          >
            {d.photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser
              <img src={cloudinaryJpg(d.photo.url, 440)} width={348} height={348} alt="" style={{ objectFit: "cover" }} />
            ) : (
              <div style={{ fontSize: 140, fontWeight: 600, color: INK, fontFamily: "Fraunces" }}>{initials(name)}</div>
            )}
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: 14, background: INK }} />
      </div>
    ),
    { ...size, fonts: await cardFonts() },
  ));
}
