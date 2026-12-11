"use client";

import { useActionState, useState } from "react";
import { ArrowRight, Eye, EyeOff, KeyRound, Loader2, Stethoscope, UserRound, UserRoundCog } from "lucide-react";
import { deskLoginAction, type DeskLoginState } from "@/app/app/actions";
import { OwnerLogin } from "@/components/account/PasswordLoginForm";
import { cn } from "@/lib/cn";

const input =
  "h-12 w-full rounded-[10px] border border-line bg-paper pl-11 pr-3 text-base text-body outline-none transition-colors focus-visible:border-lagoon focus-visible:bg-surface focus-visible:ring-[3px] focus-visible:ring-lagoon/20 aria-invalid:border-clay";

/** The app's login: doctor / clinic owner (email password or code) or receptionist (login name + password). */
export function AppLoginTabs({ initial }: { initial: "owner" | "desk" }) {
  const [tab, setTab] = useState(initial);
  return (
    <div>
      <div role="tablist" aria-label="Who is logging in" className="mb-8 grid grid-cols-2 gap-1 rounded-2xl border border-line bg-surface p-1.5 shadow-soft">
        {(
          [
            ["owner", "Doctor / Clinic", Stethoscope],
            ["desk", "Receptionist", UserRoundCog],
          ] as const
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={cn("inline-flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition", tab === key ? "bg-ink text-paper shadow-soft" : "text-body/75 hover:text-ink")}
          >
            <Icon className="size-4" /> {label}
          </button>
        ))}
      </div>
      {tab === "owner" ? <OwnerLogin initial="password" eyebrow="MediReach dashboard" deskLink={false} /> : <DeskLoginForm />}
    </div>
  );
}

function DeskLoginForm() {
  const [state, action, pending] = useActionState<DeskLoginState, FormData>(deskLoginAction, {});
  const [show, setShow] = useState(false);
  return (
    <div>
      <p className="text-sm font-semibold uppercase tracking-[0.12em] text-lagoon">Reception desk</p>
      <h1 className="mt-2 font-display text-[32px] font-semibold leading-tight text-ink">Good to see you</h1>
      <p className="mt-3 text-body/85">Use the login name and password your doctor made for you.</p>
      <form action={action} className="mt-7 space-y-4" noValidate>
        <label className="block space-y-1.5">
          <span className="text-sm font-semibold text-ink">Login name</span>
          <span className="relative block">
            <UserRound aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" strokeWidth={1.75} />
            <input name="loginName" autoComplete="username" autoCapitalize="none" spellCheck={false} required defaultValue={state.values?.loginName} className={input} placeholder="e.g. priya.shahclinic" />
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
        <button
          type="submit"
          disabled={pending}
          className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-marigold px-6 font-semibold text-white shadow-[0_10px_24px_-10px_rgba(218,138,67,.8)] transition-colors hover:bg-marigold-700 disabled:opacity-60"
        >
          {pending ? <Loader2 className="size-4 animate-spin" /> : null} Log in
          {!pending && <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />}
        </button>
      </form>
      <p className="mt-6 border-t border-line pt-4 text-sm text-muted-foreground">Forgot your password? Ask your doctor to set a new one in their dashboard (Receptionists).</p>
    </div>
  );
}
