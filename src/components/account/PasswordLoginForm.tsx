"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, KeyRound, Loader2, Mail, MailCheck } from "lucide-react";
import { passwordLoginAction, type PasswordLoginState } from "@/app/login/actions";
import { DoctorLoginForm, type LockedLogin } from "@/components/account/DoctorLoginForm";
import { startNavigationProgress } from "@/components/loading/NavigationProgress";

const input =
  "h-12 w-full rounded-[10px] border border-line bg-paper pl-11 pr-3 text-base text-body outline-none transition-colors focus-visible:border-lagoon focus-visible:bg-surface focus-visible:ring-[3px] focus-visible:ring-lagoon/20 aria-invalid:border-clay";
const primary =
  "group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-marigold px-6 font-semibold text-white shadow-[0_10px_24px_-10px_rgba(218,138,67,.8)] transition-colors hover:bg-marigold-700 active:scale-[.98] disabled:opacity-60";

/** Email + password login for doctors and clinic/hospital owners who set a password. */
export function PasswordLoginForm({ eyebrow, onUseCode }: { eyebrow?: string; onUseCode: () => void }) {
  const [state, action, pending] = useActionState<PasswordLoginState, FormData>(passwordLoginAction, {});
  const [show, setShow] = useState(false);
  const busy = pending || Boolean(state.redirectTo);

  useEffect(() => {
    if (state.redirectTo) {
      startNavigationProgress();
      window.location.assign(state.redirectTo);
    }
  }, [state.redirectTo]);

  return (
    <div>
      {eyebrow && <p className="text-sm font-semibold uppercase tracking-[0.12em] text-lagoon">{eyebrow}</p>}
      <h1 className="mt-2 font-display text-[32px] font-semibold leading-tight text-ink">Welcome back</h1>
      <p className="mt-3 text-body/85">Log in with your email and password.</p>
      <form action={action} className="mt-7 space-y-4" noValidate>
        <label className="block space-y-1.5">
          <span className="text-sm font-semibold text-ink">Email</span>
          <span className="relative block">
            <Mail aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" strokeWidth={1.75} />
            <input name="email" type="email" inputMode="email" autoComplete="username" required defaultValue={state.values?.email} className={input} placeholder="you@example.com" />
          </span>
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-semibold text-ink">Password</span>
          <span className="relative block">
            <KeyRound aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" strokeWidth={1.75} />
            <input name="password" type={show ? "text" : "password"} autoComplete="current-password" required className={`${input} pr-12`} aria-invalid={state.error ? true : undefined} />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-1.5 top-1.5 inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:text-ink">
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </span>
        </label>
        {state.error && (
          <p role="alert" className="text-sm text-clay-text">
            {state.error}
          </p>
        )}
        <button type="submit" disabled={busy} className={primary}>
          {busy ? <Loader2 className="size-4 animate-spin" /> : null} {state.redirectTo ? "Logging you in…" : "Log in"}
          {!busy && <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />}
        </button>
      </form>
      <button type="button" onClick={onUseCode} className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-lagoon underline-offset-4 hover:underline">
        <MailCheck className="size-4" /> No password yet, or forgot it? Log in with an email code
      </button>
    </div>
  );
}

/**
 * Owner login with both ways in: a 6-digit email code (always works) or
 * email + password (once set in Settings). On a website's own login page
 * (`locked`) there is only the code, sent to that website's email.
 */
export function OwnerLogin({ linkError, eyebrow, initial = "code", deskLink = true, locked }: { linkError?: string; eyebrow?: string; locked?: LockedLogin; initial?: "code" | "password"; deskLink?: boolean }) {
  const [mode, setMode] = useState(initial);
  const desk = deskLink && (
    <p className="mt-2 text-sm text-muted-foreground">
      Receptionist?{" "}
      <Link href="/app?as=desk" className="font-semibold text-lagoon underline-offset-4 hover:underline">
        Log in with your login name
      </Link>
    </p>
  );
  if (mode === "password")
    return (
      <div>
        <PasswordLoginForm {...(eyebrow ? { eyebrow } : {})} onUseCode={() => setMode("code")} />
        {desk}
      </div>
    );
  return (
    <div>
      <DoctorLoginForm {...(linkError ? { linkError } : {})} {...(eyebrow ? { eyebrow } : {})} {...(locked ? { locked } : {})} />
      {!locked && (
        <button type="button" onClick={() => setMode("password")} className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-lagoon underline-offset-4 hover:underline">
          <KeyRound className="size-4" /> Log in with password instead
        </button>
      )}
      {desk}
    </div>
  );
}
