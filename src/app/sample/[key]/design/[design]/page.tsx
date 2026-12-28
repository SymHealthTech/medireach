import { SampleSiteView } from "@/components/public/SampleSiteView";
import { SAMPLE_PUBLIC_DOCTORS } from "@/fixtures/sample-public";
import { SAMPLE_DESIGNS } from "@/lib/sample-designs";

export { generateMetadata } from "../../page";

/** /sample/[key]?design=… (rewritten here by next.config.mjs), static like the sample page itself. */
export const dynamicParams = true;
export function generateStaticParams() {
  // The links the site itself uses: each design with its own demo doctor. Others are made on first visit.
  return SAMPLE_DESIGNS.filter((d) => d.ready && SAMPLE_PUBLIC_DOCTORS[d.sample]).map((d) => ({ key: d.sample, design: d.key }));
}

export default async function SampleInDesignPage({ params }: { params: Promise<{ key: string; design: string }> }) {
  const { key, design } = await params;
  return <SampleSiteView sampleKey={key} design={design} />;
}
