"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarCheck, ChevronDown, Clock, Pause, Play, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { slugify } from "@/lib/slug";
import { SERVICE_ICONS } from "@/templates/clinic/service-icons";
import type { ServiceItem } from "@/templates/clinic/t2/Interactive";
import type { PublicImage } from "@/templates/types";

/**
 * Radiance's interactive parts: the hero photo frame, treatments by concern
 * (tabs) and the treatment journal (articles with a reader).
 */

// -------------------------------------------------------------- Hero frame

const INTERVAL_MS = 7500;

/** Photos inside the hero frame: they cross-fade and settle from a slow zoom; dots below with a pause button. */
export function FrameSlides({ slides }: { slides: { src: string; alt: string }[] }) {
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState(-1);
  const [loaded, setLoaded] = useState(1);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
    const t = window.setTimeout(() => setLoaded(slides.length), 1500);
    return () => window.clearTimeout(t);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length < 2 || paused) return;
    const t = window.setTimeout(() => {
      if (document.visibilityState !== "visible") return;
      setPrev(active);
      setActive((active + 1) % slides.length);
    }, INTERVAL_MS);
    return () => window.clearTimeout(t);
  }, [active, paused, slides.length]);

  const go = (i: number) => {
    if (i === active) return;
    setPrev(active);
    setActive(i);
  };

  return (
    <>
      {slides.map((s, i) => (
        <div key={s.src} className="rd-slide absolute inset-0 overflow-hidden" data-active={i === active} data-prev={i === prev && i !== active}>
          {i < loaded && <Image src={s.src} alt={i === active ? s.alt : ""} fill priority={i === 0} sizes="(min-width:1024px) 480px, 92vw" className="object-cover" />}
        </div>
      ))}
      {slides.length > 1 && (
        <div className="absolute bottom-4 right-4 z-10 flex items-center gap-2 rounded-full bg-rd-cocoa/45 px-2.5 py-1.5 backdrop-blur-md">
          <ul className="flex items-center gap-1.5">
            {slides.map((s, i) => (
              <li key={s.src}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Show photo ${i + 1} of ${slides.length}`}
                  aria-current={i === active}
                  className={cn("block h-1.5 rounded-full transition-all duration-500", i === active ? "w-6 bg-white" : "w-1.5 bg-white/55 hover:bg-white/80")}
                />
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play photos" : "Pause photos"} className="flex size-6 items-center justify-center rounded-full text-white hover:bg-white/15">
            {paused ? <Play aria-hidden className="size-3" fill="currentColor" /> : <Pause aria-hidden className="size-3" fill="currentColor" />}
          </button>
        </div>
      )}
    </>
  );
}

// ------------------------------------------------- Treatments by concern

/** Services as elegant cards, with the clinic's groups as tabs (Skin, Hair, Nails, Procedures…). */
export function ConcernTabs({ groups }: { groups: { group: string; items: ServiceItem[] }[] }) {
  const [tab, setTab] = useState(0);
  const tabs = groups.length > 1;
  const items = tabs ? groups[tab]!.items : groups.flatMap((g) => g.items);
  return (
    <div>
      {tabs && (
        <div role="tablist" aria-label="Concerns" className="rd-noscroll -mx-4 mb-10 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
          {groups.map((g, i) => (
            <button
              key={g.group}
              type="button"
              role="tab"
              aria-selected={tab === i}
              onClick={() => setTab(i)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition",
                tab === i ? "bg-rd-cocoa text-white shadow-[0_14px_28px_-14px_rgb(51_33_42/0.8)]" : "bg-white text-rd-cocoa ring-1 ring-rd-line hover:ring-rd-rose/50",
              )}
            >
              {g.group}
              <span className={cn("rounded-full px-1.5 text-xs", tab === i ? "bg-white/15 text-rd-blush" : "bg-rd-rose-soft text-rd-rose-2")}>{g.items.length}</span>
            </button>
          ))}
        </div>
      )}
      <ul key={tab} className="flex flex-wrap justify-center gap-5">
        {items.map((s, i) => {
          const Icon = SERVICE_ICONS[s.icon];
          return (
            <li key={s.name} className="rd-in w-full sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)]" style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}>
              <article className="group relative flex h-full flex-col overflow-hidden rounded-[22px] bg-white p-7 shadow-rd ring-1 ring-rd-line transition duration-300 hover:-translate-y-1 hover:shadow-rd-lg hover:ring-rd-rose/40">
                <div className="flex items-start justify-between">
                  <span className="flex size-12 items-center justify-center rounded-full bg-rd-rose-soft text-rd-rose-2 transition duration-300 group-hover:bg-rd-cocoa group-hover:text-rd-blush">
                    <Icon aria-hidden className="size-5" strokeWidth={1.7} />
                  </span>
                  <span aria-hidden className="font-display text-3xl font-semibold text-rd-blush transition group-hover:text-rd-rose/60">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-[22px] font-semibold leading-snug text-rd-cocoa">{s.name}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-rd-muted">{s.text}</p>
                <span aria-hidden className="mt-5 block h-px w-12 bg-rd-rose transition-all duration-500 group-hover:w-24" />
              </article>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// --------------------------------------------------------- Treatment journal

export interface Article {
  name: string;
  description: string;
  photo: PublicImage;
}

/** Cards past this many wait behind "Show all". */
const SHOW_FIRST = 7;

const paragraphs = (t: string) => t.split(/\n\s*\n|\n/).map((p) => p.trim()).filter(Boolean);
const minutes = (t: string) => Math.max(1, Math.ceil(t.split(/\s+/).length / 160));
/** In-page address of an article (#t-chemical-peels), so a treatment can be shared. */
export const articleId = (a: Article, i: number) => `t-${slugify(a.name) || i + 1}`;

/**
 * Treatments and procedures as a journal: the first one as a large feature,
 * the rest as article cards. "Read article" opens the full text in a reader
 * (photo, title, paragraphs, previous / next, book). The full text is in the
 * page for search engines (clamped in the cards); each article has its own
 * #address that opens it directly.
 */
export function TreatmentJournal({ items, clinic }: { items: Article[]; clinic: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const [all, setAll] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const shown = all ? items : items.slice(0, SHOW_FIRST);

  const show = useCallback(
    (i: number) => {
      setOpen(i);
      if (!dialog.current?.open) dialog.current?.showModal();
      body.current?.scrollTo({ top: 0 });
      window.history.replaceState(window.history.state, "", `#${articleId(items[i]!, i)}`);
    },
    [items],
  );
  const close = () => dialog.current?.close();

  // Opened from a shared link (#t-chemical-peels).
  useEffect(() => {
    const fromHash = () => {
      const i = items.findIndex((a, j) => `#${articleId(a, j)}` === window.location.hash);
      if (i >= 0) {
        if (i >= SHOW_FIRST) setAll(true);
        show(i);
      }
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [items, show]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onClose = () => {
      setOpen(null);
      if (window.location.hash.startsWith("#t-")) window.history.replaceState(window.history.state, "", "#journal");
    };
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, []);

  const feature = shown[0];
  const rest = shown.slice(1);
  const cur = open !== null ? items[open] : undefined;

  return (
    <div>
      {feature && (
        <article id={articleId(feature, 0)} className="rd-card cm-reveal group grid overflow-hidden rounded-[28px] bg-white shadow-rd-lg ring-1 ring-rd-line lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <button type="button" onClick={() => show(0)} className="relative block aspect-[4/3] overflow-hidden lg:aspect-auto lg:min-h-[440px]" aria-label={`Read: ${feature.name}`}>
            <Image src={feature.photo.url} alt={feature.photo.alt} fill sizes="(min-width:1024px) 700px, 92vw" className="object-cover" />
            <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-rd-rose-2 backdrop-blur">
              <Sparkles aria-hidden className="size-3.5" /> Featured treatment
            </span>
          </button>
          <div className="flex flex-col p-7 sm:p-10">
            <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-rd-muted">
              <span className="text-rd-rose-2">01</span>
              <span aria-hidden className="h-px w-8 bg-rd-line" />
              <span className="inline-flex items-center gap-1">
                <Clock aria-hidden className="size-3.5" /> {minutes(feature.description)} min read
              </span>
            </p>
            <h3 className="mt-4 font-display text-[30px] font-semibold leading-[1.12] text-rd-cocoa sm:text-[38px]">{feature.name}</h3>
            <p className="mt-4 line-clamp-5 text-[16px] leading-relaxed text-rd-muted">{paragraphs(feature.description).join(" ")}</p>
            <div className="mt-auto flex flex-wrap items-center gap-3 pt-7">
              <button
                type="button"
                onClick={() => show(0)}
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-rd-cocoa px-6 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-rd-rose-2"
              >
                Read article <ArrowRight aria-hidden className="size-4" />
              </button>
              <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full px-5 text-sm font-semibold text-rd-cocoa ring-1 ring-rd-line transition hover:ring-rd-rose">
                <CalendarCheck aria-hidden className="size-4" /> Ask about it
              </a>
            </div>
          </div>
        </article>
      )}

      {rest.length > 0 && (
        <ul className="mt-8 flex flex-wrap justify-center gap-7">
          {rest.map((a, j) => {
            const i = j + 1;
            return (
              <li key={`${a.name}-${i}`} id={articleId(a, i)} className={cn("w-full sm:w-[calc(50%-14px)] lg:w-[calc(33.333%-19px)]", i >= SHOW_FIRST ? "rd-in" : "cm-reveal")} style={{ ["--cm-delay" as string]: `${(j % 3) * 90}ms` }}>
                <article className="rd-card group flex h-full flex-col overflow-hidden rounded-[24px] bg-white shadow-rd ring-1 ring-rd-line transition duration-300 hover:-translate-y-1 hover:shadow-rd-lg">
                  <button type="button" onClick={() => show(i)} className="relative block aspect-[4/3] overflow-hidden" aria-label={`Read: ${a.name}`}>
                    <Image src={a.photo.url} alt={a.photo.alt} fill sizes="(min-width:1024px) 380px, (min-width:640px) 46vw, 92vw" className="object-cover" />
                    <span className="absolute left-4 top-4 flex size-10 items-center justify-center rounded-full bg-white/90 font-display text-sm font-semibold text-rd-rose-2 backdrop-blur">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </button>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.16em] text-rd-muted">
                      <Clock aria-hidden className="size-3.5" /> {minutes(a.description)} min read
                    </p>
                    <h3 className="mt-2.5 font-display text-[22px] font-semibold leading-snug text-rd-cocoa">{a.name}</h3>
                    <p className="mt-2.5 line-clamp-3 flex-1 text-[15px] leading-relaxed text-rd-muted">{paragraphs(a.description).join(" ")}</p>
                    <button type="button" onClick={() => show(i)} className="mt-5 inline-flex items-center gap-1.5 self-start text-sm font-bold text-rd-rose-2 transition hover:gap-2.5 hover:text-rd-cocoa">
                      Read article <ArrowRight aria-hidden className="size-4" />
                    </button>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}

      {items.length > SHOW_FIRST && (
        <div className="mt-12 text-center">
          <button
            type="button"
            aria-expanded={all}
            onClick={() => setAll((x) => !x)}
            className="inline-flex min-h-12 items-center gap-2 rounded-full px-7 font-semibold text-rd-cocoa ring-1 ring-rd-rose/50 transition hover:bg-rd-cocoa hover:text-white"
          >
            {all ? "Show fewer treatments" : `Show all ${items.length} treatments`}
            <ChevronDown aria-hidden className={cn("size-4 transition-transform", all && "rotate-180")} />
          </button>
        </div>
      )}

      {/* The reader. */}
      <dialog
        ref={dialog}
        aria-label={cur?.name ?? "Treatment"}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        className="rd-reader m-auto h-[100dvh] max-h-[100dvh] w-full max-w-none overflow-hidden bg-transparent p-0 sm:h-[min(92dvh,900px)] sm:max-w-3xl sm:rounded-[28px]"
      >
        {cur && open !== null && (
          <div className="flex h-full flex-col bg-rd-ivory sm:rounded-[28px]">
            <div className="flex items-center justify-between gap-3 border-b border-rd-line bg-white/80 px-4 py-3 backdrop-blur sm:px-6">
              <p className="truncate text-xs font-bold uppercase tracking-[0.18em] text-rd-rose-2">
                Treatment {String(open + 1).padStart(2, "0")} of {String(items.length).padStart(2, "0")}
              </p>
              <button type="button" onClick={close} aria-label="Close" className="flex size-10 shrink-0 items-center justify-center rounded-full text-rd-cocoa ring-1 ring-rd-line transition hover:bg-rd-cocoa hover:text-white">
                <X aria-hidden className="size-5" />
              </button>
            </div>
            <div ref={body} className="flex-1 overflow-y-auto">
              <div key={open} className="rd-in">
                <div className="relative aspect-[16/9] bg-rd-sand sm:aspect-[2/1]">
                  <Image src={cur.photo.url} alt={cur.photo.alt} fill sizes="(min-width:768px) 768px, 100vw" className="object-cover" />
                </div>
                <div className="px-5 pb-10 pt-8 sm:px-12">
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-rd-muted">
                    <Clock aria-hidden className="size-3.5" /> {minutes(cur.description)} min read · {clinic}
                  </p>
                  <h2 className="mt-3 font-display text-[32px] font-semibold leading-[1.1] text-rd-cocoa sm:text-[42px]">{cur.name}</h2>
                  <span aria-hidden className="mt-5 block h-px w-16 bg-rd-rose" />
                  <div className="rd-dropcap mt-6 space-y-5 text-[17px] leading-[1.75] text-rd-text/90">
                    {paragraphs(cur.description).map((p, k) => (
                      <p key={k}>{p}</p>
                    ))}
                  </div>
                  <div className="mt-10 rounded-[22px] bg-rd-cocoa p-6 text-white sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-7">
                    <div>
                      <p className="font-display text-xl font-semibold">Is {cur.name.toLowerCase()} right for you?</p>
                      <p className="mt-1 text-sm text-white/70">Every treatment starts with a consultation.</p>
                    </div>
                    <a
                      href="#appointment"
                      onClick={close}
                      className="mt-4 inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-rd-blush px-6 text-sm font-bold text-rd-cocoa transition hover:bg-white sm:mt-0"
                    >
                      <CalendarCheck aria-hidden className="size-4" /> Book a consultation
                    </a>
                  </div>
                </div>
              </div>
            </div>
            {items.length > 1 && (
              <div className="grid grid-cols-2 gap-2 border-t border-rd-line bg-white/80 p-3 backdrop-blur sm:px-6">
                <button
                  type="button"
                  onClick={() => show((open - 1 + items.length) % items.length)}
                  className="flex min-h-12 min-w-0 items-center gap-2 rounded-2xl px-3 text-left text-sm font-semibold text-rd-cocoa transition hover:bg-rd-sand"
                >
                  <ArrowLeft aria-hidden className="size-4 shrink-0 text-rd-rose-2" />
                  <span className="truncate">{items[(open - 1 + items.length) % items.length]!.name}</span>
                </button>
                <button
                  type="button"
                  onClick={() => show((open + 1) % items.length)}
                  className="flex min-h-12 min-w-0 items-center justify-end gap-2 rounded-2xl px-3 text-right text-sm font-semibold text-rd-cocoa transition hover:bg-rd-sand"
                >
                  <span className="truncate">{items[(open + 1) % items.length]!.name}</span>
                  <ArrowRight aria-hidden className="size-4 shrink-0 text-rd-rose-2" />
                </button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}

