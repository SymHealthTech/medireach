import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StaffView } from "@/components/practice/pages";
import { practiceKey } from "@/lib/appointments/practice";
import { requireAccountPage } from "@/lib/auth/doctor";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Receptionists – MediReach" } };

export default async function SitePageStaff({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireAccountPage();
  const { id } = await params;
  const site = me.sites.find((s) => String(s._id) === id);
  if (!site) notFound();
  return <StaffView practice={practiceKey("site", site._id)}/>;
}
