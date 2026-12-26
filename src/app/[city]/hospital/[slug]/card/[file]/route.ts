import { siteCardRoute } from "@/lib/public/site-card-route";

/** Card downloads: phone.png, phone.pdf, print.png, print.pdf (published sites only); static, see the doctor card route. */
export const dynamic = "force-static";
export const revalidate = 604800; // a week: a safety net, the establishments tag is primary

export const GET = siteCardRoute("hospital").GET;
