/**
 * Google Tag Manager + Analytics for MediReach's own public pages. Both ids are
 * public (every visitor's browser sees them). The container sends to GA_ID.
 */
export const GTM_ID = "GTM-N97MC29F";
export const GA_ID = "G-LLD779DX5G";

/** Dashboards, logins and pages with private details in the address. */
const PRIVATE_PATHS = ["/admin", "/account", "/desk", "/app", "/login", "/doctor-login", "/preview", "/get-started/continue"];

/** Only the live MediReach domain counts: never localhost, previews or doctors' own websites. */
export function isTrackedPage(hostname: string, pathname: string, productionHostname: string): boolean {
  return hostname === productionHostname && !PRIVATE_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}
