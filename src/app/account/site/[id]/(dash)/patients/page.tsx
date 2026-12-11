import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PatientsView } from "@/components/practice/pages";
import { practiceKey } from "@/lib/appointments/practice";
import { requireAccountPage } from "@/lib/auth/doctor";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Patients – MediReach" } };

export default async function SitePagePatients({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await requireAccountPage();
  const { id } = await params;
  const site = me.sites.find((s) => String(s._id) === id);
  if (!site) notFound();
  const sp = await searchParams;
  return <PatientsView practice={practiceKey("site", site._id)} {...(sp.q ? { q: sp.q } : {})} />;
}
