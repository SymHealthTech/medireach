import { ClinicView } from "@/components/public/ClinicView";
import { siteRoute } from "@/lib/public/site-route";

/** Clinic listing on MediReach (or the full site without a subdomain). Rendering, SEO and caching live in lib/public/site-route.tsx. */
export const revalidate = 604800; // a week: a safety net; edits clear this site's pages at once (doctorTag / siteTag)

const route = siteRoute("clinic", ClinicView);
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
