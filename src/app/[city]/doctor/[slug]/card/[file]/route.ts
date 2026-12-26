import { cardFileResponse } from "@/lib/cards/files";
import { CARD_FILES, doctorCardSource, type CardFile } from "@/lib/cards/render";
import { doctorCardOwner } from "@/lib/cards/store";
import { getLiveDoctor } from "@/lib/public/data";
import { getReadyTemplates } from "@/lib/public/templates";
import { SLUG_RE } from "@/lib/slug";

/**
 * Card downloads for published doctors: phone.png (1080 × 1920), phone.pdf,
 * print.png (85 × 55 mm at 300 dpi) and print.pdf.
 *
 * A card render costs seconds of CPU, so it happens once per change of the
 * card: the drawn file is kept in the card store (src/lib/cards/store.ts),
 * which outlives deployments. On top of that the route is static: made on its
 * first request in a deployment (from the store), then served from the cache
 * to every host (apex, subdomain, own domain) and every query string. Editing
 * the doctor or the designs clears it through the cache tags of getLiveDoctor
 * / getReadyTemplates; the links' ?v=<updatedAt> only refreshes browser
 * caches. Never read the request here. The page's download links save the
 * file with their `download` attribute.
 */
export const dynamic = "force-static";
export const revalidate = 604800; // a week: a safety net; edits clear it at once (doctorTag)

export async function GET(_req: Request, { params }: { params: Promise<{ city: string; slug: string; file: string }> }) {
  const { city, slug, file } = await params;
  if (!(file in CARD_FILES) || !SLUG_RE.test(city) || !SLUG_RE.test(slug)) return new Response("Not found", { status: 404 });
  const doctor = await getLiveDoctor(city, slug);
  if (!doctor) return new Response("Not found", { status: 404 });
  return cardFileResponse(doctorCardSource(doctor, await getReadyTemplates()), file as CardFile, {
    cacheControl: "public, max-age=3600",
    download: false,
    owner: doctorCardOwner(doctor.id),
  });
}
