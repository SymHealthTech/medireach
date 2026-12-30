import { HospitalView } from "@/components/public/HospitalView";
import { siteRoute } from "@/lib/public/site-route";

/** Hospital listing on MediReach (or the full site without a subdomain). Rendering, SEO and caching live in lib/public/site-route.tsx. */
export const revalidate = 604800; // a week: a safety net; edits clear this site's pages at once (doctorTag / siteTag)

const route = siteRoute("hospital", HospitalView);
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
