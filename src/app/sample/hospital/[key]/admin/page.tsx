import { DemoOverviewPage } from "@/components/demo-sites/DemoSitePages";

export const dynamic = "force-dynamic";

export default function Page({ params }: { params: Promise<{ key: string }> }) {
  return <DemoOverviewPage kind="hospital" params={params} />;
}
