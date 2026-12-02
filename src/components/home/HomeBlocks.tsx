import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Building2, CalendarCheck, Check, Clock3, Hospital, IdCard, MapPin, Phone, Search, Stethoscope, Users, type LucideIcon } from "lucide-react";
import { HOME, type Audience } from "@/content/marketing";
import { cn } from "@/lib/cn";
import { BrowserFrame, PhoneShot, Shot } from "./ScreenFrames";
import { CountUp } from "./Draw";

/** Server-rendered homepage blocks (2026-12 redesign); the client islands are HeroShowcase and DesignGallery. */

const FEATURE_ICONS: Record<string, LucideIcon> = {
  phone: Phone,
  clock: Clock3,
  map: MapPin,
  calendar: CalendarCheck,
  users: Users,
  search: Search,
  book: BookOpen,
  card: IdCard,
};

/** Facts strip under the hero: numbers count up when they scroll in. */
export function FactsStrip({ values }: { values: Record<string, number> }) {
  return (
    <div className="relative z-10 mx-auto -mt-2 max-w-content px-4 sm:px-6">
      <dl className="grid grid-cols-2 overflow-hidden rounded-2xl bg-white shadow-[0_20px_50px_-24px_rgb(10_63_63/0.35)] ring-1 ring-ink/[.07] lg:grid-cols-4">
        {HOME.facts.map((f, i) => (
          <div key={f.key} data-reveal-item className={cn("flex flex-col items-center gap-1 px-4 py-6 text-center sm:py-7", i % 2 === 1 && "border-l border-line", i > 1 && "border-t border-line lg:border-t-0", i === 2 && "lg:border-l")}>
            <dt className="order-2 text-sm text-body/75">{f.label}</dt>
            <dd className="order-1 font-display text-4xl font-semibold text-ink lg:text-[44px]">
              {"prefix" in f && f.prefix}
              {"text" in f ? f.text : <CountUp value={values[f.key] ?? 0} />}
              <span className="text-lagoon">{f.suffix}</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const AUDIENCE_ICON: Record<Audience, LucideIcon> = { doctor: Stethoscope, clinic: Building2, hospital: Hospital };

/** Doctors / Clinics / Small hospitals, each with a real screenshot, its price and a link to its page. */
export function AudienceCards({ shots }: { shots: Record<Audience, string | undefined> }) {
  const A = HOME.audiences;
  return (
    <ul className="grid gap-6 md:grid-cols-3">
      {(Object.keys(A.items) as Audience[]).map((k) => {
        const it = A.items[k];
        const Icon = AUDIENCE_ICON[k];
        return (
          <li key={k} data-reveal-item>
            <Link
              href={it.href}
              className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-ink/[.07] transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_60px_-20px_rgb(10_63_63/0.35)]"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-mist">
                {shots[k] && (
                  <Image src={shots[k]} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]" />
                )}
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/55 to-ink/10" />
                <span className="absolute bottom-4 left-4 flex items-center gap-2.5 text-white">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur">
                    <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                  </span>
                  <span className="font-display text-2xl font-semibold">{it.title}</span>
                </span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-body/85">{it.text}</p>
                <ul className="mt-4 space-y-2">
                  {it.points.map((p) => (
                    <li key={p} className="flex items-center gap-2.5 text-sm text-body">
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-leaf/15 text-leaf-text">
                        <Check aria-hidden className="size-3" strokeWidth={3} />
                      </span>
                      {p}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-6">
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-lagoon group-hover:text-ink">
                    {A.more} <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Feature({ icon, title, text, right }: { icon: string; title: string; text: string; right?: boolean }) {
  const Icon = FEATURE_ICONS[icon] ?? Check;
  return (
    <li data-reveal-item className={cn("group flex gap-4", right ? "lg:flex-row" : "lg:flex-row-reverse lg:text-right")}>
      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-lagoon shadow-soft ring-1 ring-ink/[.06] transition duration-300 group-hover:-translate-y-0.5 group-hover:bg-lagoon group-hover:text-white">
        <Icon aria-hidden className="size-[22px]" strokeWidth={1.75} />
      </span>
      <span>
        <span className="block font-semibold text-ink">{title}</span>
        <span className="mt-0.5 block text-sm text-body/80">{text}</span>
      </span>
    </li>
  );
}

/** "Everything patients look for": features around two phones showing real demo sites. */
export function FeatureShowcase({ phones }: { phones: [string, string] }) {
  const F = HOME.features;
  return (
    <div className="grid items-center gap-12 lg:grid-cols-[1fr_auto_1fr] lg:gap-10">
      <ul className="order-2 space-y-8 lg:order-1">
        {F.left.map((f) => (
          <Feature key={f.title} {...f} />
        ))}
      </ul>
      <div data-reveal-item className="relative order-1 mx-auto flex h-[430px] w-[300px] items-center justify-center lg:order-2 lg:h-[520px] lg:w-[340px]">
        <div aria-hidden className="absolute inset-6 rounded-full bg-[radial-gradient(closest-side,rgb(14_124_123/0.22),transparent)]" />
        <div aria-hidden className="mr-spin-slow absolute inset-2 rounded-full border border-dashed border-lagoon/25" />
        <PhoneShot src={phones[1]} width={170} className="absolute left-0 top-10 -rotate-[8deg] opacity-95 lg:w-[190px]!" sizes="380px" />
        <div className="float-gentle absolute right-0 top-0">
          <PhoneShot src={phones[0]} width={190} className="rotate-[4deg] lg:w-[215px]!" sizes="430px" />
        </div>
      </div>
      <ul className="order-3 space-y-8">
        {F.right.map((f) => (
          <Feature key={f.title} {...f} right />
        ))}
      </ul>
    </div>
  );
}

/** The demo dashboard in a browser, with what doctors can do there. */
export function DashboardBlock({ shot }: { shot?: string }) {
  const D = HOME.dashboard;
  return (
    <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
      <div data-reveal-item className="relative">
        <div aria-hidden className="absolute -inset-6 -z-10 rounded-[40px] bg-[radial-gradient(closest-side,rgb(242_153_74/0.18),transparent)]" />
        {shot && (
          <BrowserFrame url={D.url}>
            <Shot src={shot} sizes="(min-width: 1024px) 620px, 92vw" />
          </BrowserFrame>
        )}
        <div aria-hidden className="float-gentle absolute -bottom-6 right-4 flex items-center gap-3 rounded-2xl bg-white py-3 pl-3 pr-5 shadow-[0_18px_40px_-12px_rgb(10_63_63/0.35)] ring-1 ring-ink/5 sm:right-10">
          <span className="flex size-10 items-center justify-center rounded-xl bg-leaf/15 text-leaf-text">
            <Check className="size-5" strokeWidth={2.5} />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold text-ink">{D.toast.title}</span>
            <span className="block text-xs text-muted-foreground">{D.toast.text}</span>
          </span>
        </div>
      </div>
      <div>
        <p className="mb-3 inline-flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.14em] text-lagoon">
          <span aria-hidden className="h-px w-6 bg-marigold" />
          {D.eyebrow}
        </p>
        <h2 id="dashboard-title" className="font-display text-[30px] font-semibold leading-[1.12] tracking-[-0.015em] text-ink lg:text-[44px]">
          {D.title}
        </h2>
        <p className="mt-4 text-lg text-body/85">{D.text}</p>
        <ul className="mt-7 space-y-3.5">
          {D.points.map((p) => (
            <li key={p} data-reveal-item className="flex gap-3 text-body">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-ink">
                <Check aria-hidden className="size-3.5 text-marigold" strokeWidth={3} />
              </span>
              {p}
            </li>
          ))}
        </ul>
        <a
          href={D.href}
          target="_blank"
          rel="noopener"
          className="group mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] bg-ink px-6 font-semibold text-paper transition-colors hover:bg-ink-700 active:scale-[.98]"
        >
          {D.cta}
          <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
        </a>
      </div>
    </div>
  );
}
