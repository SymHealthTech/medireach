import { hostKind } from "@/lib/domains/shared";
import { getRouteByDomain } from "@/lib/public/data";

/**
 * Own domain → site lookup used by the edge middleware (which can't talk to
 * MongoDB), like /api/public/subdomain/[sub]. CDN-cached briefly: a domain
 * that was just connected or expired takes effect within about five minutes.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ host: string }> }) {
  const host = decodeURIComponent((await params).host).toLowerCase();
  const route = hostKind(host) === "custom" ? await getRouteByDomain(host) : null;
  return Response.json(route ?? { error: "not_found" }, {
    status: route ? 200 : 404,
    headers: {
      "Cache-Control": route ? "public, max-age=0, s-maxage=300, stale-while-revalidate=600" : "public, max-age=0, s-maxage=30",
    },
  });
}
