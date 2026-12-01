import type { Metadata } from "next";
import { DemoAdminLayout } from "@/components/demo-sites/DemoDashboard";

export const metadata: Metadata = { title: { absolute: "Clinic website dashboard (demo)" }, robots: { index: false, follow: false } };

/** Sample clinic dashboard: the same screens a clinic owner gets, with the demo clinic's data. Nothing is saved. */
export default function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ key: string }> }) {
  return (
    <DemoAdminLayout kind="clinic" params={params}>
      {children}
    </DemoAdminLayout>
  );
}
