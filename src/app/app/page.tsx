import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";
import { CalendarDays, IndianRupee, ShieldCheck, Users } from "lucide-react";
import { AppLoginTabs } from "@/components/account/AppLoginTabs";
import { LogoBadge, LogoWordmark } from "@/components/brand/Logo";
import { INSTALL_CAPTURE_SCRIPT } from "@/components/dashboard/prefs";
import { getCurrentAccount } from "@/lib/auth/doctor";
import { getCurrentDesk } from "@/lib/auth/desk";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { absolute: "MediReach Dashboard – Log in" },
  description: "Appointments, patients and fees for your clinic: the MediReach login dashboard.",
  robots: { index: false, follow: false },
  manifest: "/dashboard.webmanifest",
  appleWebApp: { capable: true, title: "MediReach", statusBarStyle: "default" },
};
export const viewport: Viewport = { themeColor: "#0A3F3F" };

const POINTS = [
  { icon: CalendarDays, text: "Today's queue with tokens, online bookings included" },
  { icon: Users, text: "Old patients found by name or mobile in seconds" },
  { icon: IndianRupee, text: "Fees, balances and income by day, month and year" },
  { icon: ShieldCheck, text: "Receptionist logins that see only the queue" },
];

/**
 * Start page of the installed dashboard app (the manifest's start_url) and
 * the receptionist login. Already logged in: straight to the dashboard
 * (owners) or the desk (receptionists).
 */
export default async function AppEntryPage({ searchParams }: { searchParams: Promise<{ as?: string; go?: string }> }) {
  const [owner, desk] = await Promise.all([getCurrentAccount(), getCurrentDesk()]);
  const { as, go } = await searchParams;
  if (owner && as !== "desk") {
    const base = !owner.doctor && owner.sites.length === 1 ? `/account/site/${owner.sites[0]!._id}` : "/account";
    redirect(go === "queue" && (owner.doctor || owner.sites.length === 1) ? `${base}/appointments` : base);
  }
  if (desk) redirect("/desk");

  return (
    <main className="min-h-dvh bg-paper lg:grid lg:grid-cols-[1fr_1.05fr]">
      <script dangerouslySetInnerHTML={{ __html: INSTALL_CAPTURE_SCRIPT }} />
      <aside className="mr-ink-bg relative hidden overflow-hidden p-12 text-paper lg:flex lg:flex-col lg:justify-between">
        <span aria-hidden className="absolute -right-32 -top-32 size-96 rounded-full border border-paper/10" />
        <span aria-hidden className="absolute -bottom-24 -left-24 size-72 rounded-full border border-paper/10" />
        <div className="relative">
          <LogoBadge className="size-12" />
          <p className="mt-10 max-w-md font-display text-[40px] font-semibold leading-[1.1] tracking-[-0.015em]">
            Your clinic&apos;s day, <span className="text-marigold">in one calm screen.</span>
          </p>
          <p className="mt-4 max-w-md text-paper/75">Appointments, patients and fees for doctors, clinics and hospitals, on your phone or the front-desk computer.</p>
        </div>
        <ul className="relative mt-12 space-y-4">
          {POINTS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-paper/10 ring-1 ring-paper/15">
                <Icon aria-hidden className="size-5 text-marigold" strokeWidth={1.75} />
              </span>
              <span className="text-paper/90">{text}</span>
            </li>
          ))}
        </ul>
        <p className="relative text-xs text-paper/55">We keep only names, age, gender, area, mobile and fees. Never medical records.</p>
      </aside>

      <div className="flex min-h-dvh flex-col justify-center px-5 py-10 sm:px-10 lg:min-h-0">
        <div className="mx-auto w-full max-w-[440px]">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <LogoBadge className="size-11" />
            <LogoWordmark className="text-2xl" />
          </div>
          <AppLoginTabs initial={as === "desk" ? "desk" : "owner"} />
        </div>
      </div>
    </main>
  );
}
