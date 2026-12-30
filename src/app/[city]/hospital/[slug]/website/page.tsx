import { HospitalView } from "@/components/public/HospitalView";
import { siteWebsiteRoute } from "@/lib/public/site-route";

/**
 * The hospital's own website on its subdomain (middleware rewrite; 404 on the apex).
 * Rendering, SEO and caching live in lib/public/site-route.tsx.
 */
export const revalidate = 604800; // a week: a safety net; edits clear this site's pages at once (doctorTag / siteTag)

const route = siteWebsiteRoute("hospital", HospitalView);
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
