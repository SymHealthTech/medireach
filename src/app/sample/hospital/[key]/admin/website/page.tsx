import { DemoWebsitePage } from "@/components/demo-sites/DemoSitePages";

export default function Page({ params, searchParams }: { params: Promise<{ key: string }>; searchParams: Promise<{ tab?: string }> }) {
  return <DemoWebsitePage kind="hospital" params={params} searchParams={searchParams} />;
}
