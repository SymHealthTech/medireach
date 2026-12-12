import Link from "next/link";
import {
  ArrowRight,
  Check,
  FileSpreadsheet,
  Globe,
  Headset,
  History,
  IndianRupee,
  Lock,
  Play,
  ShieldCheck,
  Smartphone,
  Stethoscope,
  Ticket,
  type LucideIcon,
} from "lucide-react";
import { APPOINTMENTS, type Audience } from "@/content/marketing";
import { Eyebrow, SectionTitle } from "@/components/marketing/Sections";
import { Reveal } from "@/components/marketing/Reveal";
import { RETENTION_YEARS } from "@/lib/appointments/constants";
import { cn } from "@/lib/cn";
import { designScreens } from "@/lib/design-screens";
import { BrowserFrame, PhoneShot, Shot } from "./ScreenFrames";

/**
 * The appointment app on the marketing site: real screenshots of the demo
 * queue (doctor's screen and receptionist's phone, from `npm run screens`),
 * the doctor / receptionist roles, feature tiles and the no-medical-data note.
 * Server components. Every name in the screenshots is fictional (demo data).
 */

const A = APPOINTMENTS;

const FEATURE_ICONS: Record<string, LucideIcon> = {
  ticket: Ticket,
  globe: Globe,
  desk: Headset,
  rupee: IndianRupee,
  history: History,
  lock: Lock,
  sheet: FileSpreadsheet,
  app: Smartphone,
};
const ROLE_ICONS = { doctor: Stethoscope, desk: Headset } as const;

/**
 * Real screenshots of the demo queue: the doctor's screen in a browser and
 * the receptionist's view on a phone in front of it. Decorative (the copy
 * next to it says the same); "coming soon" never applies, so nothing renders
 * if the screenshots were never captured.
 */
export function AppShots({ className, priority }: { className?: string; priority?: boolean }) {
  const desk = designScreens("dashboard", "queue");
  const phone = designScreens("dashboard", "queue-desk");
  if (!desk || !phone) return null;
  return (
    <div aria-hidden className={cn("select-none", className)}>
      <div className="relative pb-10 pr-[13%] sm:pb-14">
        <BrowserFrame url={A.shots.url}>
          <Shot src={desk.desktop} sizes="(min-width: 1024px) 640px, 88vw" priority={priority} />
        </BrowserFrame>
        <div className="absolute bottom-0 right-0 w-[27%] min-w-[92px] max-w-[200px]">
          <PhoneShot src={phone.phone} width={200} className="w-full!" sizes="(min-width: 1024px) 200px, 28vw" priority={priority} />
        </div>
      </div>
      <div className="mt-4 flex items-start justify-between gap-3 text-xs font-semibold sm:text-sm">
        <span className="inline-flex items-center gap-1.5 text-current opacity-80">
          <Stethoscope className="size-3.5 sm:size-4" strokeWidth={2} /> {A.shots.doctor}
        </span>
        <span className="inline-flex items-center gap-1.5 text-right text-marigold">
          <Headset className="size-3.5 sm:size-4" strokeWidth={2} /> {A.shots.desk}
        </span>
      </div>
    </div>
  );
}

/** "For the doctor" / "For your receptionist". */
export function RoleCards({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  const dark = tone === "dark";
  return (
    <ul className={cn("grid gap-4", className)}>
      {A.roles.map((r) => {
        const Icon = ROLE_ICONS[r.key];
        return (
          <li key={r.key} data-reveal-item className={cn("rounded-2xl p-5 sm:p-6", dark ? "bg-paper/[.06] ring-1 ring-paper/15" : "bg-white shadow-soft ring-1 ring-ink/[.07]")}>
            <h3 className={cn("flex items-center gap-3 font-display text-xl font-semibold", dark ? "text-paper" : "text-ink")}>
              <span className={cn("flex size-10 items-center justify-center rounded-xl", dark ? "bg-marigold/15 text-marigold ring-1 ring-marigold/30" : "bg-lagoon/10 text-lagoon")}>
                <Icon aria-hidden className="size-5" strokeWidth={1.75} />
              </span>
              {r.title}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {r.points.map((p) => (
                <li key={p} className={cn("flex gap-2.5 text-[15px]", dark ? "text-paper/80" : "text-body")}>
                  <span className={cn("mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full", dark ? "bg-marigold text-ink-900" : "bg-ink text-marigold")}>
                    <Check aria-hidden className="size-3" strokeWidth={3.5} />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}

/** Feature tiles; `count` limits them (the homepage shows four). */
export function AppFeatureGrid({ tone = "dark", count, className }: { tone?: "dark" | "light"; count?: number; className?: string }) {
  const dark = tone === "dark";
  return (
    <ul className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-4", className)}>
      {A.features.slice(0, count).map((f) => {
        const Icon = FEATURE_ICONS[f.icon] ?? Check;
        return (
          <li
            key={f.title}
            data-reveal-item
            className={cn("group flex gap-4 rounded-2xl p-5 transition duration-300 sm:block", dark ? "bg-paper/[.04] ring-1 ring-paper/12 hover:bg-paper/[.08]" : "mr-lift border border-line bg-paper shadow-soft")}
          >
            <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl transition", dark ? "bg-lagoon/30 text-paper ring-1 ring-paper/15 group-hover:bg-lagoon" : "bg-lagoon/10 text-lagoon group-hover:bg-lagoon group-hover:text-white")}>
              <Icon aria-hidden className="size-5" strokeWidth={1.75} />
            </span>
            <div>
              <h3 className={cn("font-semibold sm:mt-4", dark ? "text-paper" : "text-ink")}>{f.title}</h3>
              <p className={cn("mt-1 text-sm leading-relaxed", dark ? "text-paper/70" : "text-body/80")}>{f.text}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** "No medical data, by design", with the retention line. */
export function PrivacyNote({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  const dark = tone === "dark";
  return (
    <div data-reveal-item className={cn("flex gap-4 rounded-2xl p-5", dark ? "bg-leaf/15 ring-1 ring-leaf/30" : "bg-sage ring-1 ring-leaf/25", className)}>
      <ShieldCheck aria-hidden className={cn("mt-0.5 size-7 shrink-0", dark ? "text-[#7ddca6]" : "text-leaf-text")} strokeWidth={1.75} />
      <p className={cn("text-[15px] leading-relaxed", dark ? "text-paper/80" : "text-body")}>
        <span className={cn("block font-semibold", dark ? "text-paper" : "text-ink")}>{A.privacy.title}</span>
        {A.privacy.text} {A.privacy.retention.replace("{years}", String(RETENTION_YEARS))}
      </p>
    </div>
  );
}

/**
 * The highlighted band on the homepage and the product pages (#appointments):
 * dark panel, the mock, the two roles, four features, the privacy note and links.
 */
export function AppointmentsShowcase({ kind }: { kind?: Audience }) {
  return (
    <section aria-labelledby="appointments-title" className="mr-ink-bg relative overflow-hidden px-4 py-20 text-paper sm:px-6 lg:py-28">
      <div aria-hidden className="mr-spin-slow pointer-events-none absolute -right-32 -top-32 size-96 rounded-full border border-dashed border-white/10" />
      <Reveal id="appointments" className="relative mx-auto max-w-content scroll-mt-20">
        <div className="mx-auto max-w-3xl text-center">
          <span data-reveal-item className="mb-5 inline-flex items-center gap-2 rounded-full bg-marigold px-3.5 py-1.5 text-[13px] font-semibold text-white shadow-[0_10px_24px_-10px_rgb(242_153_74/0.9)]">
            <Check aria-hidden className="size-4" strokeWidth={3} />
            {A.badge}
          </span>
          <div>
            <Eyebrow light>{A.eyebrow}</Eyebrow>
          </div>
          <SectionTitle id="appointments-title" light className="text-balance">
            {A.title}
          </SectionTitle>
          <p className="mt-4 text-lg text-paper/75">
            {A.text}
            {kind && <> {A.kindLine[kind]}</>}
          </p>
        </div>

        <div className="mt-14 grid items-center gap-12 lg:grid-cols-[1.35fr_1fr] lg:gap-14">
          <div data-reveal-item>
            <AppShots />
          </div>
          <div className="space-y-4">
            <RoleCards />
          </div>
        </div>

        <AppFeatureGrid count={4} className="mt-14" />
        <PrivacyNote className="mt-4" />

        <div data-reveal-item className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href={A.demo.href[kind ?? "doctor"]}
            className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] bg-marigold px-6 font-semibold text-white transition-colors hover:bg-marigold-700 active:scale-[.98]"
          >
            <Play aria-hidden className="size-4 fill-current" />
            {A.demo.cta}
          </Link>
          <Link
            href={A.path}
            className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] border border-paper/25 px-6 font-semibold text-paper transition-colors hover:bg-paper/10 active:scale-[.98]"
          >
            {A.cta}
            <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <p data-reveal-item className="mt-3 text-center text-sm text-paper/60">
          {A.demo.note}
        </p>
      </Reveal>
    </section>
  );
}
