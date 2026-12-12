"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, Hourglass, MessagesSquare, MousePointer2, Sparkles } from "lucide-react";
import { WhatsAppIcon, WhatsAppLink } from "@/components/marketing/WhatsAppLink";
import { HOME } from "@/content/marketing";
import { cn } from "@/lib/cn";
import type { GalleryDesign, GalleryGroup, GalleryKind } from "@/lib/home-gallery";
import { DOCTOR_CATEGORY_ICONS, THEME_ICONS } from "@/themes/icons";
import type { DoctorCategoryIcon } from "@/templates/doctor-categories";
import type { ThemeIconKey } from "@/themes/specialty";
import { BrowserFrame, ScrollShot } from "./ScreenFrames";

const G = HOME.gallery;
/** Card width: a sideways carousel on phones, two or three per row (rows centred) from tablets up. */
const CELL = "w-[85%] shrink-0 snap-center md:w-[calc(50%-14px)] lg:w-[calc(33.333%-19px)]";
const KINDS: GalleryKind[] = ["doctor", "clinic", "hospital"];

/**
 * "Live demo websites": Doctors / Clinics / Hospitals tabs, then the
 * specialty (doctor category, clinic or hospital type) chips, as in the
 * pickers on the product pages, then a card per design of that specialty
 * with its real screenshot (the whole page scrolls past while you point at
 * it), colours, demo site, "Live demo" and "Choose this design". Designs
 * without a screenshot show as "coming soon". Every specialty has a chip:
 * those still waiting for designs come last, marked "Soon", and show their
 * empty design slots with a pointer to the general designs meanwhile.
 */
export function DesignGallery({
  designs,
  groups,
  helpHref,
}: {
  designs: Record<GalleryKind, GalleryDesign[]>;
  /** Specialty chips per audience (lib/home-gallery.ts galleryGroups). */
  groups: Record<GalleryKind, GalleryGroup[]>;
  /** WhatsApp link for "Help me choose". */
  helpHref: string;
}) {
  const [kind, setKind] = useState<GalleryKind>("doctor");
  // The specialty open on each tab (its first one until another is picked).
  const [picked, setPicked] = useState<Partial<Record<GalleryKind, string>>>({});
  const chips = groups[kind];
  const group = chips.find((g) => g.value === picked[kind]) ?? chips[0];
  const list = group ? group.designs.flatMap((v) => designs[kind].filter((d) => d.value === v)) : designs[kind];
  // A specialty still waiting for its designs: its empty slots, and the general designs (the first chip) meanwhile.
  const soon = !!group && group.designs.length === 0;
  const general = chips[0];
  const pick = (value: string) => setPicked((p) => ({ ...p, [kind]: value }));
  const iconOf = (g: GalleryGroup) => (kind === "doctor" ? DOCTOR_CATEGORY_ICONS[g.icon as DoctorCategoryIcon] : THEME_ICONS[g.icon as ThemeIconKey]);

  // Keep the open chip in view in the sideways-scrolling row (phones), without scrolling the page.
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = row.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row.current && el && row.current.scrollWidth > row.current.clientWidth) {
      row.current.scrollLeft = el.offsetLeft - row.current.clientWidth / 2 + el.offsetWidth / 2;
    }
  }, [kind, group?.value]);

  return (
    <div>
      <div className="flex flex-col items-center gap-3">
        <div role="tablist" aria-label={G.tabsLabel} className="inline-flex rounded-full bg-white p-1.5 shadow-soft ring-1 ring-ink/10">
          {KINDS.map((k) => {
            const on = k === kind;
            const count = designs[k].filter((d) => d.screens).length;
            return (
              <button
                key={k}
                type="button"
                role="tab"
                id={`gallery-tab-${k}`}
                aria-selected={on}
                aria-controls="gallery-panel"
                onClick={() => setKind(k)}
                className={cn(
                  "relative inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors sm:px-6 sm:text-base",
                  on ? "bg-ink text-white shadow-[0_8px_20px_-8px_rgb(10_63_63/0.6)]" : "text-body hover:text-ink",
                )}
              >
                {G.tabs[k]}
                <span className={cn("rounded-full px-1.5 text-xs tabular-nums", on ? "bg-white/15 text-white" : "bg-mint text-lagoon")}>{count}</span>
              </button>
            );
          })}
        </div>
        {chips.length > 1 && (
          <div
            ref={row}
            role="group"
            aria-label={G.specialtyLabel[kind]}
            className="-mx-4 flex max-w-[calc(100%+2rem)] snap-x gap-2 overflow-x-auto px-4 pb-1 pt-2 md:mx-0 md:max-w-4xl md:flex-wrap md:justify-center md:overflow-visible md:px-0"
          >
            {chips.map((g) => {
              const Icon = iconOf(g);
              const on = g.value === group?.value;
              const later = g.designs.length === 0;
              return (
                <button
                  key={g.value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => pick(g.value)}
                  className={cn(
                    "inline-flex min-h-10 shrink-0 snap-start items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold transition-colors",
                    on
                      ? later
                        ? "bg-ink text-white ring-1 ring-ink"
                        : "bg-lagoon text-white ring-1 ring-lagoon"
                      : later
                        ? "border border-dashed border-ink/25 bg-white/50 text-body/75 hover:border-lagoon/50 hover:text-ink"
                        : "bg-white/80 text-body ring-1 ring-ink/10 hover:text-ink hover:ring-lagoon/40",
                  )}
                >
                  <Icon aria-hidden className="size-4" strokeWidth={2} />
                  {g.label}
                  {later && (
                    <span className={cn("rounded-full px-1.5 py-px text-[10px] font-bold uppercase tracking-wide", on ? "bg-marigold text-white" : "bg-marigold/15 text-marigold-700")}>
                      {G.soonChip}
                      <span className="sr-only"> ({G.comingSoon})</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
        <p className="hidden items-center gap-1.5 text-sm text-muted-foreground md:flex">
          <MousePointer2 aria-hidden className="size-3.5" /> {G.hover}
        </p>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground md:hidden">
          {G.swipe} <ArrowRight aria-hidden className="size-3.5" />
        </p>
      </div>

      <div
        id="gallery-panel"
        role="tabpanel"
        aria-labelledby={`gallery-tab-${kind}`}
        key={`${kind}:${group?.value ?? ""}`}
        className="mr-fade-up -mx-4 mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 md:mx-0 md:flex-wrap md:justify-center md:gap-7 md:overflow-visible md:px-0"
      >
        {list.map((d, i) => (
          <div key={d.value} className={CELL} style={{ animationDelay: `${i * 80}ms` }}>
            {d.screens ? <DesignCard d={d} /> : <ComingSoonCard title={`${G.design.replace("{n}", String(d.n))}: ${d.name}`} />}
          </div>
        ))}
        {soon && group && general && (
          <>
            <div className={CELL}>
              <MeanwhileCard kind={kind} label={group.label} general={general.label} onShow={() => pick(general.value)} />
            </div>
            {Array.from({ length: group.slots }, (_, i) => (
              <div key={i} className={CELL} style={{ animationDelay: `${(i + 1) * 80}ms` }}>
                <ComingSoonCard title={`${group.label} · ${G.design.replace("{n}", String(i + 1))}`} />
              </div>
            ))}
          </>
        )}
        <div className={CELL}>
          <HelpCard href={helpHref} kind={kind} />
        </div>
      </div>

      <div className="mt-10 text-center">
        <Link href={`/designs?for=${kind}`} className="group inline-flex min-h-12 items-center gap-2 font-semibold text-lagoon hover:text-ink">
          {G.all}
          <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}

function Swatches({ colours }: { colours?: [string, string, string] }) {
  if (!colours) return null;
  return (
    <span aria-hidden className="flex -space-x-1.5">
      {colours.map((c) => (
        <span key={c} className="size-5 rounded-full shadow-sm ring-2 ring-white" style={{ background: c }} />
      ))}
    </span>
  );
}

function DesignCard({ d }: { d: GalleryDesign }) {
  const s = d.screens!;
  return (
    <article className="group flex h-full flex-col rounded-2xl bg-white p-3 shadow-soft ring-1 ring-ink/[.07] transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_60px_-20px_rgb(10_63_63/0.35)] focus-within:-translate-y-1">
      <div className="relative">
        <BrowserFrame url={d.host} className="shadow-none ring-ink/10">
          <ScrollShot src={s.full} height={s.fullHeight} sizes="(min-width: 1024px) 380px, (min-width: 768px) 46vw, 85vw" />
        </BrowserFrame>
        <span className="absolute left-3 top-11 rounded-full bg-ink/85 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur">
          {G.design.replace("{n}", String(d.n))}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl font-semibold text-ink">{d.name}</h3>
          <Swatches colours={d.swatches} />
        </div>
        {d.colours && <p className="mt-1 text-sm text-body/75">{d.colours}</p>}
        {d.demo && (
          <p className="mt-3 text-sm text-body">
            <span className="text-muted-foreground">Demo: </span>
            <span className="font-semibold text-ink">{d.demo.name}</span>
            {d.demo.line && <span className="text-muted-foreground"> · {d.demo.line}</span>}
          </p>
        )}
        <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
          <a
            href={d.demoHref}
            target="_blank"
            rel="noopener"
            aria-label={`${G.demo}: ${d.name} (opens in a new tab)`}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[10px] border border-lagoon/35 px-3 text-sm font-semibold text-lagoon transition-colors hover:bg-mint"
          >
            <ExternalLink aria-hidden className="size-4" /> {G.demo}
          </a>
          <Link
            href={d.startHref!}
            aria-label={`${G.choose}: ${d.name}`}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[10px] bg-marigold px-3 text-sm font-semibold text-white transition-colors hover:bg-marigold-700 active:scale-[.98]"
          >
            Choose <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function ComingSoonCard({ title }: { title: string }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border-2 border-dashed border-ink/15 bg-white/60 p-3">
      <div className="relative">
        <BrowserFrame className="shadow-none">
          <div className="mr-shimmer absolute inset-0 bg-[linear-gradient(110deg,var(--mist)_30%,#ffffff_50%,var(--mist)_70%)] bg-[length:250%_100%]" />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-white text-lagoon shadow-soft">
              <Hourglass aria-hidden className="size-5" />
            </span>
            <span className="rounded-full bg-ink px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">{G.comingSoon}</span>
          </div>
        </BrowserFrame>
      </div>
      <div className="px-2 pb-2 pt-4">
        <h3 className="font-display text-xl font-semibold text-ink/70">{title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{G.comingSoonText}</p>
      </div>
    </article>
  );
}

function HelpCard({ href, kind }: { href: string; kind: GalleryKind }) {
  return (
    <article className="relative flex h-full min-h-[360px] flex-col justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-lagoon to-ink p-7 text-white shadow-soft">
      <div aria-hidden className="mr-spin-slow absolute -right-16 -top-16 size-56 rounded-full border border-dashed border-white/20" />
      <div aria-hidden className="absolute -bottom-20 -left-10 size-56 rounded-full bg-white/5" />
      <span className="relative flex size-14 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
        <MessagesSquare aria-hidden className="size-7" strokeWidth={1.75} />
      </span>
      <h3 className="relative mt-5 font-display text-2xl font-semibold">{G.help.title}</h3>
      <p className="relative mt-2 text-white/80">{G.help.text}</p>
      <WhatsAppLink
        href={href}
        placement={`home_gallery_help_${kind}`}
        className="relative mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] bg-marigold px-5 font-semibold text-white transition-colors hover:bg-marigold-700 active:scale-[.98]"
      >
        <WhatsAppIcon className="size-5" /> {G.help.cta}
      </WhatsAppLink>
    </article>
  );
}

/** A specialty whose designs are still coming: any general design works meanwhile. */
function MeanwhileCard({ kind, label, general, onShow }: { kind: GalleryKind; label: string; general: string; onShow: () => void }) {
  const fill = (t: string) => t.replace("{label}", label).replace("{general}", general);
  return (
    <article className="relative flex h-full min-h-[360px] flex-col justify-center overflow-hidden rounded-2xl bg-ink p-7 text-white shadow-soft">
      <div aria-hidden className="mr-spin-slow absolute -right-16 -top-16 size-56 rounded-full border border-dashed border-white/15" />
      <div className="relative flex items-center justify-between gap-3">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
          <Hourglass aria-hidden className="size-6 text-marigold" />
        </span>
        <span className="rounded-full bg-marigold px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">{G.comingSoon}</span>
      </div>
      <h3 className="relative mt-5 flex items-start gap-2 font-display text-2xl font-semibold">
        <Sparkles aria-hidden className="mt-1.5 size-5 shrink-0 text-marigold" /> {fill(G.meanwhile.title)}
      </h3>
      <p className="relative mt-2 text-white/75">{fill(kind === "doctor" ? G.meanwhile.doctor : G.meanwhile.site)}</p>
      <button
        type="button"
        onClick={onShow}
        className="relative mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] bg-white px-5 font-semibold text-ink transition-colors hover:bg-mint active:scale-[.98]"
      >
        {fill(G.meanwhile.cta)} <ArrowRight aria-hidden className="size-4" />
      </button>
    </article>
  );
}
