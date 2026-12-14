import Link from "next/link";
import { ArrowLeft, CheckCircle2, ExternalLink, Home, LayoutDashboard, Lock } from "lucide-react";
import { WhatsAppIcon } from "@/components/marketing/WhatsAppLink";
import type { IntakeKind } from "@/lib/constants";
import { INTAKE_KIND_LABEL } from "@/lib/intake/form";
import type { LiveWebsite } from "@/lib/intake/site-status";

/** What the login link in each website's footer is called. */
const FOOTER_LOGIN: Record<IntakeKind, string> = { doctor: "Doctor login", clinic: "Clinic login", hospital: "Hospital login" };

const DASHBOARD_CAN = ["Edit and update your details, timings and photos", "Add or delete services, doctors and sections", "See appointment requests and share your visiting card"];

/**
 * Shown in place of a Get started form once it can't be changed here: its
 * website is live (change it from the website's dashboard), or our team has
 * closed the form (message us on WhatsApp).
 */
export function WebsiteLive({ kind, website, formRef, waNumber }: { kind: IntakeKind; website?: LiveWebsite; formRef?: string; waNumber: string }) {
  const label = INTAKE_KIND_LABEL[kind].toLowerCase();
  const waHref = `https://wa.me/${waNumber.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi MediReach, I'd like a change to my ${label} website${formRef ? ` (form ${formRef})` : ""}.`)}`;
  return (
    <div className="pb-24">
      <Link href="/get-started" className="inline-flex items-center gap-1.5 text-sm font-medium text-lagoon hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> All options
      </Link>
      <div role="status" className="mx-auto mt-6 max-w-lg rounded-3xl bg-surface p-6 text-center shadow-lift ring-1 ring-ink/5 sm:p-10">
        {website ? (
          <>
            <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-leaf/15">
              <CheckCircle2 className="size-9 text-leaf" strokeWidth={1.75} aria-hidden />
            </span>
            <h1 className="mt-5 font-display text-3xl font-semibold tracking-[-0.015em] text-ink">Your website is live</h1>
            <p className="mt-2 text-body/85">
              Your {label} website is published, so this form is closed. To edit, update or delete anything on it, log in to your website dashboard.
            </p>
            <ul className="mx-auto mt-6 max-w-sm space-y-2.5 text-left text-sm text-body">
              {DASHBOARD_CAN.map((t) => (
                <li key={t} className="flex gap-2.5">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-lagoon" aria-hidden />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <a
                href={website.loginUrl}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] bg-ink px-5 font-semibold text-paper transition hover:bg-ink-700 active:scale-[.99]"
              >
                <LayoutDashboard className="size-4" aria-hidden /> Log in to your dashboard
              </a>
              <a
                href={website.url}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] border border-ink/20 bg-surface px-5 font-semibold text-ink hover:bg-paper"
              >
                <ExternalLink className="size-4" aria-hidden /> Open your website
              </a>
            </div>
            <p className="mt-5 text-xs leading-relaxed text-body/70">
              Log in with the email you used on this form. Later, you can also log in from <strong className="font-semibold text-body">{FOOTER_LOGIN[kind]}</strong> at the bottom of your website.
            </p>
          </>
        ) : (
          <>
            <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-lagoon/10">
              <Lock className="size-8 text-lagoon" strokeWidth={1.75} aria-hidden />
            </span>
            <h1 className="mt-5 font-display text-3xl font-semibold tracking-[-0.015em] text-ink">This form is closed</h1>
            <p className="mt-2 text-body/85">Our team has already started your {label} website from this form, so it can&apos;t be changed here. Message us on WhatsApp for any changes.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <a
                href={waHref}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] bg-[#1f8f4e] px-5 font-semibold text-white hover:bg-[#187a42]"
              >
                <WhatsAppIcon className="size-5" /> Message us on WhatsApp
              </a>
              <Link href="/" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] border border-ink/20 bg-surface px-5 font-semibold text-ink hover:bg-paper">
                <Home className="size-4" aria-hidden /> Back to home
              </Link>
            </div>
          </>
        )}
        {formRef && <p className="mt-5 text-xs text-body/60">Form reference {formRef}</p>}
      </div>
    </div>
  );
}
