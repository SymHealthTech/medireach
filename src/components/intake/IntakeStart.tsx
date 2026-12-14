"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, Mail, MailCheck, ShieldCheck } from "lucide-react";
import { startIntakeAction, type StartIntakeResult, type VerifyIntakeResult } from "@/app/(marketing)/get-started/actions";
import type { IntakeKind } from "@/lib/constants";
import { cn } from "@/lib/cn";
import { INTAKE_KIND_LABEL } from "@/lib/intake/form";
import type { LiveWebsite } from "@/lib/intake/site-status";
import { IntakeCodeForm } from "./IntakeCodeForm";
import { inputClass } from "./input-class";

export type StartedWith = Extract<StartIntakeResult, { ok: true }>;
type Verified = Extract<VerifyIntakeResult, { ok: true }>;
type Key = "name" | "mobile" | "email";

const NAME: Record<IntakeKind, { label: string; placeholder: string; autoComplete?: string }> = {
  doctor: { label: "Doctor's full name", placeholder: "Dr. Amit Kulkarni", autoComplete: "name" },
  clinic: { label: "Clinic name", placeholder: "Kulkarni Skin Clinic", autoComplete: "organization" },
  hospital: { label: "Hospital name", placeholder: "Sahyadri Multispeciality Hospital", autoComplete: "organization" },
};

/**
 * First step of a new website form: name, mobile and email, then the code we
 * email to confirm it. The form opens only after that, so the same email and
 * a code always reopen a half-filled form later.
 */
export function IntakeStart({
  kind,
  savedRef,
  savedLive,
  onStarted,
}: {
  kind: IntakeKind;
  /** This browser already has a saved form of this kind (its reference). */
  savedRef?: string;
  /** That saved form's website is already live: point to its dashboard, not the form. */
  savedLive?: LiveWebsite;
  onStarted: (start: StartedWith, verified?: Verified) => void;
}) {
  const [values, setValues] = useState<Record<Key, string>>({ name: "", mobile: "", email: "" });
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState<StartedWith | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      const r = await startIntakeAction({ kind, ...values });
      if (!r.ok) {
        setErrors(r.fieldErrors ?? {});
        setError(r.fieldErrors && Object.keys(r.fieldErrors).length ? null : r.error);
        const first = (["name", "mobile", "email"] as const).find((k) => r.fieldErrors?.[k]);
        if (first) document.getElementById(`start-${first}`)?.focus();
        return;
      }
      setErrors({});
      if (r.verified) onStarted(r);
      else setSent(r);
    } catch {
      setError("Could not continue. Check your internet connection and try again.");
    } finally {
      setPending(false);
    }
  }

  const field = (key: Key, label: string, input: React.InputHTMLAttributes<HTMLInputElement>, help?: string) => (
    <div className="space-y-1.5">
      <label htmlFor={`start-${key}`} className="block text-sm font-medium text-body">
        {label} <span className="text-clay-text">*</span>
      </label>
      <input
        id={`start-${key}`}
        value={values[key]}
        onChange={(e) => {
          setValues((v) => ({ ...v, [key]: e.target.value }));
          setErrors((x) => ({ ...x, [key]: undefined }));
        }}
        aria-invalid={errors[key] ? true : undefined}
        aria-describedby={errors[key] || help ? `start-${key}-help` : undefined}
        className={cn(inputClass, "h-12")}
        {...input}
      />
      {(errors[key] || help) && (
        <p id={`start-${key}-help`} className={cn("text-sm", errors[key] ? "text-clay-text" : "text-body/70")}>
          {errors[key] ?? help}
        </p>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-lg rounded-3xl bg-surface p-6 shadow-lift ring-1 ring-ink/5 sm:p-9">
      <div className="flex items-center justify-between gap-3">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-sage text-ink">
          {sent ? <MailCheck className="size-6" strokeWidth={1.75} aria-hidden /> : <ShieldCheck className="size-6" strokeWidth={1.75} aria-hidden />}
        </span>
        <span className="text-xs font-semibold uppercase tracking-wider text-body/60">Step {sent ? 2 : 1} of 2</span>
      </div>

      {sent ? (
        <div className="space-y-5">
          <h2 className="mt-5 font-display text-2xl font-semibold tracking-[-0.01em] text-ink sm:text-[1.75rem]">Confirm your email</h2>
          <IntakeCodeForm email={sent.email} kind={kind} confirm onVerified={(r) => onStarted(sent, r)} onBack={() => setSent(null)} />
          <p className="rounded-xl bg-paper px-4 py-3 text-xs leading-relaxed text-body/75">
            The code works once and expires in 10 minutes. No email? Check your spam folder. Next time, log in with this email to finish or change your form.
          </p>
        </div>
      ) : (
        <>
          <h2 className="mt-5 font-display text-2xl font-semibold tracking-[-0.01em] text-ink sm:text-[1.75rem]">Start your {INTAKE_KIND_LABEL[kind].toLowerCase()} form</h2>
          <p className="mt-1.5 text-body/80">We email you a one-time code to confirm it&apos;s you. Then fill the form in your own time: it saves as you go.</p>

          {savedRef && savedLive && (
            <p className="mt-4 rounded-xl border border-leaf/30 bg-leaf/10 p-3 text-sm text-body">
              Your {INTAKE_KIND_LABEL[kind].toLowerCase()} website ({savedRef}) is already live. To edit, update or delete anything on it,{" "}
              <a href={savedLive.loginUrl} className="font-semibold text-lagoon underline underline-offset-2">
                log in to your website dashboard
              </a>
              . Fill this form only for a new {INTAKE_KIND_LABEL[kind].toLowerCase()} with another email.
            </p>
          )}
          {savedRef && !savedLive && (
            <p className="mt-4 rounded-xl border border-line bg-paper p-3 text-sm text-body">
              You already have a saved {INTAKE_KIND_LABEL[kind].toLowerCase()} form ({savedRef}).{" "}
              <a href={`/get-started/${kind}?continue=1`} className="font-semibold text-lagoon underline underline-offset-2">
                Continue that form
              </a>
            </p>
          )}

          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            {field("name", NAME[kind].label, { placeholder: NAME[kind].placeholder, autoComplete: NAME[kind].autoComplete, maxLength: 200, autoFocus: true })}
            {field("mobile", "Mobile number", { type: "tel", inputMode: "tel", autoComplete: "tel", maxLength: 20, placeholder: "98765 43210" }, "We call you on this number if anything is missing.")}
            {field("email", "Email", { type: "email", inputMode: "email", autoComplete: "email", maxLength: 254, placeholder: "you@example.com" }, "You log in with this email to continue the form later.")}

            {error && (
              <p role="alert" className="text-sm text-clay-text">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={pending}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-ink px-5 font-semibold text-paper transition hover:bg-ink-700 active:scale-[.99] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Mail className="size-4" aria-hidden />} Email me a code {!pending && <ArrowRight className="size-4" aria-hidden />}
            </button>
          </form>

          <p className="mt-6 border-t border-line pt-5 text-center text-sm text-body/75">
            Already started a form?{" "}
            <Link href="/get-started/continue" className="font-semibold text-lagoon underline-offset-2 hover:underline">
              Continue a saved form
            </Link>
          </p>
        </>
      )}
    </div>
  );
}
