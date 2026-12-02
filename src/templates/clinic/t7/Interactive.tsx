"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarCheck, Clock, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { articleId, minutes, paragraphs, type Article } from "@/templates/clinic/journal";

/**
 * Aura's treatment notes: a list of the clinic's treatment articles beside a
 * large photo that follows the article under the pointer (laptops), opened
 * in a split-screen reader (photo on one side, text on the other) with
 * previous / next and a link of its own (#t-chemical-peels). The full text
 * is in the page for search engines (clamped in the list).
 */
export function TreatmentNotes({ items, clinic }: { items: Article[]; clinic: string }) {
  const [hover, setHover] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);

  const show = useCallback(
    (i: number) => {
      setOpen(i);
      setHover(i);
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

  const cur = open !== null ? items[open] : undefined;
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14">
      {/* The photo of the article under the pointer (laptops). */}
      <div className="relative hidden lg:block">
        <div className="sticky top-28 aspect-[4/5] overflow-hidden rounded-[40px] bg-au-sand shadow-au-lg">
          {items.map((a, i) => (
            <Image
              key={`${a.photo.url}-${i}`}
              src={a.photo.url}
              alt={i === hover ? a.photo.alt : ""}
              fill
              sizes="(min-width:1024px) 520px, 1px"
              className={cn("object-cover transition-[opacity,transform] duration-700", i === hover ? "scale-100 opacity-100" : "scale-105 opacity-0")}
            />
          ))}
          <span className="absolute bottom-5 left-5 rounded-full bg-white/90 px-4 py-2 text-sm font-bold text-au-olive backdrop-blur">
            {pad(hover + 1)} · {items[hover]?.name}
          </span>
        </div>
      </div>

      <ol className="space-y-4">
        {items.map((a, i) => (
          <li key={`${a.name}-${i}`} id={articleId(a, i)} className="cm-reveal" style={{ ["--cm-delay" as string]: `${Math.min(i, 5) * 70}ms` }}>
            <article
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              className={cn(
                "au-card group grid grid-cols-[96px_minmax(0,1fr)] gap-5 rounded-[28px] bg-white p-4 ring-1 transition duration-300 sm:grid-cols-[128px_minmax(0,1fr)] sm:p-5 lg:grid-cols-1",
                hover === i ? "shadow-au-lg ring-au-clay/40" : "ring-au-line",
              )}
            >
              <button type="button" onClick={() => show(i)} className="relative aspect-square overflow-hidden rounded-[20px] lg:hidden" aria-label={`Read: ${a.name}`}>
                <Image src={a.photo.url} alt={a.photo.alt} fill sizes="128px" className="object-cover" />
              </button>
              <div className="min-w-0">
                <p className="flex items-center gap-3 text-xs font-bold text-au-muted">
                  <span className="rounded-full bg-au-peach px-2.5 py-0.5 text-au-clay-2">{pad(i + 1)}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock aria-hidden className="size-3.5" /> {minutes(a.description)} min read
                  </span>
                </p>
                <h3 className="mt-2.5 text-xl font-extrabold leading-snug tracking-tight text-au-olive sm:text-2xl">{a.name}</h3>
                <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-au-muted">{paragraphs(a.description).join(" ")}</p>
                <button type="button" onClick={() => show(i)} className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-au-clay transition group-hover:gap-2.5">
                  Read the note <ArrowUpRight aria-hidden className="size-4" />
                </button>
              </div>
            </article>
          </li>
        ))}
      </ol>

      {/* The reader: photo on one side, the note on the other. */}
      <dialog
        ref={dialog}
        aria-label={cur?.name ?? "Treatment"}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        className="au-reader m-auto h-[100dvh] max-h-[100dvh] w-full max-w-none overflow-hidden bg-transparent p-0 sm:h-[min(92dvh,860px)] sm:w-[min(94vw,1120px)] sm:rounded-[36px]"
      >
        {cur && open !== null && (
          <div className="flex h-full flex-col bg-au-cream sm:rounded-[36px] lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <div className="relative h-[32vh] shrink-0 bg-au-sand sm:h-[38vh] lg:h-full">
              <Image key={open} src={cur.photo.url} alt={cur.photo.alt} fill sizes="(min-width:1024px) 520px, 100vw" className="au-in object-cover" />
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="absolute right-4 top-4 flex size-11 items-center justify-center rounded-full bg-white/95 text-au-olive shadow-au transition hover:bg-au-olive hover:text-white lg:hidden"
              >
                <X aria-hidden className="size-5" />
              </button>
            </div>
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="hidden items-center justify-between gap-3 px-10 pb-2 pt-8 lg:flex">
                <p className="rounded-full bg-au-peach px-3 py-1 text-xs font-bold text-au-clay-2">
                  Treatment note {pad(open + 1)} of {pad(items.length)}
                </p>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close"
                  className="flex size-11 items-center justify-center rounded-full bg-white text-au-olive ring-1 ring-au-line transition hover:bg-au-olive hover:text-white"
                >
                  <X aria-hidden className="size-5" />
                </button>
              </div>
              <div ref={body} className="flex-1 overflow-y-auto">
                <div key={open} className="au-in px-6 pb-10 pt-7 sm:px-10 lg:pt-4">
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-au-muted">
                    <Clock aria-hidden className="size-3.5" /> {minutes(cur.description)} min read · {clinic}
                  </p>
                  <h2 className="mt-3 text-[30px] font-extrabold leading-[1.1] tracking-tight text-au-olive sm:text-[40px]">{cur.name}</h2>
                  <div className="au-dropcap mt-6 space-y-5 text-[17px] leading-[1.75] text-au-text/90">
                    {paragraphs(cur.description).map((p, k) => (
                      <p key={k}>{p}</p>
                    ))}
                  </div>
                  <div className="mt-9 flex flex-col gap-4 rounded-[28px] bg-au-olive p-6 text-white sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-lg font-extrabold">Is this right for your skin?</p>
                      <p className="mt-1 text-sm text-white/70">Every treatment starts with a consultation.</p>
                    </div>
                    <a
                      href="#appointment"
                      onClick={close}
                      className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-au-peach px-6 text-sm font-bold text-au-olive transition hover:bg-white"
                    >
                      <CalendarCheck aria-hidden className="size-4" /> Book a visit
                    </a>
                  </div>
                </div>
              </div>
              {items.length > 1 && (
                <div className="grid grid-cols-2 gap-2 border-t border-au-line p-3 sm:px-6">
                  <button
                    type="button"
                    onClick={() => show((open - 1 + items.length) % items.length)}
                    className="flex min-h-12 min-w-0 items-center gap-2 rounded-full px-4 text-left text-sm font-bold text-au-olive transition hover:bg-au-sand"
                  >
                    <ArrowLeft aria-hidden className="size-4 shrink-0 text-au-clay" />
                    <span className="truncate">{items[(open - 1 + items.length) % items.length]!.name}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => show((open + 1) % items.length)}
                    className="flex min-h-12 min-w-0 items-center justify-end gap-2 rounded-full px-4 text-right text-sm font-bold text-au-olive transition hover:bg-au-sand"
                  >
                    <span className="truncate">{items[(open + 1) % items.length]!.name}</span>
                    <ArrowRight aria-hidden className="size-4 shrink-0 text-au-clay" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
