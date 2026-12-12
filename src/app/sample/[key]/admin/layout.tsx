import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoPracticeFrame } from "@/components/demo-sites/DemoPracticeFrame";
import { demoDoctor, demoName } from "@/fixtures/demo-doctors/dashboard";

export const metadata: Metadata = { title: { absolute: "Doctor dashboard (demo)" }, robots: { index: false, follow: false } };

/**
 * Sample dashboard shown to doctors: the same app and screens as a real
 * doctor's login (/account): the appointment app (queue, patients,
 * transactions, receptionists, settings) and the website tools, filled with
 * the demo doctor's fictional data. Changes stay on screen; nothing is saved.
 */
export default async function DemoAdminLayout({ children, params }: { children: React.ReactNode; params: Promise<{ key: string }> }) {
  const { key } = await params;
  const d = demoDoctor(key);
  if (!d) notFound();
  return (
    <DemoPracticeFrame
      kind="doctor"
      base={`/sample/${key}/admin`}
      brand={{ name: demoName(d), subtitle: d.primarySpecialty.name, logoUrl: d.photo.url }}
      practice={{ practice: `demo:${key}`, name: demoName(d), slug: d.primarySpecialty.slug }}
      newRequests={d.inquiries.filter((q) => q.status === "new").length}
      cardHref={`/sample/${key}/card`}
      websiteHref={`/sample/${key}`}
      loginHref={`/sample/${key}/login`}
    >
      {children}
    </DemoPracticeFrame>
  );
}
