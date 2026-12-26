import { SAMPLE_PUBLIC_DOCTORS } from "@/fixtures/sample-public";
import { cardFileResponse } from "@/lib/cards/files";
import { CARD_FILES, doctorCardSource, type CardFile } from "@/lib/cards/render";

/**
 * Sample card downloads (phone.png, phone.pdf, print.png, print.pdf),
 * rendered from fixtures. A card render costs seconds of CPU, so each file is
 * drawn once per card-design change and kept in the card store, and the route
 * is static: made on its first request, then served from the cache to every
 * host (apex and sample subdomain). Never read the request here (query
 * strings would split the cache).
 */
export const dynamic = "force-static";

export async function GET(_req: Request, { params }: { params: Promise<{ key: string; file: string }> }) {
  const { key, file } = await params;
  const sample = SAMPLE_PUBLIC_DOCTORS[key as keyof typeof SAMPLE_PUBLIC_DOCTORS];
  if (!sample || !(file in CARD_FILES)) return new Response("Not found", { status: 404 });
  // Photos in public/ become absolute site URLs in cardProps.
  return cardFileResponse(doctorCardSource(sample), file as CardFile, { cacheControl: "public, max-age=3600", download: false, owner: `sample-${key}` });
}
