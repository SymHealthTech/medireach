"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, CalendarCheck, Clock, Pause, Play, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { articleId, minutes, paragraphs, type Article } from "@/templates/clinic/journal";

/**
 * Sorbet's interactive parts: the photos inside the hero blob, and the
 * treatment guides as cards that stack up as you scroll, with a reader.
 */

const pad = (n: number) => String(n).padStart(2, "0");

// ------------------------------------------------------------- Hero photos

const INTERVAL_MS = 7500;

export function BlobSlides({ slides }: { slides: { src: string; alt: string }[] }) {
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
      <div className="sb-blob absolute inset-0 overflow-hidden bg-sb-lilac-soft">
        {slides.map((s, i) => (
          <div key={s.src} className="sb-slide absolute inset-0" data-active={i === active} data-prev={i === prev && i !== active}>
            {i < loaded && <Image src={s.src} alt={i === active ? s.alt : ""} fill priority={i === 0} sizes="(min-width:1024px) 540px, 90vw" className="object-cover" />}
          </div>
        ))}
      </div>
      {slides.length > 1 && (
        <div className="absolute -bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-white px-2.5 py-2 shadow-sb">
          {slides.map((s, i) => (
            <button
              key={s.src}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show photo ${i + 1} of ${slides.length}`}
              aria-current={i === active}
              className={cn("block size-3 rounded-full transition-all duration-500", i === active ? "w-7 bg-sb-lilac" : "bg-sb-plum/15 hover:bg-sb-plum/30")}
            />
          ))}
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play photos" : "Pause photos"}
            className="ml-1 flex size-6 items-center justify-center rounded-full text-sb-plum/60 hover:text-sb-plum"
          >
            {paused ? <Play aria-hidden className="size-3" fill="currentColor" /> : <Pause aria-hidden className="size-3" fill="currentColor" />}
          </button>
        </div>
      )}
    </>
  );
}

// -------------------------------------------------------- Treatment guides

/** Card colours, in turn. */
const CARD = ["bg-sb-peach-soft", "bg-sb-mint-soft", "bg-sb-sky-soft", "bg-sb-lemon-soft", "bg-sb-lilac-soft"];
const CHIP = ["bg-sb-peach", "bg-sb-mint", "bg-sb-sky", "bg-sb-lemon", "bg-sb-lilac text-white"];

/**
 * The clinic's treatment guides as big pastel cards that stick and stack on
 * top of each other as the page scrolls (laptops); a simple list on phones.
 * "Read the guide" opens the whole text in a reader with previous / next and
 * a link of its own (#t-fluoride-varnish-and-sealants). The full text is in the
 * page for search engines (clamped in the cards).
 */
export function GuideStack({ items, clinic }: { items: Article[]; clinic: string }) {
  const [open, setOpen] = useState<number | null>(null);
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
      <ol className="space-y-6 lg:space-y-10">
        {items.map((a, i) => (
          <li key={`${a.name}-${i}`} id={articleId(a, i)} className="lg:sticky" style={{ top: `${104 + i * 22}px` }}>
            <article
              className={cn(
                "sb-card grid overflow-hidden rounded-[36px] p-3 shadow-sb ring-1 ring-sb-plum/5 sm:p-4 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-2 lg:min-h-[420px]",
                CARD[i % CARD.length],
              )}
            >
              <button type="button" onClick={() => show(i)} className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-white md:aspect-auto md:min-h-[300px]" aria-label={`Read: ${a.name}`}>
                <Image src={a.photo.url} alt={a.photo.alt} fill sizes="(min-width:1024px) 520px, (min-width:768px) 45vw, 92vw" className="object-cover" />
              </button>
              <div className="flex flex-col justify-center p-5 sm:p-8 lg:p-10">
                <p className="flex items-center gap-3 text-sm font-bold text-sb-plum/70">
                  <span className={cn("flex size-9 items-center justify-center rounded-full text-sm font-extrabold text-sb-plum", CHIP[i % CHIP.length])}>{pad(i + 1)}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock aria-hidden className="size-4" /> {minutes(a.description)} min read
                  </span>
                </p>
                <h3 className="mt-4 text-[26px] font-extrabold leading-tight tracking-tight text-sb-plum sm:text-[32px]">{a.name}</h3>
                <p className="mt-3 line-clamp-3 text-[16px] leading-relaxed text-sb-text/75">{paragraphs(a.description).join(" ")}</p>
                <button
                  type="button"
                  onClick={() => show(i)}
                  className="mt-6 inline-flex min-h-12 items-center gap-2 self-start rounded-full bg-sb-plum px-6 text-sm font-bold text-white shadow-[0_4px_0_rgb(43_34_81/0.25)] transition hover:-translate-y-0.5 hover:bg-sb-violet"
                >
                  <BookOpen aria-hidden className="size-4" /> Read the guide
                </button>
              </div>
            </article>
          </li>
        ))}
      </ol>

      <dialog
        ref={dialog}
        aria-label={cur?.name ?? "Treatment guide"}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        className="sb-reader m-auto h-[100dvh] max-h-[100dvh] w-full max-w-none overflow-hidden bg-transparent p-0 sm:h-[min(92dvh,900px)] sm:w-[min(94vw,840px)] sm:rounded-[36px]"
      >
        {cur && open !== null && (
          <div className={cn("flex h-full flex-col sm:rounded-[36px]", CARD[open % CARD.length])}>
            <div ref={body} className="flex-1 overflow-y-auto p-3 sm:p-4">
              <div className="relative aspect-[16/9] max-h-[42vh] w-full overflow-hidden rounded-[28px] bg-white">
                <Image key={open} src={cur.photo.url} alt={cur.photo.alt} fill sizes="(min-width:640px) 820px, 100vw" className="sb-in object-cover" />
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close"
                  className="absolute right-3 top-3 flex size-11 items-center justify-center rounded-full bg-white text-sb-plum shadow-sb transition hover:bg-sb-plum hover:text-white"
                >
                  <X aria-hidden className="size-5" />
                </button>
                <span className={cn("sb-sticker absolute bottom-4 left-4 rounded-full px-3.5 py-1.5 text-xs font-extrabold text-sb-plum shadow-sb", CHIP[open % CHIP.length])}>
                  Guide {open + 1} of {items.length}
                </span>
              </div>
              <div key={open} className="sb-in mx-1 mt-3 rounded-[28px] bg-white px-6 pb-9 pt-7 sm:px-10">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-sb-muted">
                  <Clock aria-hidden className="size-3.5" /> {minutes(cur.description)} min read · {clinic}
                </p>
                <h2 className="mt-3 text-[30px] font-extrabold leading-[1.1] tracking-tight text-sb-plum sm:text-[38px]">{cur.name}</h2>
                <div className="sb-dropcap mt-6 space-y-5 text-[17px] leading-[1.75] text-sb-text/90">
                  {paragraphs(cur.description).map((p, k) => (
                    <p key={k}>{p}</p>
                  ))}
                </div>
                <div className="mt-9 flex flex-col gap-4 rounded-[24px] bg-sb-lilac-soft p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-lg font-extrabold text-sb-plum">Have a question about this?</p>
                    <p className="mt-1 text-sm text-sb-muted">Ask at a check-up; the dentist will explain what suits you or your child.</p>
                  </div>
                  <a
                    href="#appointment"
                    onClick={close}
                    className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-sb-plum px-6 text-sm font-bold text-white transition hover:bg-sb-violet"
                  >
                    <CalendarCheck aria-hidden className="size-4" /> Book a visit
                  </a>
                </div>
              </div>
            </div>
            {items.length > 1 && (
              <div className="grid grid-cols-2 gap-2 p-3 pt-0 sm:px-5 sm:pb-4">
                <button
                  type="button"
                  onClick={() => show((open - 1 + items.length) % items.length)}
                  className="flex min-h-12 min-w-0 items-center gap-2 rounded-full bg-white px-4 text-left text-sm font-bold text-sb-plum transition hover:bg-sb-plum hover:text-white"
                >
                  <ArrowLeft aria-hidden className="size-4 shrink-0" />
                  <span className="truncate">{items[(open - 1 + items.length) % items.length]!.name}</span>
                </button>
                <button
                  type="button"
                  onClick={() => show((open + 1) % items.length)}
                  className="flex min-h-12 min-w-0 items-center justify-end gap-2 rounded-full bg-white px-4 text-right text-sm font-bold text-sb-plum transition hover:bg-sb-plum hover:text-white"
                >
                  <span className="truncate">{items[(open + 1) % items.length]!.name}</span>
                  <ArrowRight aria-hidden className="size-4 shrink-0" />
                </button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
