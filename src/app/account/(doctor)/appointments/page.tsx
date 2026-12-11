import type { Metadata } from "next";
import { AppointmentsView } from "@/components/practice/pages";
import { practiceKey } from "@/lib/appointments/practice";
import { requireDoctorPage } from "@/lib/auth/doctor";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Appointments – MediReach" } };

export default async function DoctorPageAppointments({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await requireDoctorPage();
  const sp = await searchParams;
  return <AppointmentsView practice={practiceKey("doctor", me.doctor._id)} {...(sp.day ? { day: sp.day } : {})} />;
}
