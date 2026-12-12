import manifest from "@/data/design-screens.json";

/**
 * Screenshots of the built website designs, taken from their demo sites by
 * `npm run screens` (scripts/capture-screens.mts), which also writes the
 * manifest. A design with no screenshot shows as "coming soon" wherever
 * designs are listed with pictures (homepage gallery, design pickers).
 *
 * Files: public/templates/screens/<kind>/<value>-{desktop,full,phone}.jpg.
 * desktop = first screen at 1440 × 900; full = the page from the top, 1440
 * wide (`fullHeight` px tall) for the hover scroll; phone = 390 × 844 at 2×.
 */
export const SCREEN_DIR = "/templates/screens";

/** doctor = portfolio slot key (classic, t2…); clinic/hospital = design value. */
export type ScreenKind = "doctor" | "clinic" | "hospital" | "dashboard";

/**
 * Demo dashboards shown on the marketing pages: the overview ("update it
 * yourself") and the appointment queue, as the doctor (desktop) and as the
 * receptionist (phone, ?as=desk opens the demo in her view).
 */
export const DASHBOARD_SCREENS = [
  { value: "doctor", url: "/sample/arnav-deshpande/admin" },
  { value: "queue", url: "/sample/arnav-deshpande/admin/appointments" },
  { value: "queue-desk", url: "/sample/arnav-deshpande/admin/appointments?as=desk" },
] as const;

export interface DesignScreens {
  desktop: string;
  full: string;
  phone: string;
  /** Height of the `full` image at 1440 px wide. */
  fullHeight: number;
}

const SHOTS = manifest as Record<string, { fullHeight: number }>;

export function designScreens(kind: ScreenKind, value: string): DesignScreens | null {
  const shot = SHOTS[`${kind}/${value}`];
  if (!shot) return null;
  const base = `${SCREEN_DIR}/${kind}/${value}`;
  return { desktop: `${base}-desktop.jpg`, full: `${base}-full.jpg`, phone: `${base}-phone.jpg`, fullHeight: shot.fullHeight };
}

/** Screens for a value from the website design pickers: a doctor slot key, or a clinic or hospital design value ("bright-care"). */
export const pickerScreens = (kind: "doctor" | "clinic" | "hospital", value: string): DesignScreens | null => designScreens(kind, value);
