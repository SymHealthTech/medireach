import { OG_SIZE, renderSiteOgImage } from "@/lib/og/site-og";

/** Link preview image (WhatsApp, social). */
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Hospital on MediReach";
export const dynamic = "force-static"; // made once, then cached for every host and query string; never read the request here
export const revalidate = 604800; // a week: a safety net; edits clear this site's pages at once (doctorTag / siteTag)

export default async function OgImage({ params }: { params: Promise<{ city: string; slug: string }> }) {
  const { city, slug } = await params;
  return renderSiteOgImage("hospital", city, slug);
}
