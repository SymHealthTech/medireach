"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarCheck, Clock, Pause, Play, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { articleId, minutes, paragraphs, type Article } from "@/templates/clinic/journal";
import { SERVICE_ICONS } from "@/templates/clinic/service-icons";
import type { ServiceItem } from "@/templates/clinic/t2/Interactive";

/**
 * Frost's interactive parts: the hero photos (each wipes in from the left),
 * treatments with filter chips, and the treatment guides as a carousel with a
 * reader.
 */

const pad = (n: number) => String(n).padStart(2, "0");

// ------------------------------------------------------------- Hero photos

const INTERVAL_MS = 7500;

export function HeroFrames({ slides }: { slides: { src: string; alt: string }[] }) {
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
        <div key={s.src} className="fr-slide absolute inset-0 overflow-hidden" data-active={i === active} data-prev={i === prev && i !== active}>
          {i < loaded && <Image src={s.src} alt={i === active ? s.alt : ""} fill priority={i === 0} sizes="(min-width:1024px) 55vw, 100vw" className="object-cover" />}
        </div>
      ))}
      {slides.length > 1 && (
        <div className="absolute right-4 top-4 z-10 flex items-center gap-1 rounded-md bg-fr-ink/70 p-1 backdrop-blur-md">
          {slides.map((s, i) => (
            <button
              key={s.src}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show photo ${i + 1} of ${slides.length}`}
              aria-current={i === active}
              className={cn("min-w-8 rounded px-1.5 py-1 text-[11px] font-bold tabular-nums transition", i === active ? "bg-fr-mint text-fr-ink" : "text-white/70 hover:text-white")}
            >
              {pad(i + 1)}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play photos" : "Pause photos"}
            className="flex size-7 items-center justify-center rounded text-white/80 hover:text-white"
          >
            {paused ? <Play aria-hidden className="size-3" fill="currentColor" /> : <Pause aria-hidden className="size-3" fill="currentColor" />}
          </button>
        </div>
      )}
    </>
  );
}

// ------------------------------------------------------------- Treatments

/**
 * Every service as a numbered tile with its group as a tag; chips (All and
 * each group) filter the tiles. All tiles stay in the page.
 */
export function TreatmentFilter({ groups }: { groups: { group: string; items: ServiceItem[] }[] }) {
  const [filter, setFilter] = useState<string | null>(null);
  const all = groups.flatMap((g) => g.items.map((it) => ({ ...it, group: g.group })));
  const chips = groups.length > 1;

  return (
    <div>
      {chips && (
        <div role="group" aria-label="Show treatments" className="fr-noscroll -mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {[{ group: null as string | null, n: all.length }, ...groups.map((g) => ({ group: g.group as string | null, n: g.items.length }))].map((c) => (
            <button
              key={c.group ?? "all"}
              type="button"
              aria-pressed={filter === c.group}
              onClick={() => setFilter(c.group)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-md px-4 py-2.5 text-sm font-bold transition",
                filter === c.group ? "bg-fr-ink text-white" : "bg-white text-fr-ink ring-1 ring-fr-line hover:ring-fr-ink",
              )}
            >
              {c.group ?? "All treatments"}
              <span className={cn("text-xs tabular-nums", filter === c.group ? "text-fr-mint" : "text-fr-muted")}>{c.n}</span>
            </button>
          ))}
        </div>
      )}
      <ul key={filter ?? "all"} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {all.map((s, i) => {
          const Icon = SERVICE_ICONS[s.icon];
          const shown = filter === null || s.group === filter;
          return (
            <li key={`${s.group}-${s.name}`} hidden={!shown} className="fr-in" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
              <article className="group flex h-full flex-col rounded-xl bg-white p-6 ring-1 ring-fr-line transition duration-300 hover:-translate-y-0.5 hover:shadow-fr hover:ring-fr-ink/30 sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex size-10 items-center justify-center rounded-md bg-fr-mint-soft text-fr-mint-2 transition-colors duration-300 group-hover:bg-fr-ink group-hover:text-fr-mint">
                    <Icon aria-hidden className="size-5" strokeWidth={1.8} />
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-fr-muted">{s.group}</span>
                </div>
                <h3 className="mt-5 text-lg font-bold leading-snug text-fr-ink">{s.name}</h3>
                {s.text && <p className="mt-2 flex-1 text-[15px] leading-relaxed text-fr-muted">{s.text}</p>}
              </article>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// -------------------------------------------------------- Treatment guides

/**
 * The clinic's treatment guides as a carousel of cards (scroll, swipe or the
 * arrows; a bar shows where you are). "Read the guide" opens the whole text
 * in a reader (photo beside the text on laptops) with previous / next and a
 * link of its own (#t-dental-implants). The full text is in the page for
 * search engines (clamped in the cards).
 */
export function GuideCarousel({ items, clinic }: { items: Article[]; clinic: string }) {
  const track = useRef<HTMLOListElement>(null);
  const [progress, setProgress] = useState(0);
  const [overflow, setOverflow] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = track.current;
    if (!t) return;
    const update = () => {
      const max = t.scrollWidth - t.clientWidth;
      setOverflow(max > 4);
      setProgress(max > 0 ? t.scrollLeft / max : 0);
    };
    update();
    t.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      t.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const step = (dir: 1 | -1) => {
    const t = track.current;
    const card = t?.querySelector("li");
    if (t && card) t.scrollBy({ left: dir * (card.getBoundingClientRect().width + 20), behavior: "smooth" });
  };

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

  // Opened from a shared link (#t-dental-implants).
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
      if (window.location.hash.startsWith("#t-")) window.history.replaceState(window.history.state, "", "#guides");
    };
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, []);

  const cur = open !== null ? items[open] : undefined;

  return (
    <>
      <ol ref={track} className="fr-noscroll -mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-4 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
        {items.map((a, i) => (
          <li
            key={`${a.name}-${i}`}
            id={articleId(a, i)}
            className="cm-reveal w-[84%] shrink-0 snap-start sm:w-[46%] lg:w-[calc((100%-40px)/3)]"
            style={{ ["--cm-delay" as string]: `${Math.min(i, 3) * 90}ms` }}
          >
            <article className="fr-card group flex h-full flex-col overflow-hidden rounded-xl bg-white ring-1 ring-fr-line transition hover:shadow-fr-lg">
              <button type="button" onClick={() => show(i)} className="relative aspect-[4/3] overflow-hidden bg-fr-ice" aria-label={`Read: ${a.name}`}>
                <Image src={a.photo.url} alt={a.photo.alt} fill sizes="(min-width:1024px) 400px, (min-width:640px) 46vw, 84vw" className="object-cover" />
                <span className="absolute left-4 top-4 rounded bg-fr-ink/85 px-2 py-1 text-[11px] font-bold tabular-nums text-fr-mint backdrop-blur">{pad(i + 1)}</span>
              </button>
              <div className="flex flex-1 flex-col p-6">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-fr-muted">
                  <Clock aria-hidden className="size-3.5" /> {minutes(a.description)} min read
                </p>
                <h3 className="mt-2.5 text-xl font-bold leading-snug tracking-tight text-fr-ink">{a.name}</h3>
                <p className="mt-2 line-clamp-3 flex-1 text-[15px] leading-relaxed text-fr-muted">{paragraphs(a.description).join(" ")}</p>
                <button
                  type="button"
                  onClick={() => show(i)}
                  className="mt-5 inline-flex items-center gap-1.5 self-start border-b-2 border-fr-mint pb-0.5 text-sm font-bold text-fr-ink transition group-hover:gap-2.5"
                >
                  Read the guide <ArrowUpRight aria-hidden className="size-4" />
                </button>
              </div>
            </article>
          </li>
        ))}
      </ol>

      {overflow && (
        <div className="mt-8 flex items-center gap-5">
          <div className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-fr-line">
            <span className="absolute inset-y-0 left-0 rounded-full bg-fr-ink transition-[width] duration-200" style={{ width: `${Math.max(12, progress * 100)}%` }} />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous guides"
              className="flex size-11 items-center justify-center rounded-md bg-white text-fr-ink ring-1 ring-fr-line transition hover:bg-fr-ink hover:text-fr-mint"
            >
              <ArrowLeft aria-hidden className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next guides"
              className="flex size-11 items-center justify-center rounded-md bg-fr-ink text-fr-mint transition hover:bg-fr-mint hover:text-fr-ink"
            >
              <ArrowRight aria-hidden className="size-5" />
            </button>
          </div>
        </div>
      )}

      {/* The reader: photo beside the guide on laptops, above it on phones. */}
      <dialog
        ref={dialog}
        aria-label={cur?.name ?? "Treatment guide"}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        className="fr-reader m-auto h-[100dvh] max-h-[100dvh] w-full max-w-none overflow-hidden bg-transparent p-0 sm:h-[min(90dvh,860px)] sm:w-[min(94vw,1100px)] sm:rounded-xl"
      >
        {cur && open !== null && (
          <div className="flex h-full flex-col bg-white sm:rounded-xl lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <div className="relative h-[30vh] shrink-0 bg-fr-ice sm:h-[36vh] lg:h-full">
              <Image key={open} src={cur.photo.url} alt={cur.photo.alt} fill sizes="(min-width:1024px) 500px, 100vw" className="fr-in object-cover" />
              <span className="absolute bottom-4 left-4 rounded bg-fr-ink/85 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-fr-mint backdrop-blur">
                Guide {pad(open + 1)} / {pad(items.length)}
              </span>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="absolute right-4 top-4 flex size-11 items-center justify-center rounded-md bg-white text-fr-ink shadow-fr transition hover:bg-fr-ink hover:text-fr-mint lg:hidden"
              >
                <X aria-hidden className="size-5" />
              </button>
            </div>
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="hidden items-center justify-between border-b border-fr-line px-10 py-4 lg:flex">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-fr-muted">{clinic}</p>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close"
                  className="flex size-10 items-center justify-center rounded-md text-fr-ink ring-1 ring-fr-line transition hover:bg-fr-ink hover:text-fr-mint"
                >
                  <X aria-hidden className="size-5" />
                </button>
              </div>
              <div ref={body} className="flex-1 overflow-y-auto">
                <div key={open} className="fr-in px-6 pb-10 pt-7 sm:px-10">
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-fr-mint-2">
                    <Clock aria-hidden className="size-3.5" /> {minutes(cur.description)} min read
                  </p>
                  <h2 className="mt-3 text-[30px] font-bold leading-[1.1] tracking-tight text-fr-ink sm:text-[38px]">{cur.name}</h2>
                  <div className="fr-dropcap mt-6 space-y-5 text-[17px] leading-[1.75] text-fr-text/90">
                    {paragraphs(cur.description).map((p, k) => (
                      <p key={k}>{p}</p>
                    ))}
                  </div>
                  <div className="mt-9 flex flex-col gap-4 rounded-xl bg-fr-ink p-6 text-white sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-lg font-bold">Is this right for you?</p>
                      <p className="mt-1 text-sm text-white/65">Every treatment starts with an examination and a written plan.</p>
                    </div>
                    <a
                      href="#appointment"
                      onClick={close}
                      className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-md bg-fr-mint px-6 text-sm font-bold text-fr-ink transition hover:bg-white"
                    >
                      <CalendarCheck aria-hidden className="size-4" /> Book a visit
                    </a>
                  </div>
                </div>
              </div>
              {items.length > 1 && (
                <div className="grid grid-cols-2 border-t border-fr-line">
                  <button
                    type="button"
                    onClick={() => show((open - 1 + items.length) % items.length)}
                    className="flex min-h-14 min-w-0 items-center gap-2 border-r border-fr-line px-5 text-left text-sm font-bold text-fr-ink transition hover:bg-fr-frost"
                  >
                    <ArrowLeft aria-hidden className="size-4 shrink-0 text-fr-mint-2" />
                    <span className="truncate">{items[(open - 1 + items.length) % items.length]!.name}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => show((open + 1) % items.length)}
                    className="flex min-h-14 min-w-0 items-center justify-end gap-2 px-5 text-right text-sm font-bold text-fr-ink transition hover:bg-fr-frost"
                  >
                    <span className="truncate">{items[(open + 1) % items.length]!.name}</span>
                    <ArrowRight aria-hidden className="size-4 shrink-0 text-fr-mint-2" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
