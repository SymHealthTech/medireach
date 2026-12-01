import type { Metadata } from "next";
import { DemoAdminLayout } from "@/components/demo-sites/DemoDashboard";

export const metadata: Metadata = { title: { absolute: "Hospital website dashboard (demo)" }, robots: { index: false, follow: false } };

/** Sample hospital dashboard: the same screens a hospital owner gets, with the demo hospital's data. Nothing is saved. */
export default function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ key: string }> }) {
  return (
    <DemoAdminLayout kind="hospital" params={params}>
      {children}
    </DemoAdminLayout>
  );
}
