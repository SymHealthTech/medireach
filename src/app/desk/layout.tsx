import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { LogOut } from "lucide-react";
import { deskLogoutAction } from "@/app/app/actions";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { DASH_THEME_COOKIE, INSTALL_CAPTURE_SCRIPT, LOGOUT_CLASS } from "@/components/dashboard/prefs";
import { dayStats } from "@/lib/appointments/service";
import { requireDeskPage } from "@/lib/auth/desk";

export const metadata: Metadata = {
  title: { absolute: "Reception – MediReach" },
  robots: { index: false, follow: false },
  manifest: "/dashboard.webmanifest",
  appleWebApp: { capable: true, title: "MediReach", statusBarStyle: "default" },
};
export const viewport: Viewport = { themeColor: "#0E7C7B" };

/**
 * The receptionist's desk: only the practice's appointment queue and patient
 * search. No website tools, transactions, settings or other logins.
 */
export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const me = await requireDeskPage();
  const [stats, store] = await Promise.all([dayStats(me.practice.key), cookies()]);
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: INSTALL_CAPTURE_SCRIPT }} />
      <DashboardShell
        brand={{ name: me.practice.name, subtitle: "Reception", ...(me.practice.logoUrl ? { logoUrl: me.practice.logoUrl } : {}) }}
        roleLabel={`Reception · ${me.name}`}
        nav={[
          {
            label: "Reception",
            items: [
              { href: "/desk", label: "Appointments", short: "Queue", icon: "queue", exact: true, tab: true, ...(stats.waiting ? { badge: stats.waiting } : {}) },
              { href: "/desk/patients", label: "Patients", icon: "patients", tab: true },
            ],
          },
        ]}
        initialDark={store.get(DASH_THEME_COOKIE)?.value === "dark"}
        logout={
          <form action={deskLogoutAction}>
            <button type="submit" className={LOGOUT_CLASS}>
              <LogOut className="size-4" strokeWidth={1.75} /> Log out
            </button>
          </form>
        }
      >
        {children}
      </DashboardShell>
    </>
  );
}
