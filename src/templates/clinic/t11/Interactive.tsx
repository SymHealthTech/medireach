"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, CalendarCheck, Clock, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { articleId, minutes, paragraphs, type Article } from "@/templates/clinic/journal";

/**
 * Arnica's guides: the clinic's own notes (treatment photos with a name and a
 * few paragraphs, lib/procedures.ts) as a notebook: the first note large,
 * the rest as remedy-label cards (a swipeable row on phones), and a reader
 * with previous / next and a link of its own (#t-allergies-and-the-change-of-seasons).
 * The full text of every note is in the page for search engines (clamped in
 * the cards).
 */

const pad = (n: number) => String(n).padStart(2, "0");

/** Soft card colours, in turn. */
const TONE = ["bg-ar-paper", "bg-ar-sage-soft", "bg-ar-arnica-soft", "bg-ar-lavender-soft"];

export function Notebook({ items, clinic }: { items: Article[]; clinic: string }) {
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

  const [first, ...rest] = items;
  const cur = open !== null ? items[open] : undefined;

  return (
    <>
      {first && (
        <article id={articleId(first, 0)} className="cm-reveal ar-card group grid overflow-hidden rounded-[30px] bg-ar-paper shadow-ar ring-1 ring-ar-line lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <button type="button" onClick={() => show(0)} aria-label={`Read: ${first.name}`} className="relative aspect-[16/10] overflow-hidden bg-ar-sage-soft lg:aspect-auto lg:min-h-[420px]">
            <Image src={first.photo.url} alt={first.photo.alt} fill sizes="(min-width:1024px) 680px, 100vw" className="object-cover" />
            <span className="absolute left-4 top-4 rounded-full bg-ar-paper/95 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-ar-moss">Featured note</span>
          </button>
          <div className="flex flex-col justify-center p-6 sm:p-10">
            <p className="flex items-center gap-3 text-sm font-semibold text-ar-muted">
              <span className="font-display text-2xl font-medium text-ar-amber">No. {pad(1)}</span>
              <span aria-hidden className="h-px flex-1 bg-ar-line" />
              <span className="inline-flex items-center gap-1.5">
                <Clock aria-hidden className="size-4" /> {minutes(first.description)} min read
              </span>
            </p>
            <h3 className="mt-5 font-display text-[28px] font-medium leading-[1.15] text-ar-ink sm:text-[36px]">{first.name}</h3>
            <p className="mt-4 line-clamp-4 text-[16px] leading-relaxed text-ar-text/75">{paragraphs(first.description).join(" ")}</p>
            <button
              type="button"
              onClick={() => show(0)}
              className="mt-7 inline-flex min-h-12 items-center gap-2 self-start rounded-full bg-ar-moss px-6 text-sm font-bold text-white transition hover:bg-ar-ink"
            >
              <BookOpen aria-hidden className="size-4" /> Read the note
            </button>
          </div>
        </article>
      )}

      {rest.length > 0 && (
        <ol
          className={cn(
            "ar-noscroll -mx-4 mt-6 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:overflow-visible sm:px-0 sm:pb-0",
            rest.length >= 4 ? "sm:grid-cols-2 lg:grid-cols-4" : rest.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2",
          )}
        >
          {rest.map((a, k) => {
            const i = k + 1;
            return (
              <li key={`${a.name}-${i}`} id={articleId(a, i)} className="cm-reveal w-[78%] shrink-0 snap-start sm:w-auto" style={{ ["--cm-delay" as string]: `${(k % 4) * 90}ms` }}>
                <article className={cn("ar-card group flex h-full flex-col overflow-hidden rounded-[26px] ring-1 ring-ar-line", TONE[i % TONE.length])}>
                  <button type="button" onClick={() => show(i)} aria-label={`Read: ${a.name}`} className="relative aspect-[4/3] overflow-hidden bg-ar-sage-soft">
                    <Image src={a.photo.url} alt={a.photo.alt} fill sizes="(min-width:1024px) 290px, (min-width:640px) 45vw, 78vw" className="object-cover" />
                  </button>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="flex items-center justify-between text-xs font-semibold text-ar-muted">
                      <span className="font-display text-lg font-medium text-ar-amber">No. {pad(i + 1)}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock aria-hidden className="size-3.5" /> {minutes(a.description)} min
                      </span>
                    </p>
                    <h3 className="mt-2 font-display text-[21px] font-medium leading-snug text-ar-ink">{a.name}</h3>
                    <p className="mt-2 line-clamp-3 flex-1 text-[15px] leading-relaxed text-ar-text/70">{paragraphs(a.description).join(" ")}</p>
                    <button type="button" onClick={() => show(i)} className="mt-4 inline-flex items-center gap-1.5 self-start text-sm font-bold text-ar-moss hover:text-ar-ink">
                      Read the note <ArrowUpRight aria-hidden className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      )}

      <dialog
        ref={dialog}
        aria-label={cur?.name ?? "Note from the clinic"}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        className="ar-reader m-auto h-[100dvh] max-h-[100dvh] w-full max-w-none overflow-hidden bg-transparent p-0 sm:h-[min(92dvh,900px)] sm:w-[min(94vw,820px)] sm:rounded-[30px]"
      >
        {cur && open !== null && (
          <div className="flex h-full flex-col bg-ar-linen sm:rounded-[30px]">
            <div ref={body} className="flex-1 overflow-y-auto">
              <div className="relative aspect-[16/9] max-h-[40vh] w-full overflow-hidden bg-ar-sage-soft">
                <Image key={open} src={cur.photo.url} alt={cur.photo.alt} fill sizes="(min-width:640px) 820px, 100vw" className="ar-in object-cover" />
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close"
                  className="absolute right-3 top-3 flex size-11 items-center justify-center rounded-full bg-ar-paper text-ar-ink shadow-ar transition hover:bg-ar-moss hover:text-white"
                >
                  <X aria-hidden className="size-5" />
                </button>
              </div>
              <div key={open} className="ar-in mx-auto max-w-[640px] px-6 pb-10 pt-8 sm:px-8">
                <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.14em] text-ar-muted">
                  <span className="text-ar-amber">
                    Note {open + 1} of {items.length}
                  </span>
                  <span aria-hidden className="size-1 rounded-full bg-ar-sage" />
                  <span className="inline-flex items-center gap-1 normal-case tracking-normal">
                    <Clock aria-hidden className="size-3.5" /> {minutes(cur.description)} min read · {clinic}
                  </span>
                </p>
                <h2 className="mt-4 font-display text-[30px] font-medium leading-[1.12] text-ar-ink sm:text-[40px]">{cur.name}</h2>
                <div className="ar-dropcap mt-7 space-y-5 text-[17px] leading-[1.8] text-ar-text/90">
                  {paragraphs(cur.description).map((p, k) => (
                    <p key={k}>{p}</p>
                  ))}
                </div>
                <div className="ar-label mt-10 flex flex-col gap-4 p-7 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-display text-xl font-medium text-ar-ink">Questions about this?</p>
                    <p className="mt-1 text-sm text-ar-muted">Ask at your consultation; the doctor will explain what suits you.</p>
                  </div>
                  <a
                    href="#appointment"
                    onClick={close}
                    className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-ar-moss px-6 text-sm font-bold text-white transition hover:bg-ar-ink"
                  >
                    <CalendarCheck aria-hidden className="size-4" /> Book a consultation
                  </a>
                </div>
              </div>
            </div>
            {items.length > 1 && (
              <div className="grid grid-cols-2 gap-2 border-t border-ar-line bg-ar-paper p-3 sm:px-5">
                <button
                  type="button"
                  onClick={() => show((open - 1 + items.length) % items.length)}
                  className="flex min-h-12 min-w-0 items-center gap-2 rounded-full px-4 text-left text-sm font-semibold text-ar-ink transition hover:bg-ar-sage-soft"
                >
                  <ArrowLeft aria-hidden className="size-4 shrink-0" />
                  <span className="truncate">{items[(open - 1 + items.length) % items.length]!.name}</span>
                </button>
                <button
                  type="button"
                  onClick={() => show((open + 1) % items.length)}
                  className="flex min-h-12 min-w-0 items-center justify-end gap-2 rounded-full px-4 text-right text-sm font-semibold text-ar-ink transition hover:bg-ar-sage-soft"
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
