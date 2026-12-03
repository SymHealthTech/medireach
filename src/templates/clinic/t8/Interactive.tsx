"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarCheck, Clock, Pause, Play, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { articleId, minutes, paragraphs, type Article } from "@/templates/clinic/journal";
import { SERVICE_ICONS } from "@/templates/clinic/service-icons";
import type { ServiceItem } from "@/templates/clinic/t2/Interactive";

/**
 * Pearl's interactive parts: the photos in the tooth-shaped hero frame, the
 * treatments with their groups as tabs, and the treatment guides (the
 * clinic's own treatment photos with a name and a few paragraphs) as an
 * accordion of photo panels with a reader.
 */

// ------------------------------------------------------------ Tooth frame

const INTERVAL_MS = 7500;

/** Photos inside the tooth frame: each rises in from the bottom; dots and a pause button below. */
export function ToothSlides({ slides }: { slides: { src: string; alt: string }[] }) {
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
      <div className="pl-tooth absolute inset-0 bg-pl-mint">
        {slides.map((s, i) => (
          <div key={s.src} className="pl-slide absolute inset-0 overflow-hidden" data-active={i === active} data-prev={i === prev && i !== active}>
            {i < loaded && <Image src={s.src} alt={i === active ? s.alt : ""} fill priority={i === 0} sizes="(min-width:1024px) 520px, 88vw" className="object-cover" />}
          </div>
        ))}
      </div>
      {slides.length > 1 && (
        <div className="absolute -bottom-12 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 short:-bottom-9">
          <ul className="flex items-center gap-1.5">
            {slides.map((s, i) => (
              <li key={s.src}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Show photo ${i + 1} of ${slides.length}`}
                  aria-current={i === active}
                  className={cn("block h-2 rounded-full transition-all duration-500", i === active ? "w-7 bg-pl-aqua" : "w-2 bg-pl-ink/20 hover:bg-pl-ink/40")}
                />
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play photos" : "Pause photos"}
            className="flex size-7 items-center justify-center rounded-full text-pl-ink/60 transition hover:bg-pl-foam hover:text-pl-ink"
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
 * Services with the clinic's groups as tabs (a list down the side on laptops,
 * a scrolling row on phones). Every group's services stay in the page; only
 * the chosen one shows.
 */
export function TreatmentTabs({ groups }: { groups: { group: string; items: ServiceItem[] }[] }) {
  const [tab, setTab] = useState(0);
  const tabs = groups.length > 1;

  const cards = (items: ServiceItem[]) => (
    <ul className="grid gap-4 sm:grid-cols-2">
      {items.map((s, i) => {
        const Icon = SERVICE_ICONS[s.icon];
        return (
          <li key={s.name} className="pl-in" style={{ animationDelay: `${Math.min(i, 8) * 55}ms` }}>
            <article className="group flex h-full gap-4 rounded-[24px] bg-white p-5 ring-1 ring-pl-line transition duration-300 hover:-translate-y-0.5 hover:shadow-pl hover:ring-pl-aqua/40 sm:p-6">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-pl-foam text-pl-aqua-2 transition duration-300 group-hover:bg-pl-ink group-hover:text-pl-butter">
                <Icon aria-hidden className="size-6" strokeWidth={1.7} />
              </span>
              <span className="min-w-0">
                <h3 className="text-[17px] font-extrabold leading-snug text-pl-ink">{s.name}</h3>
                {s.text && <p className="mt-1.5 text-[15px] leading-relaxed text-pl-muted">{s.text}</p>}
              </span>
            </article>
          </li>
        );
      })}
    </ul>
  );

  if (!tabs) return <div className="mx-auto max-w-4xl">{cards(groups.flatMap((g) => g.items))}</div>;

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-10">
      <div role="tablist" aria-label="Treatment groups" aria-orientation="vertical" className="pl-noscroll -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 lg:flex-col lg:self-start lg:sticky lg:top-28">
        {groups.map((g, i) => (
          <button
            key={g.group}
            id={`pl-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={tab === i}
            aria-controls={`pl-panel-${i}`}
            onClick={() => setTab(i)}
            className={cn(
              "flex shrink-0 items-center justify-between gap-4 rounded-2xl px-5 py-3.5 text-left text-[15px] font-bold transition lg:py-4",
              tab === i ? "bg-pl-ink text-white shadow-pl-lg" : "bg-white text-pl-ink ring-1 ring-pl-line hover:ring-pl-aqua/50",
            )}
          >
            <span>{g.group}</span>
            <span className={cn("rounded-full px-2 py-0.5 text-xs font-extrabold", tab === i ? "bg-pl-butter text-pl-ink" : "bg-pl-foam text-pl-aqua-2")}>{g.items.length}</span>
          </button>
        ))}
      </div>
      <div>
        {groups.map((g, i) => (
          <div key={g.group} id={`pl-panel-${i}`} role="tabpanel" aria-labelledby={`pl-tab-${i}`} hidden={tab !== i}>
            {cards(g.items)}
          </div>
        ))}
      </div>
    </div>
  );
}

// ------------------------------------------------------- Treatment guides

/**
 * The clinic's treatment guides as an accordion of tall photo panels on
 * laptops (the one under the pointer opens wide), photo cards on phones.
 * "Read the guide" opens the whole text in a reader with previous / next and
 * a link of its own (#t-root-canal-treatment). The full text is in the page
 * for search engines (clamped in the panels).
 */
export function TreatmentGuides({ items, clinic }: { items: Article[]; clinic: string }) {
  const [wide, setWide] = useState(0);
  // Panels animate only once a visitor has pointed at or focused one: a resize (rotating a tablet, a
  // full-page screenshot) re-applies the laptop styles, and transitions would replay the fade-out.
  const [moved, setMoved] = useState(false);
  const pick = (i: number) => {
    setMoved(true);
    setWide(i);
  };
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);

  const show = useCallback(
    (i: number) => {
      setOpen(i);
      setWide(i);
      if (!dialog.current?.open) dialog.current?.showModal();
      body.current?.scrollTo({ top: 0 });
      window.history.replaceState(window.history.state, "", `#${articleId(items[i]!, i)}`);
    },
    [items],
  );
  const close = () => dialog.current?.close();

  // Opened from a shared link (#t-root-canal-treatment).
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
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <>
      <ol className="grid gap-5 sm:grid-cols-2 lg:flex lg:h-[540px] lg:gap-3">
        {items.map((a, i) => {
          const isWide = wide === i;
          return (
            <li
              key={`${a.name}-${i}`}
              id={articleId(a, i)}
              onMouseEnter={() => pick(i)}
              onFocus={() => pick(i)}
              className={cn(
                "min-w-0 lg:basis-0",
                moved && "transition-[flex-grow] duration-700 ease-[cubic-bezier(.2,.7,.2,1)]",
                isWide ? "lg:grow-[5]" : "lg:grow",
              )}
            >
              <article
                className="pl-card cm-reveal group relative flex h-full flex-col overflow-hidden rounded-[28px] bg-pl-ink text-white shadow-pl lg:block"
                style={{ ["--cm-delay" as string]: `${Math.min(i, 5) * 80}ms` }}
              >
                <div className="relative aspect-[16/10] shrink-0 overflow-hidden lg:absolute lg:inset-0 lg:aspect-auto">
                  <Image src={a.photo.url} alt={a.photo.alt} fill sizes="(min-width:1024px) 640px, (min-width:640px) 50vw, 100vw" className="object-cover" />
                  <span aria-hidden className={cn("absolute inset-0 hidden bg-gradient-to-t from-pl-ink via-pl-ink/55 to-pl-ink/5 transition-opacity duration-500 lg:block", !isWide && "lg:from-pl-ink/95 lg:via-pl-ink/70 lg:to-pl-ink/40")} />
                </div>
                {/* Collapsed panel on laptops: the number and the name, written upwards. */}
                <div aria-hidden className={cn("absolute inset-x-0 bottom-6 top-6 hidden flex-col items-center justify-between lg:flex",
                    moved && "transition-[opacity,visibility] duration-300",
                    isWide ? "invisible opacity-0" : "visible opacity-100 delay-200")}>
                  <span className="flex size-10 items-center justify-center rounded-full bg-pl-butter text-sm font-extrabold text-pl-ink">{pad(i + 1)}</span>
                  <span className="max-h-[380px] overflow-hidden whitespace-nowrap text-lg font-extrabold [writing-mode:vertical-rl] rotate-180">{a.name}</span>
                </div>
                <div
                  className={cn(
                    "relative flex flex-1 flex-col p-6 sm:p-7 lg:absolute lg:inset-x-0 lg:bottom-0 lg:w-[min(100%,560px)] lg:p-9",
                    moved && "lg:transition-[opacity,transform,visibility] lg:duration-500",
                    isWide ? "lg:visible lg:translate-y-0 lg:opacity-100 lg:delay-200" : "lg:pointer-events-none lg:invisible lg:translate-y-4 lg:opacity-0",
                  )}
                >
                  <p className="flex items-center gap-3 text-xs font-bold text-white/70">
                    <span className="rounded-full bg-pl-butter px-2.5 py-0.5 text-pl-ink">{pad(i + 1)}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock aria-hidden className="size-3.5" /> {minutes(a.description)} min read
                    </span>
                  </p>
                  <h3 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight sm:text-[28px]">{a.name}</h3>
                  <p className="mt-3 line-clamp-3 flex-1 text-[15px] leading-relaxed text-white/75 lg:flex-none">{paragraphs(a.description).join(" ")}</p>
                  <button
                    type="button"
                    onClick={() => show(i)}
                    tabIndex={isWide ? undefined : -1}
                    className="mt-5 inline-flex min-h-11 items-center gap-2 self-start rounded-2xl bg-white px-5 text-sm font-bold text-pl-ink transition hover:bg-pl-butter"
                  >
                    Read the guide <ArrowUpRight aria-hidden className="size-4" />
                  </button>
                </div>
                {/* Laptops: a collapsed panel opens on click too. */}
                {!isWide && <button type="button" onClick={() => pick(i)} aria-label={`Show: ${a.name}`} className="absolute inset-0 hidden lg:block" />}
              </article>
            </li>
          );
        })}
      </ol>

      {/* The reader: photo on top, the guide below. */}
      <dialog
        ref={dialog}
        aria-label={cur?.name ?? "Treatment guide"}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        className="pl-reader m-auto h-[100dvh] max-h-[100dvh] w-full max-w-none overflow-hidden bg-transparent p-0 sm:h-[min(92dvh,900px)] sm:w-[min(94vw,820px)] sm:rounded-[32px]"
      >
        {cur && open !== null && (
          <div className="flex h-full flex-col bg-white sm:rounded-[32px]">
            <div ref={body} className="flex-1 overflow-y-auto">
              <div className="relative aspect-[16/9] max-h-[44vh] w-full bg-pl-foam">
                <Image key={open} src={cur.photo.url} alt={cur.photo.alt} fill sizes="(min-width:640px) 820px, 100vw" className="pl-in object-cover" />
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-pl-ink/70 via-transparent to-transparent" />
                <p className="absolute bottom-5 left-6 rounded-full bg-pl-butter px-3 py-1 text-xs font-extrabold text-pl-ink sm:left-10">
                  Guide {pad(open + 1)} of {pad(items.length)}
                </p>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close"
                  className="absolute right-4 top-4 flex size-11 items-center justify-center rounded-2xl bg-white/95 text-pl-ink shadow-pl transition hover:bg-pl-ink hover:text-white"
                >
                  <X aria-hidden className="size-5" />
                </button>
              </div>
              <div key={open} className="pl-in px-6 pb-10 pt-7 sm:px-10">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-pl-muted">
                  <Clock aria-hidden className="size-3.5" /> {minutes(cur.description)} min read · {clinic}
                </p>
                <h2 className="mt-3 text-[30px] font-extrabold leading-[1.1] tracking-tight text-pl-ink sm:text-[40px]">{cur.name}</h2>
                <div className="pl-dropcap mt-6 space-y-5 text-[17px] leading-[1.75] text-pl-text/90">
                  {paragraphs(cur.description).map((p, k) => (
                    <p key={k}>{p}</p>
                  ))}
                </div>
                <div className="mt-9 flex flex-col gap-4 rounded-[24px] bg-pl-foam p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-lg font-extrabold text-pl-ink">Questions about your teeth?</p>
                    <p className="mt-1 text-sm text-pl-muted">Every treatment starts with a check-up and a plan you can ask about.</p>
                  </div>
                  <a
                    href="#appointment"
                    onClick={close}
                    className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-pl-ink px-6 text-sm font-bold text-white transition hover:bg-pl-aqua-2"
                  >
                    <CalendarCheck aria-hidden className="size-4" /> Book a visit
                  </a>
                </div>
              </div>
            </div>
            {items.length > 1 && (
              <div className="grid grid-cols-2 gap-2 border-t border-pl-line p-3 sm:px-6">
                <button
                  type="button"
                  onClick={() => show((open - 1 + items.length) % items.length)}
                  className="flex min-h-12 min-w-0 items-center gap-2 rounded-2xl px-4 text-left text-sm font-bold text-pl-ink transition hover:bg-pl-foam"
                >
                  <ArrowLeft aria-hidden className="size-4 shrink-0 text-pl-aqua-2" />
                  <span className="truncate">{items[(open - 1 + items.length) % items.length]!.name}</span>
                </button>
                <button
                  type="button"
                  onClick={() => show((open + 1) % items.length)}
                  className="flex min-h-12 min-w-0 items-center justify-end gap-2 rounded-2xl px-4 text-right text-sm font-bold text-pl-ink transition hover:bg-pl-foam"
                >
                  <span className="truncate">{items[(open + 1) % items.length]!.name}</span>
                  <ArrowRight aria-hidden className="size-4 shrink-0 text-pl-aqua-2" />
                </button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
