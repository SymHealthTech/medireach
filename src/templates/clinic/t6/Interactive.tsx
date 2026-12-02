"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarCheck, Clock, Minus, Pause, Play, Plus, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { articleId, minutes, paragraphs, type Article } from "@/templates/clinic/journal";
import type { ServiceItem } from "@/templates/clinic/t2/Interactive";

/**
 * Velvet's interactive parts: the hero photo panel, the rotating concern
 * word, the concern index and the treatment journal (a rail of articles with
 * a side reader).
 */

// ------------------------------------------------------------- Hero panel

// At least 7 s, so `npm run screens` (captures ~6 s after load) never catches a wipe.
const INTERVAL_MS = 7500;

/** Photos that wipe in from the right and settle from a slow zoom; a counter and progress line with a pause button. */
export function PanelSlides({ slides }: { slides: { src: string; alt: string }[] }) {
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
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <>
      {slides.map((s, i) => (
        <div key={s.src} className="vv-slide absolute inset-0 overflow-hidden" data-active={i === active} data-prev={i === prev && i !== active}>
          {i < loaded && (
            <Image src={s.src} alt={i === active ? s.alt : ""} fill priority={i === 0} sizes="(min-width:1024px) 46vw, 100vw" className="object-cover object-[50%_30%]" />
          )}
        </div>
      ))}
      {slides.length > 1 && (
        <div className="absolute inset-x-0 bottom-0 z-10 flex items-center gap-4 bg-gradient-to-t from-vv-ink/70 to-transparent px-5 pb-5 pt-14 text-white sm:px-8">
          <span className="font-sans text-sm font-semibold tabular-nums tracking-[0.2em]">
            {pad(active + 1)} <span className="text-white/50">/ {pad(slides.length)}</span>
          </span>
          <ul className="flex flex-1 items-center gap-1.5">
            {slides.map((s, i) => (
              <li key={s.src} className="flex-1">
                <button type="button" onClick={() => go(i)} aria-label={`Show photo ${i + 1} of ${slides.length}`} aria-current={i === active} className="block w-full py-2">
                  <span className={cn("block h-px w-full transition-colors duration-500", i === active ? "bg-vv-gold" : "bg-white/35 hover:bg-white/70")} />
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play photos" : "Pause photos"}
            className="flex size-8 items-center justify-center rounded-full ring-1 ring-white/40 hover:bg-white/15"
          >
            {paused ? <Play aria-hidden className="size-3" fill="currentColor" /> : <Pause aria-hidden className="size-3" fill="currentColor" />}
          </button>
        </div>
      )}
    </>
  );
}

/** One concern at a time, rising into place every few seconds (all of them are in the page for screen readers). */
export function RotatingWord({ words }: { words: string[] }) {
  const [i, setI] = useState(0);
  const [was, setWas] = useState(-1);
  useEffect(() => {
    if (words.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // 4 s: the word stands still around the 6 s mark when `npm run screens` captures the page.
    const t = window.setInterval(() => {
      setI((cur) => {
        setWas(cur);
        return (cur + 1) % words.length;
      });
    }, 4000);
    return () => window.clearInterval(t);
  }, [words.length]);
  return (
    <span className="vv-word">
      <span className="sr-only">{words.join(", ")}</span>
      {words.map((w, j) => (
        <span key={w} aria-hidden data-on={j === i} data-was={j === was} className="whitespace-nowrap">
          {w}
        </span>
      ))}
    </span>
  );
}

// ---------------------------------------------------------- Concern index

/**
 * The clinic's services as an editorial index: numbered rows that open to
 * show what each involves, with the clinic's groups (Skin, Hair…) as tabs.
 * Every description is in the page, closed rows only hide it visually.
 */
export function ConcernIndex({ groups }: { groups: { group: string; items: ServiceItem[] }[] }) {
  const [tab, setTab] = useState(0);
  const [open, setOpen] = useState(0);
  const tabs = groups.length > 1;
  // Every group is in the page (hidden, not removed) so search engines see all the services.
  const lists = tabs ? groups.map((g) => g.items) : [groups.flatMap((g) => g.items)];
  return (
    <div>
      {tabs && (
        <div role="tablist" aria-label="Concerns" className="vv-noscroll -mx-4 mb-8 flex gap-6 overflow-x-auto border-b border-vv-line px-4 sm:mx-0 sm:px-0">
          {groups.map((g, i) => (
            <button
              key={g.group}
              type="button"
              role="tab"
              aria-selected={tab === i}
              onClick={() => {
                setTab(i);
                setOpen(0);
              }}
              className={cn(
                "relative shrink-0 pb-4 text-sm font-semibold uppercase tracking-[0.18em] transition-colors",
                tab === i ? "text-vv-ink" : "text-vv-muted hover:text-vv-ink",
              )}
            >
              {g.group}
              <sup className="ml-1 text-[10px] text-vv-gold-2">{g.items.length}</sup>
              <span
                aria-hidden
                className={cn("absolute inset-x-0 -bottom-px h-0.5 origin-left bg-vv-ink transition-transform duration-500", tab === i ? "scale-x-100" : "scale-x-0")}
              />
            </button>
          ))}
        </div>
      )}
      {lists.map((items, k) => (
        <ol key={k} hidden={k !== (tabs ? tab : 0)} className="border-t border-vv-ink/80">
          {items.map((s, i) => {
            const on = open === i;
            return (
              <li key={s.name} className="vv-in border-b border-vv-line" style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}>
                <h3>
                  <button type="button" aria-expanded={on} onClick={() => setOpen(on ? -1 : i)} className="group flex w-full items-baseline gap-5 py-6 text-left sm:gap-8">
                    <span className="w-8 shrink-0 font-sans text-sm font-semibold tabular-nums text-vv-gold-2">{String(i + 1).padStart(2, "0")}</span>
                    <span
                      className={cn(
                        "flex-1 text-[22px] font-light leading-snug tracking-tight transition-colors sm:text-[28px]",
                        on ? "text-vv-ink" : "text-vv-ink/80 group-hover:text-vv-ink",
                      )}
                    >
                      {s.name}
                    </span>
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center self-center rounded-full ring-1 transition",
                        on ? "bg-vv-ink text-vv-gold ring-vv-ink" : "text-vv-ink ring-vv-line group-hover:ring-vv-ink",
                      )}
                    >
                      {on ? <Minus aria-hidden className="size-4" /> : <Plus aria-hidden className="size-4" />}
                    </span>
                  </button>
                </h3>
                <div className={cn("grid transition-[grid-template-rows] duration-500 ease-out", on ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                  <div className="overflow-hidden">
                    <p className="max-w-2xl pb-7 pl-[52px] text-[16px] leading-relaxed text-vv-muted sm:pl-16">{s.text}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      ))}
    </div>
  );
}

// ------------------------------------------------------- Treatment journal

/**
 * Treatments as a rail of tall article cards (scroll, swipe or use the
 * arrows); "Read" opens the full article in a reader that slides in from the
 * side, with previous / next and a link of its own (#t-chemical-peels). The
 * full text is in the page for search engines (clamped in the cards).
 */
export function JournalRail({ items, clinic }: { items: Article[]; clinic: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });
  const rail = useRef<HTMLUListElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);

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
      if (i >= 0) show(i);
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

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const onScroll = () => {
      const max = el.scrollWidth - el.clientWidth;
      setProgress(max > 0 ? el.scrollLeft / max : 1);
      setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft > max - 8 });
    };
    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const step = (dir: 1 | -1) => {
    const el = rail.current;
    const card = el?.querySelector("li");
    if (el && card) el.scrollBy({ left: dir * (card.getBoundingClientRect().width + 24), behavior: "smooth" });
  };

  const cur = open !== null ? items[open] : undefined;
  const fits = edges.start && edges.end;

  return (
    <div>
      <ul ref={rail} className="vv-noscroll -mx-4 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth px-4 pb-2 sm:-mx-6 sm:px-6 xl:mx-0 xl:px-0">
        {items.map((a, i) => (
          <li key={`${a.name}-${i}`} id={articleId(a, i)} className="w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-[calc(33.333%-16px)]">
            <article className="vv-card group flex h-full flex-col">
              <button type="button" onClick={() => show(i)} className="relative block aspect-[4/5] overflow-hidden bg-vv-ink-2" aria-label={`Read: ${a.name}`}>
                <Image src={a.photo.url} alt={a.photo.alt} fill sizes="(min-width:1024px) 400px, (min-width:640px) 46vw, 82vw" className="object-cover" />
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-vv-ink/80 to-transparent" />
                <span className="absolute left-0 top-5 bg-vv-ink px-3 py-1 font-display text-sm italic text-vv-gold">No. {String(i + 1).padStart(2, "0")}</span>
                <span className="absolute bottom-5 left-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-white/85">
                  <Clock aria-hidden className="size-3.5" /> {minutes(a.description)} min read
                </span>
              </button>
              <div className="flex flex-1 flex-col pt-6">
                <h3 className="text-[24px] font-light leading-snug tracking-tight text-white">{a.name}</h3>
                <p className="mt-3 line-clamp-3 flex-1 text-[15px] leading-relaxed text-white/60">{paragraphs(a.description).join(" ")}</p>
                <button
                  type="button"
                  onClick={() => show(i)}
                  className="mt-5 inline-flex items-center gap-2 self-start border-b border-vv-gold pb-1 text-sm font-semibold uppercase tracking-[0.16em] text-vv-gold transition hover:gap-3 hover:text-white"
                >
                  Read article <ArrowRight aria-hidden className="size-4" />
                </button>
              </div>
            </article>
          </li>
        ))}
      </ul>

      {!fits && (
        <div className="mt-10 flex items-center gap-6">
          <span aria-hidden className="relative h-px flex-1 bg-white/15">
            <span className="absolute inset-y-0 left-0 bg-vv-gold transition-[width] duration-300" style={{ width: `${Math.max(8, progress * 100)}%` }} />
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => step(-1)}
              disabled={edges.start}
              aria-label="Previous treatments"
              className="flex size-12 items-center justify-center rounded-full text-white ring-1 ring-white/30 transition hover:bg-white hover:text-vv-ink disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-white"
            >
              <ArrowLeft aria-hidden className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              disabled={edges.end}
              aria-label="More treatments"
              className="flex size-12 items-center justify-center rounded-full text-white ring-1 ring-white/30 transition hover:bg-white hover:text-vv-ink disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-white"
            >
              <ArrowRight aria-hidden className="size-5" />
            </button>
          </div>
        </div>
      )}

      {/* The reader: slides in from the right. */}
      <dialog
        ref={dialog}
        aria-label={cur?.name ?? "Treatment"}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        className="vv-reader m-0 ml-auto h-[100dvh] max-h-[100dvh] w-full max-w-none overflow-hidden bg-transparent p-0 sm:max-w-[680px]"
      >
        {cur && open !== null && (
          <div className="flex h-full flex-col bg-vv-porcelain">
            <div className="flex items-center justify-between gap-3 border-b border-vv-line bg-vv-ink px-5 py-3 text-white sm:px-8">
              <p className="truncate text-xs font-semibold uppercase tracking-[0.2em] text-vv-gold">
                Treatment journal · {String(open + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
              </p>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="flex size-10 shrink-0 items-center justify-center rounded-full ring-1 ring-white/30 transition hover:bg-white hover:text-vv-ink"
              >
                <X aria-hidden className="size-5" />
              </button>
            </div>
            <div ref={body} className="flex-1 overflow-y-auto">
              <div key={open} className="vv-in">
                <div className="relative aspect-[16/10] bg-vv-linen">
                  <Image src={cur.photo.url} alt={cur.photo.alt} fill sizes="(min-width:640px) 680px, 100vw" className="object-cover" />
                </div>
                <div className="px-6 pb-12 pt-9 sm:px-12">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-vv-muted">
                    <Clock aria-hidden className="size-3.5" /> {minutes(cur.description)} min read · {clinic}
                  </p>
                  <h2 className="mt-3 text-[32px] font-light leading-[1.1] tracking-tight text-vv-ink sm:text-[42px]">{cur.name}</h2>
                  <span aria-hidden className="mt-6 block h-px w-16 bg-vv-gold" />
                  <div className="vv-dropcap mt-7 space-y-5 text-[17px] leading-[1.75] text-vv-text/90">
                    {paragraphs(cur.description).map((p, k) => (
                      <p key={k}>{p}</p>
                    ))}
                  </div>
                  <div className="mt-10 bg-vv-ink p-6 text-white sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-8">
                    <div>
                      <p className="text-xl font-light">
                        Is <span className="font-display italic text-vv-nude">{cur.name.toLowerCase()}</span> right for you?
                      </p>
                      <p className="mt-1 text-sm text-white/65">Every treatment starts with a consultation.</p>
                    </div>
                    <a
                      href="#appointment"
                      onClick={close}
                      className="mt-5 inline-flex min-h-12 shrink-0 items-center gap-2 bg-vv-gold px-6 text-sm font-semibold uppercase tracking-[0.14em] text-vv-ink transition hover:bg-white sm:mt-0"
                    >
                      <CalendarCheck aria-hidden className="size-4" /> Book
                    </a>
                  </div>
                </div>
              </div>
            </div>
            {items.length > 1 && (
              <div className="grid grid-cols-2 border-t border-vv-line bg-white">
                <button
                  type="button"
                  onClick={() => show((open - 1 + items.length) % items.length)}
                  className="flex min-h-14 min-w-0 items-center gap-2 border-r border-vv-line px-5 text-left text-sm font-semibold text-vv-ink transition hover:bg-vv-linen"
                >
                  <ArrowLeft aria-hidden className="size-4 shrink-0 text-vv-gold-2" />
                  <span className="truncate">{items[(open - 1 + items.length) % items.length]!.name}</span>
                </button>
                <button
                  type="button"
                  onClick={() => show((open + 1) % items.length)}
                  className="flex min-h-14 min-w-0 items-center justify-end gap-2 px-5 text-right text-sm font-semibold text-vv-ink transition hover:bg-vv-linen"
                >
                  <span className="truncate">{items[(open + 1) % items.length]!.name}</span>
                  <ArrowRight aria-hidden className="size-4 shrink-0 text-vv-gold-2" />
                </button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
