"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { changePasswordAction, sendPasswordCodeAction, type PasswordState } from "@/app/account/password-actions";
import { dash } from "@/components/dashboard/prefs";
import { LIMITS } from "@/lib/appointments/constants";
import { cn } from "@/lib/cn";

/** Set or change the owner's login password; a forgotten one is replaced with an emailed code. */
export function ChangePasswordForm({ hasPassword }: { hasPassword: boolean }) {
  const [state, action, pending] = useActionState<PasswordState, FormData>(changePasswordAction, {});
  const [useCode, setUseCode] = useState(false);
  const [codeMsg, setCodeMsg] = useState("");
  const [sending, startSending] = useTransition();
  const [show, setShow] = useState(false);
  const [has, setHas] = useState(hasPassword);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) {
      toast.success("Password saved. Your other devices are logged out.");
      form.current?.reset();
      setHas(true);
      setUseCode(false);
      if (state.redirectTo) window.location.assign(state.redirectTo);
    }
  }, [state]);

  const type = show ? "text" : "password";
  return (
    <form ref={form} action={action} className="space-y-3">
      {has &&
        (useCode ? (
          <label className="block space-y-1.5">
            <span className={dash.label}>6-digit code from your email</span>
            <input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} className={cn(dash.input, "tracking-[0.3em]")} />
            {codeMsg && <span className="block text-xs text-leaf-text">{codeMsg}</span>}
          </label>
        ) : (
          <label className="block space-y-1.5">
            <span className={dash.label}>Current password</span>
            <input name="current" type={type} autoComplete="current-password" maxLength={LIMITS.passwordMax} className={dash.input} />
          </label>
        ))}
      <label className="block space-y-1.5">
        <span className={dash.label}>New password</span>
        <span className="relative block">
          <input name="password" type={type} autoComplete="new-password" maxLength={LIMITS.passwordMax} className={cn(dash.input, "pr-11")} />
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide passwords" : "Show passwords"} className="absolute right-1 top-1 inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:text-ink">
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </span>
        <span className="block text-xs text-muted-foreground">At least {LIMITS.passwordMin} characters, with letters and a number.</span>
      </label>
      <label className="block space-y-1.5">
        <span className={dash.label}>New password again</span>
        <input name="confirm" type={type} autoComplete="new-password" maxLength={LIMITS.passwordMax} className={dash.input} />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-clay-text">
          {state.error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={dash.primary}>
          {pending && <Loader2 className="size-4 animate-spin" />} {has ? "Change password" : "Set password"}
        </button>
        {has && !useCode && (
          <button
            type="button"
            disabled={sending}
            onClick={() =>
              startSending(async () => {
                const res = await sendPasswordCodeAction();
                if (res.error) return void toast.error(res.error);
                setUseCode(true);
                setCodeMsg("Code sent. Check your email (valid 10 minutes).");
              })
            }
            className="text-sm font-semibold text-lagoon hover:underline disabled:opacity-60"
          >
            {sending ? "Sending…" : "Forgot current password? Email me a code"}
          </button>
        )}
      </div>
    </form>
  );
}
