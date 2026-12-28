import { siteDoctorRoute } from "@/lib/public/site-doctor-route";

/** A doctor's page on the hospital's own website. Logic in lib/public/site-doctor-route.tsx. */
export const dynamic = "force-static"; // made once, then cached; never read the request here
export const revalidate = 604800; // a week: a safety net; edits clear it at once (siteTag)
export async function generateStaticParams() {
  return [];
}

const route = siteDoctorRoute("hospital");
export const generateMetadata = route.generateMetadata;
export default route.Page;
