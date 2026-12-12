"use client";

import { startTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, RotateCcw, WifiOff } from "lucide-react";
import { dash } from "@/components/dashboard/prefs";

/**
 * True when a page failed because the internet dropped or was too slow:
 * the browser is offline, a script file (chunk) didn't download, or the
 * page data stopped halfway. Wi-Fi can show "connected" while none of this
 * gets through, so we never rely on navigator.onLine alone.
 */
export function isConnectionError(error: Error): boolean {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return true;
  return /ChunkLoadError|Loading (CSS )?chunk|Failed to fetch|NetworkError|Load failed|fetch failed|network|Connection closed|timed? ?out/i.test(`${error.name} ${error.message}`);
}

/**
 * Error boundary body for the login dashboards (doctor, clinic/hospital
 * owner, receptionist desk). Instead of the browser's bare "Application
 * error", it says plainly whether the internet is the problem, and offers
 * a retry that works for both cases.
 */
export function PageError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  const connection = isConnectionError(error);

  useEffect(() => {
    console.error(error);
  }, [error]);

  function retry() {
    // A missing script file only comes back with a full reload; other errors re-render in place.
    if (connection) window.location.reload();
    else
      startTransition(() => {
        router.refresh();
        reset();
      });
  }

  return (
    <div role="alert" className={`${dash.cardPad} flex flex-col items-center px-6 py-14 text-center`}>
      {connection ? <WifiOff className="size-9 text-marigold" strokeWidth={1.5} /> : <AlertTriangle className="size-9 text-clay-text" strokeWidth={1.5} />}
      <p className="mt-4 font-display text-xl font-semibold text-ink">{connection ? "Your internet is slow or not working" : "This page didn't load"}</p>
      {connection ? (
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          The page couldn&apos;t load because the connection dropped. Wi-Fi can show as connected even when the internet isn&apos;t reaching you. Check your Wi-Fi or mobile data, then try again. Nothing you saved is lost.
        </p>
      ) : (
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Please try again. If it keeps happening, tell MediReach support this code: <span className="font-mono">{error.digest ?? "none"}</span>
        </p>
      )}
      <button type="button" onClick={retry} className={`${dash.primary} mt-6`}>
        <RotateCcw className="size-4" /> Try again
      </button>
    </div>
  );
}
