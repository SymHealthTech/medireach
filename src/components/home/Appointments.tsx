import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Globe,
  Headset,
  History,
  IndianRupee,
  LayoutGrid,
  Lock,
  Play,
  Search,
  Settings,
  ShieldCheck,
  Smartphone,
  Stethoscope,
  Ticket,
  UserCog,
  UserPlus,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { APPOINTMENTS, type Audience } from "@/content/marketing";
import { Eyebrow, SectionTitle } from "@/components/marketing/Sections";
import { Reveal } from "@/components/marketing/Reveal";
import { RETENTION_YEARS } from "@/lib/appointments/constants";
import { cn } from "@/lib/cn";
import { FitBox } from "./FitBox";

/**
 * The appointment app on the marketing site: a drawn copy of the queue screen
 * (components/practice/AppointmentQueue.tsx) with the receptionist's phone,
 * the doctor / receptionist roles, feature tiles and the no-medical-data note.
 * Server components; the mock scales with FitBox. Every name in the mock is made up.
 */

const A = APPOINTMENTS;
const M = A.mock;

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
const NAV_ICONS: LucideIcon[] = [LayoutGrid, Ticket, Users, Wallet, UserCog, Settings];
const ROLE_ICONS = { doctor: Stethoscope, desk: Headset } as const;

/** Canvas the mock is drawn at; FitBox scales it to the column. */
const W = 900;
const H = 590;

function StatusPill({ checked }: { checked: boolean }) {
  return checked ? (
    <span className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-leaf px-2.5 text-[11px] font-semibold text-white">
      <span className="flex size-3.5 items-center justify-center rounded border border-white/60 bg-white/20">
        <Check className="size-2.5" strokeWidth={3.5} />
      </span>
      {M.checked}
    </span>
  ) : (
    <span className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 text-[11px] font-semibold text-ink">
      <span className="size-3.5 rounded border border-ink/25" />
      {M.waiting}
    </span>
  );
}

/** The dashboard window: sidebar, day header, counts, next in queue, the list. */
function QueueWindow() {
  return (
    <div className="absolute left-0 top-0 flex h-[560px] w-[700px] flex-col overflow-hidden rounded-2xl bg-white text-left text-body shadow-[0_1px_2px_rgb(10_63_63/0.1),0_40px_80px_-24px_rgb(0_0_0/0.55)] ring-1 ring-ink/10">
      <div className="flex h-8 shrink-0 items-center gap-1.5 border-b border-line bg-[#f3f6f7] px-3">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-3 flex h-5 w-64 items-center gap-1.5 rounded-md bg-white px-2 text-[10px] text-muted-foreground ring-1 ring-line">
          <Lock className="size-2.5" />
          {M.url}
        </span>
      </div>
      <div className="flex min-h-0 flex-1">
        <aside className="flex w-[148px] shrink-0 flex-col gap-1 bg-ink-900 px-2.5 py-3 text-white">
          <span className="mb-1 flex items-center gap-2 px-1.5">
            <span className="flex size-6 items-center justify-center rounded-md bg-lagoon text-[11px] font-bold">M</span>
            <span className="text-[13px] font-semibold">{M.brand}</span>
          </span>
          <span className="mb-2 truncate px-1.5 text-[10px] text-white/55">{M.practice}</span>
          {M.nav.map((label, i) => {
            const Icon = NAV_ICONS[i] ?? LayoutGrid;
            const active = i === 1;
            return (
              <span key={label} className={cn("flex h-8 items-center gap-2 rounded-lg px-2 text-[11.5px]", active ? "bg-white/12 font-semibold text-white" : "text-white/65")}>
                <Icon className={cn("size-3.5", active && "text-marigold")} />
                <span className="flex-1">{label}</span>
                {active && <span className="rounded-full bg-marigold px-1.5 text-[9.5px] font-bold leading-4 text-white">{M.stats[1]!.value}</span>}
              </span>
            );
          })}
        </aside>
        <div className="flex min-w-0 flex-1 flex-col gap-3 bg-[#f7fafa] p-4">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-lagoon">{M.today}</p>
              <p className="font-display text-[22px] font-semibold leading-tight text-ink">{M.day}</p>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="flex h-8 items-center rounded-lg border border-line bg-white text-ink">
                <ChevronLeft className="mx-1.5 size-3.5" />
                <span className="flex h-full items-center border-x border-line px-2">
                  <CalendarDays className="size-3.5 text-lagoon" />
                </span>
                <ChevronRight className="mx-1.5 size-3.5" />
              </span>
              <span className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-marigold px-3 text-[11.5px] font-semibold text-white">
                <UserPlus className="size-3.5" />
                {M.add}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-2">
            {[...M.stats, ...M.money].map((s, i) => (
              <span key={s.label} className="rounded-xl border border-line bg-white px-2.5 py-2">
                <span className="block text-[9.5px] font-semibold uppercase tracking-wider text-muted-foreground">{s.label}</span>
                <span className={cn("block font-display text-[17px] font-semibold leading-tight", ["text-ink", "text-marigold-700", "text-leaf-text", "text-lagoon", "text-ink", "text-leaf-text"][i])}>{s.value}</span>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-ink-900 to-lagoon-700 p-3 text-white">
            <span className="flex size-11 flex-col items-center justify-center rounded-lg bg-white/12 ring-1 ring-white/20">
              <span className="text-[8px] font-bold uppercase tracking-wider opacity-75">{M.token}</span>
              <span className="font-display text-lg font-semibold leading-none">{M.rows[0]!.token}</span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white/70">{M.next}</span>
              <span className="block truncate text-[14px] font-semibold">
                {M.rows[0]!.name} <span className="font-normal text-white/75">· {M.rows[0]!.meta}</span>
              </span>
            </span>
            <span className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white px-3 text-[11.5px] font-semibold text-ink-900">
              <Check className="size-3.5" />
              {M.markChecked}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="flex gap-0.5 rounded-lg border border-line bg-white p-0.5">
              {M.filters.map((f, i) => (
                <span key={f} className={cn("rounded-md px-2.5 py-1 text-[11px] font-semibold", i === 0 ? "bg-ink text-paper" : "text-body/70")}>
                  {f}
                </span>
              ))}
            </span>
            <span className="flex h-8 flex-1 items-center gap-2 rounded-lg border border-line bg-white px-2.5 text-[11px] text-muted-foreground">
              <Search className="size-3.5" />
              {M.search}
            </span>
          </div>

          <ul className="flex flex-col gap-2">
            {M.rows.map((r) => (
              <li key={r.token} className={cn("flex items-center gap-2.5 rounded-xl border border-line bg-white px-2.5 py-2", r.checked && "opacity-80")}>
                <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg font-display text-[15px] font-semibold", r.checked ? "bg-leaf/15 text-leaf-text" : "bg-ink text-paper")}>{r.token}</span>
                <span className="w-[140px] min-w-0 shrink-0">
                  <span className="block truncate text-[12.5px] font-semibold text-ink">{r.name}</span>
                  <span className="block truncate text-[10.5px] text-muted-foreground">{r.meta}</span>
                </span>
                <span className="flex min-w-0 flex-1 items-center gap-1">
                  <span className="truncate rounded-md bg-lagoon/10 px-1.5 py-0.5 text-[10px] font-semibold text-lagoon">{r.type}</span>
                  {r.online && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-marigold/15 px-1.5 py-0.5 text-[10px] font-semibold text-ink">
                      <Globe className="size-2.5" />
                      {M.onlineChip}
                    </span>
                  )}
                </span>
                <span className="flex h-7 shrink-0 items-center gap-1 rounded-lg border border-line px-2 text-[10.5px] tabular-nums">
                  <IndianRupee className="size-3 text-muted-foreground" />
                  <span className={r.checked ? "font-semibold text-leaf-text" : "text-muted-foreground"}>{r.fee}</span>
                </span>
                <StatusPill checked={r.checked} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** The receptionist's phone: their own login, Add patient and the tokens they gave. */
function DeskPhone() {
  return (
    <div className="absolute right-0 top-[64px] w-[214px] rounded-[2.1rem] bg-ink-900 p-[7px] shadow-[0_40px_70px_-20px_rgb(0_0_0/0.6)] ring-1 ring-white/10">
      <div className="relative flex h-[440px] flex-col overflow-hidden rounded-[1.7rem] bg-[#f7fafa] text-left">
        <span className="absolute left-1/2 top-1.5 h-[14px] w-[34%] -translate-x-1/2 rounded-full bg-ink-900" />
        <div className="bg-gradient-to-br from-ink-900 to-lagoon-700 px-3.5 pb-3 pt-8 text-white">
          <span className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-full bg-white/15">
              <Headset className="size-3.5" />
            </span>
            <span className="leading-tight">
              <span className="block text-[13px] font-semibold">{M.desk}</span>
              <span className="block text-[9.5px] text-white/65">{M.deskUser}</span>
            </span>
          </span>
          <span className="mt-3 flex h-8 items-center justify-center gap-1.5 rounded-lg bg-marigold text-[11.5px] font-semibold text-white">
            <UserPlus className="size-3.5" />
            {M.deskAdd}
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-1.5 p-2.5">
          <p className="px-1 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-lagoon">{M.today}</p>
          {M.deskTokens.map((t, i) => (
            <span key={t.token} className={cn("flex items-center gap-2 rounded-xl border bg-white p-2", i === M.deskTokens.length - 1 ? "border-marigold/60 ring-2 ring-marigold/20" : "border-line")}>
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-ink font-display text-[13px] font-semibold text-paper">{t.token}</span>
              <span className="min-w-0">
                <span className="block truncate text-[11.5px] font-semibold text-ink">{t.name}</span>
                <span className="block truncate text-[9.5px] text-lagoon">{t.type}</span>
              </span>
            </span>
          ))}
          {M.rows.slice(0, 2).map((r) => (
            <span key={r.token} className="flex items-center gap-2 rounded-xl border border-line bg-white p-2 opacity-70">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-ink font-display text-[13px] font-semibold text-paper">{r.token}</span>
              <span className="min-w-0">
                <span className="block truncate text-[11.5px] font-semibold text-ink">{r.name}</span>
                <span className="block truncate text-[9.5px] text-lagoon">{r.type}</span>
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The queue screen and the receptionist's phone, drawn at 900 × 590 and scaled to fit. Decorative. */
export function AppMock({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("relative select-none", className)}>
      <FitBox width={W} height={H} fallbackScale={0.6} className="overflow-visible!">
        <QueueWindow />
        <DeskPhone />
        <span className="float-gentle absolute bottom-0 left-8 flex items-center gap-3 rounded-2xl bg-white py-3 pl-3 pr-5 text-left shadow-[0_18px_40px_-12px_rgb(0_0_0/0.45)] ring-1 ring-ink/5">
          <span className="flex size-10 items-center justify-center rounded-xl bg-marigold/15 text-marigold-700">
            <Ticket className="size-5" strokeWidth={2} />
          </span>
          <span className="leading-tight">
            <span className="block text-[15px] font-semibold text-ink">{M.toast.title}</span>
            <span className="block text-[12.5px] text-muted-foreground">{M.toast.text}</span>
          </span>
        </span>
      </FitBox>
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
          <div data-reveal-item className="pb-6">
            <AppMock />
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
