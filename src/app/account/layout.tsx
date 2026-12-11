import type { Metadata, Viewport } from "next";
import { INSTALL_CAPTURE_SCRIPT } from "@/components/dashboard/prefs";

/**
 * Every /account page is part of the login dashboard: it links the
 * dashboard's own web-app manifest (installable, opens at /app), unlike the
 * website, whose manifest is display "browser" and never offers install.
 * The doctor pages ((doctor)/layout) and each clinic/hospital dashboard
 * (site/[id]/(dash)/layout) draw their own frame.
 */
export const metadata: Metadata = {
  title: { absolute: "My account – MediReach" },
  robots: { index: false, follow: false },
  manifest: "/dashboard.webmanifest",
  appleWebApp: { capable: true, title: "MediReach", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#0E7C7B" };

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: INSTALL_CAPTURE_SCRIPT }} />
      {children}
    </>
  );
}
