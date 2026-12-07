"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, CalendarCheck, Clock, X } from "lucide-react";
import { articleId, minutes, paragraphs, type Article } from "@/templates/clinic/journal";

/**
 * Pulsatilla's guides: the clinic's own notes (photos with a name and a few
 * paragraphs, lib/procedures.ts) as a magazine page: the first note large on
 * the left, the others as a numbered list with thumbnails. A note opens in a
 * reader that slides in from the right (full screen on phones), with
 * previous / next and a link of its own (#t-when-a-fever-or-cough-needs-a-hospital).
 * The full text of every note is in the page for search engines.
 */

const pad = (n: number) => String(n).padStart(2, "0");

export function Notes({ items, clinic }: { items: Article[]; clinic: string }) {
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
      <div className={rest.length ? "grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12" : "mx-auto max-w-3xl"}>
        {first && (
          <article id={articleId(first, 0)} className="cm-reveal cm-left pu-card group min-w-0">
            <button type="button" onClick={() => show(0)} aria-label={`Read: ${first.name}`} className="relative block aspect-[16/11] w-full overflow-hidden rounded-[30px] bg-pu-lilac-soft">
              <Image src={first.photo.url} alt={first.photo.alt} fill sizes="(min-width:1024px) 680px, 100vw" className="object-cover" />
              <span className="absolute left-4 top-4 rounded-full bg-pu-white/95 px-3.5 py-1.5 text-xs font-bold text-pu-violet shadow-pu">Note {pad(1)}</span>
            </button>
            <p className="mt-6 flex items-center gap-2 text-sm font-semibold text-pu-muted">
              <Clock aria-hidden className="size-4" /> {minutes(first.description)} min read
            </p>
            <h3 className="mt-2 text-[28px] font-bold leading-[1.15] tracking-[-0.02em] text-pu-ink sm:text-[34px]">{first.name}</h3>
            <p className="mt-3 line-clamp-3 text-[16.5px] leading-relaxed text-pu-text/75">{paragraphs(first.description).join(" ")}</p>
            <button type="button" onClick={() => show(0)} className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-pu-violet px-6 text-sm font-bold text-white transition hover:bg-pu-ink">
              <BookOpen aria-hidden className="size-4" /> Read the note
            </button>
          </article>
        )}

        {rest.length > 0 && (
          <ol className="min-w-0 divide-y divide-pu-line border-y border-pu-line">
            {rest.map((a, k) => {
              const i = k + 1;
              return (
                <li key={`${a.name}-${i}`} id={articleId(a, i)} className="cm-reveal" style={{ ["--cm-delay" as string]: `${k * 90}ms` }}>
                  {/* The whole row opens the note: the title's button stretches over it. */}
                  <article className="pu-card group relative flex items-center gap-4 rounded-[22px] px-2 py-5 transition hover:bg-pu-mist sm:gap-5 sm:px-3">
                    <span className="relative size-[84px] shrink-0 overflow-hidden rounded-[20px] bg-pu-lilac-soft sm:size-24">
                      <Image src={a.photo.url} alt={a.photo.alt} fill sizes="96px" className="object-cover" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 text-xs font-bold text-pu-muted">
                        <span className="text-pu-violet">{pad(i + 1)}</span>
                        <span aria-hidden className="size-1 rounded-full bg-pu-lilac" />
                        {minutes(a.description)} min read
                      </p>
                      <h3 className="mt-1 text-[18px] font-bold leading-snug tracking-[-0.01em] text-pu-ink sm:text-[19px]">
                        <button type="button" onClick={() => show(i)} className="text-left after:absolute after:inset-0 after:rounded-[22px] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-pu-violet">
                          {a.name}
                        </button>
                      </h3>
                      <p className="mt-1 line-clamp-2 text-[14.5px] leading-relaxed text-pu-text/65">{paragraphs(a.description).join(" ")}</p>
                    </div>
                    <ArrowUpRight aria-hidden className="hidden size-5 shrink-0 text-pu-lilac transition group-hover:text-pu-violet sm:block" />
                  </article>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      <dialog
        ref={dialog}
        aria-label={cur?.name ?? "Note from the clinic"}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        className="pu-drawer my-0 ml-auto mr-0 h-[100dvh] max-h-[100dvh] w-full max-w-[min(100vw,680px)] overflow-hidden bg-transparent p-0"
      >
        {cur && open !== null && (
          <div className="flex h-full flex-col bg-pu-white sm:rounded-l-[30px]">
            <div className="flex items-center justify-between gap-3 border-b border-pu-line px-5 py-3 sm:px-7">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-pu-violet">
                Note {open + 1} of {items.length}
              </p>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="flex size-11 items-center justify-center rounded-full bg-pu-mist text-pu-ink transition hover:bg-pu-violet hover:text-white"
              >
                <X aria-hidden className="size-5" />
              </button>
            </div>
            <div ref={body} className="flex-1 overflow-y-auto">
              <div key={open} className="pu-in px-5 pb-10 pt-6 sm:px-9">
                <div className="relative aspect-[16/9] overflow-hidden rounded-[24px] bg-pu-lilac-soft">
                  <Image src={cur.photo.url} alt={cur.photo.alt} fill sizes="(min-width:680px) 620px, 100vw" className="object-cover" />
                </div>
                <p className="mt-7 flex items-center gap-2 text-sm font-semibold text-pu-muted">
                  <Clock aria-hidden className="size-4" /> {minutes(cur.description)} min read · {clinic}
                </p>
                <h2 className="mt-2 text-[30px] font-bold leading-[1.12] tracking-[-0.02em] text-pu-ink sm:text-[38px]">{cur.name}</h2>
                <div className="pu-dropcap mt-6 space-y-5 text-[17px] leading-[1.8] text-pu-text/90">
                  {paragraphs(cur.description).map((p, k) => (
                    <p key={k}>{p}</p>
                  ))}
                </div>
                <div className="mt-10 flex flex-col gap-4 rounded-[24px] bg-pu-lilac-soft p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
                  <div>
                    <p className="text-lg font-bold text-pu-ink">Questions about this?</p>
                    <p className="mt-1 text-sm text-pu-muted">Ask at your consultation; the doctor will explain what suits you.</p>
                  </div>
                  <a
                    href="#appointment"
                    onClick={close}
                    className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-pu-violet px-6 text-sm font-bold text-white transition hover:bg-pu-ink"
                  >
                    <CalendarCheck aria-hidden className="size-4" /> Book a consultation
                  </a>
                </div>
              </div>
            </div>
            {items.length > 1 && (
              <div className="grid grid-cols-2 gap-2 border-t border-pu-line bg-pu-mist p-3 sm:px-5">
                <button
                  type="button"
                  onClick={() => show((open - 1 + items.length) % items.length)}
                  className="flex min-h-12 min-w-0 items-center gap-2 rounded-full px-4 text-left text-sm font-semibold text-pu-ink transition hover:bg-pu-white"
                >
                  <ArrowLeft aria-hidden className="size-4 shrink-0" />
                  <span className="truncate">{items[(open - 1 + items.length) % items.length]!.name}</span>
                </button>
                <button
                  type="button"
                  onClick={() => show((open + 1) % items.length)}
                  className="flex min-h-12 min-w-0 items-center justify-end gap-2 rounded-full px-4 text-right text-sm font-semibold text-pu-ink transition hover:bg-pu-white"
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
