"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

/**
 * Ends the session, then goes to `to`: the doctor's or clinic's own website
 * (lib/auth/doctor.ts logoutUrl). That is often another host (subdomain or
 * own domain), which NextAuth's redirect won't follow, so we navigate ourselves.
 */
export function LogoutButton({ to, className }: { to: string; className?: string }) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          await signOut({ redirect: false });
        } finally {
          window.location.assign(to);
        }
      }}
      className={className ?? "inline-flex min-h-11 items-center gap-2 rounded-[10px] px-3 text-sm font-medium text-ink hover:bg-sage disabled:opacity-60"}
    >
      <LogOut className="size-4" strokeWidth={1.75} /> Log out
    </button>
  );
}
