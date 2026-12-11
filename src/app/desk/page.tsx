import { AppointmentsView } from "@/components/practice/pages";
import { requireDeskPage } from "@/lib/auth/desk";

export const dynamic = "force-dynamic";

export default async function DeskQueuePage({ searchParams }: { searchParams: Promise<{ day?: string }> }) {
  const me = await requireDeskPage();
  const { day } = await searchParams;
  return <AppointmentsView practice={me.practice.key} {...(day ? { day } : {})} />;
}
