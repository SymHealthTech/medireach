"use client";

import { PageError } from "@/components/dashboard/PageError";

/** Errors inside the dashboard (weak internet included): a clear message and retry, with the menu still in place. */
export default function DashboardError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <PageError {...props} />;
}
