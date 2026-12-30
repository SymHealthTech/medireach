"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";
import { GA_ID, GTM_ID, isTrackedPage } from "@/lib/analytics";
import { PRODUCTION_HOSTNAME } from "@/lib/site";

type AnalyticsWindow = Window & { dataLayer?: unknown[] } & Record<string, unknown>;

const SCRIPT_ID = "gtm-script";

/** Google's documented switch: while true, Analytics sends nothing. */
function setPaused(paused: boolean) {
  (window as unknown as AnalyticsWindow)[`ga-disable-${GA_ID}`] = paused;
}

function loadTagManager() {
  if (document.getElementById(SCRIPT_ID)) return;
  const w = window as unknown as AnalyticsWindow;
  const dataLayer = (w.dataLayer ??= []);
  // Google reads consent commands only as an `arguments` object, not an array.
  function gtag(..._args: unknown[]) {
    // eslint-disable-next-line prefer-rest-params
    dataLayer.push(arguments);
  }
  // Visit statistics only, no advertising (the privacy page says so).
  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted",
  });
  dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const script = document.createElement("script");
  script.id = SCRIPT_ID;
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.appendChild(script);
}

/**
 * Visit statistics for the MediReach pages that render it (marketing layout and
 * PublicHeader). The script stays in memory when a link opens another page
 * without a reload, so it is paused on private pages and when this unmounts.
 */
export function Analytics() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    const tracked = isTrackedPage(window.location.hostname, window.location.pathname, PRODUCTION_HOSTNAME);
    setPaused(!tracked);
    if (tracked) loadTagManager();
  }, [pathname]);

  // Separate from the effect above, so moving between public pages never pauses it.
  useLayoutEffect(() => () => setPaused(true), []);

  return null;
}
