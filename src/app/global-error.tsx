"use client";

import { useEffect } from "react";
import { isConnectionError } from "@/components/dashboard/PageError";

/**
 * Last-resort error screen (an error the page's own boundaries didn't catch,
 * such as a script file that didn't download on a weak connection). It
 * replaces the browser's bare "Application error" with plain words. It
 * renders its own <html>, so styles are inline.
 */
export default function GlobalError({ error }: { error: Error & { digest?: string }; reset: () => void }) {
  const connection = isConnectionError(error);
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100dvh", display: "grid", placeItems: "center", fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif', background: "#f7f9fa", color: "#1f2933" }}>
        <div role="alert" style={{ maxWidth: 380, margin: 24, padding: "32px 28px", textAlign: "center", background: "#fff", border: "1px solid #e5e7eb", borderRadius: 20 }}>
          <h1 style={{ fontSize: 22, margin: "0 0 8px" }}>{connection ? "Your internet is slow or not working" : "This page didn't load"}</h1>
          <p style={{ margin: "0 0 22px", color: "#5b6573", lineHeight: 1.5 }}>
            {connection
              ? "The page couldn't load because the connection dropped. Wi-Fi can show as connected even when the internet isn't reaching you. Check your Wi-Fi or mobile data, then try again."
              : `Please try again. If it keeps happening, tell MediReach support this code: ${error.digest ?? "none"}`}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{ minHeight: 44, padding: "0 22px", border: 0, borderRadius: 10, background: "#F2994A", color: "#fff", font: "600 15px system-ui, sans-serif", cursor: "pointer" }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
