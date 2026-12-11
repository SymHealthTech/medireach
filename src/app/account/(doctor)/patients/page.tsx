import type { Metadata } from "next";
import { PatientsView } from "@/components/practice/pages";
import { practiceKey } from "@/lib/appointments/practice";
import { requireDoctorPage } from "@/lib/auth/doctor";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Patients – MediReach" } };

export default async function DoctorPagePatients({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await requireDoctorPage();
  const sp = await searchParams;
  return <PatientsView practice={practiceKey("doctor", me.doctor._id)} {...(sp.q ? { q: sp.q } : {})} />;
}
