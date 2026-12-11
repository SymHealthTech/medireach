import type { Metadata } from "next";
import { SettingsView } from "@/components/practice/pages";
import { practiceKey } from "@/lib/appointments/practice";
import { requireDoctorPage } from "@/lib/auth/doctor";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Settings – MediReach" } };

export default async function DoctorPageSettings() {
  const me = await requireDoctorPage();
  return <SettingsView practice={practiceKey("doctor", me.doctor._id)} email={me.email} />;
}
