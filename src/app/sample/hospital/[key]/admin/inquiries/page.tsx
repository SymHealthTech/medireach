import { DemoInquiriesPage } from "@/components/demo-sites/DemoSitePages";

export const dynamic = "force-dynamic";

export default function Page({ params, searchParams }: { params: Promise<{ key: string }>; searchParams: Promise<{ status?: string }> }) {
  return <DemoInquiriesPage kind="hospital" params={params} searchParams={searchParams} />;
}
