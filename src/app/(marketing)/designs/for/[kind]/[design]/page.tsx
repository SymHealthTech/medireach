import { DesignsGallery } from "@/components/marketing/DesignsGallery";
import { INTAKE_KINDS } from "@/lib/constants";

export { metadata } from "../../../page";

export const revalidate = 86400; // settings changes clear it at once (cache tags)

/** /designs?for=…&design=… (rewritten here by next.config.mjs; "any" = no design given), static like /designs itself. */
export function generateStaticParams() {
  return INTAKE_KINDS.map((kind) => ({ kind, design: "any" }));
}

export default async function DesignsForPage({ params }: { params: Promise<{ kind: string; design: string }> }) {
  const { kind, design } = await params;
  return <DesignsGallery audience={kind} design={design} />;
}
