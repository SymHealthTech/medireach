import { DEMO_PUBLIC_CLINICS } from "@/fixtures/demo-clinics";
import { CARD_FILES, siteCardFileResponse, type CardFile } from "@/lib/cards/render";

/**
 * Demo clinic card downloads (phone/print PNG and PDF), rendered from the
 * fixture. The logo lives in public/, so the image renderer gets it as an
 * absolute URL on this site.
 */
export async function GET(req: Request, { params }: { params: Promise<{ key: string; file: string }> }) {
  const { key, file } = await params;
  const sample = DEMO_PUBLIC_CLINICS[key];
  if (!sample || !(file in CARD_FILES)) return new Response("Not found", { status: 404 });
  const site = sample.logo?.url.startsWith("/") ? { ...sample, logo: { ...sample.logo, url: new URL(sample.logo.url, req.url).href } } : sample;
  return siteCardFileResponse(site, file as CardFile, {
    cacheControl: "public, max-age=3600, s-maxage=86400",
    download: new URL(req.url).searchParams.get("download") === "1",
  });
}
