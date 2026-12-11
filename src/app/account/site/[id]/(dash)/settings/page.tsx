import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SettingsView } from "@/components/practice/pages";
import { practiceKey } from "@/lib/appointments/practice";
import { requireAccountPage } from "@/lib/auth/doctor";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Settings – MediReach" } };

export default async function SitePageSettings({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireAccountPage();
  const { id } = await params;
  const site = me.sites.find((s) => String(s._id) === id);
  if (!site) notFound();
  return <SettingsView practice={practiceKey("site", site._id)} email={me.email} />;
}
