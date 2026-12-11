import type { Metadata } from "next";
import { StaffView } from "@/components/practice/pages";
import { practiceKey } from "@/lib/appointments/practice";
import { requireDoctorPage } from "@/lib/auth/doctor";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Receptionists – MediReach" } };

export default async function DoctorPageStaff() {
  const me = await requireDoctorPage();
  return <StaffView practice={practiceKey("doctor", me.doctor._id)}/>;
}
