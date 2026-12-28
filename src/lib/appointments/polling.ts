/**
 * How long the open queue screen waits before asking the server again.
 *
 * Every check is a paid request, and a queue screen stays open all day, so at
 * thousands of clinics this is the biggest running cost of the whole app. It
 * checks every 20 seconds while patients are moving, and slows down step by
 * step when nothing changes. Any change, tap or return to the tab makes it
 * quick again.
 */
const FAST_MS = 20_000;
const SLOW_MS = 60_000;
const IDLE_MS = 120_000;

/** `unchanged`: checks in a row that brought nothing new. `isToday`: other days hardly ever change. */
export function pollDelay(unchanged: number, isToday: boolean): number {
  if (!isToday) return IDLE_MS;
  if (unchanged < 6) return FAST_MS; // the first two minutes
  if (unchanged < 60) return SLOW_MS; // the next hour
  return IDLE_MS;
}
