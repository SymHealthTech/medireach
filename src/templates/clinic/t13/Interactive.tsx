"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, CalendarCheck, Clock, RotateCcw, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { articleId, minutes, paragraphs, type Article } from "@/templates/clinic/journal";

const pad = (n: number) => String(n).padStart(2, "0");

/* ------------------------------------------------------------------------- */
/* The whole-person consultation, as a calendula: one petal for each part of  */
/* your life the homoeopath asks about. Choosing a petal (or its label)        */
/* shows what is asked and an example question. Every answer is in the HTML.  */
/* ------------------------------------------------------------------------- */

const ASPECTS = [
  {
    short: "Complaint",
    title: "Your complaint",
    text: "In your own words: when it started, where you feel it, what it is like, and what makes it better or worse.",
    q: "When did it start, and what was happening in your life then?",
  },
  { short: "Sleep", title: "Sleep", text: "How you fall asleep and wake up, the position you sleep in, and whether sleep leaves you rested.", q: "Do you wake up feeling rested?" },
  {
    short: "Appetite",
    title: "Appetite and thirst",
    text: "What you like and dislike eating, how thirsty you are, and whether food changes the complaint.",
    q: "Do you prefer sweet, salty or spicy food?",
  },
  { short: "Mood", title: "Mood and stress", text: "How you feel and react, what worries you, and how stress shows itself in your body.", q: "How do you react when you are upset or under pressure?" },
  {
    short: "Weather",
    title: "Weather and seasons",
    text: "Whether heat, cold, damp or a change of season affects you or the complaint.",
    q: "Do you feel worse in the monsoon, in winter or in the heat?",
  },
  {
    short: "Routine",
    title: "Energy and routine",
    text: "Your work, exercise and screen time, and the times of day when you have the most and the least energy.",
    q: "At what time of day do you feel most tired?",
  },
  {
    short: "History",
    title: "Past illnesses",
    text: "Earlier illnesses, operations, vaccinations and long courses of medicine, with your reports.",
    q: "Which illnesses or operations have you had, and when?",
  },
  { short: "Family", title: "Family history", text: "Illnesses that run in the family, such as allergies, asthma, diabetes or thyroid problems.", q: "Does anyone in your family have allergies or asthma?" },
];

const PETAL = "M200 200 C 166 152, 158 74, 200 30 C 242 74, 234 152, 200 200 Z";

export function Wheel() {
  const [on, setOn] = useState(0);
  const n = ASPECTS.length;

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-16">
      <div className="cm-reveal relative mx-auto aspect-square w-full max-w-[540px]">
        <svg viewBox="0 0 400 400" aria-hidden className="absolute inset-[13%] size-[74%] overflow-visible">
          <g className="ca-spin-slow" style={{ transformOrigin: "200px 200px" }}>
            {[...Array(24)].map((_, i) => (
              <path key={i} d={PETAL} transform={`rotate(${i * 15 + 7.5} 200 200) translate(0 -6) scale(1)`} fill="var(--color-ca-peach)" opacity={0.55} />
            ))}
          </g>
          {ASPECTS.map((a, i) => (
            <path
              key={a.short}
              d={PETAL}
              transform={`rotate(${(i * 360) / n} 200 200)`}
              className="ca-petal cursor-pointer"
              data-on={i === on}
              fill={i === on ? "var(--color-ca-marigold)" : i % 2 ? "var(--color-ca-petal)" : "#fbc57a"}
              stroke="var(--color-ca-cream)"
              strokeWidth={3}
              onClick={() => setOn(i)}
            />
          ))}
          <circle cx="200" cy="200" r="62" fill="var(--color-ca-amber)" />
          <circle cx="200" cy="200" r="50" fill="var(--color-ca-ink)" />
          <text x="200" y="198" textAnchor="middle" className="fill-white font-display" fontSize="24" fontWeight="600">
            You
          </text>
          <text x="200" y="217" textAnchor="middle" className="fill-ca-petal" fontSize="8.5" fontWeight="700" letterSpacing="1.2">
            WHOLE PERSON
          </text>
        </svg>
        <ul className="absolute inset-0">
          {ASPECTS.map((a, i) => {
            const ang = ((i * 360) / n - 90) * (Math.PI / 180);
            return (
              <li key={a.short} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${50 + Math.cos(ang) * 45}%`, top: `${50 + Math.sin(ang) * 45}%` }}>
                <button
                  type="button"
                  aria-pressed={i === on}
                  onClick={() => setOn(i)}
                  className="ca-pick whitespace-nowrap rounded-full bg-ca-cream px-3 py-1.5 text-[12.5px] font-bold text-ca-ink ring-1 ring-ca-line transition hover:ring-ca-marigold sm:px-4 sm:py-2 sm:text-sm"
                >
                  {a.short}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="cm-reveal min-w-0" style={{ ["--cm-delay" as string]: "120ms" }}>
        {ASPECTS.map((a, i) => (
          <div key={a.short} hidden={i !== on} className={cn(i === on && "ca-in")}>
            <p className="text-sm font-bold tabular-nums text-ca-amber">
              {pad(i + 1)} <span className="text-ca-muted">/ {pad(n)}</span>
            </p>
            <h3 className="mt-3 font-display text-[34px] font-medium leading-[1.1] tracking-[-0.02em] text-ca-ink sm:text-[42px]">{a.title}</h3>
            <p className="mt-4 text-[18px] leading-relaxed text-ca-text/80">{a.text}</p>
            <figure className="mt-7 rounded-[24px] bg-ca-peach p-6">
              <figcaption className="text-[12px] font-bold uppercase tracking-[0.16em] text-ca-amber">The doctor may ask</figcaption>
              <p className="mt-2 font-display text-[21px] italic leading-snug text-ca-ink">“{a.q}”</p>
            </figure>
          </div>
        ))}
        <div className="mt-7 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOn((on - 1 + n) % n)}
            aria-label="Previous part of the consultation"
            className="flex size-12 items-center justify-center rounded-full bg-ca-cream text-ca-ink ring-1 ring-ca-line transition hover:bg-ca-ink hover:text-white"
          >
            <ArrowLeft aria-hidden className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => setOn((on + 1) % n)}
            aria-label="Next part of the consultation"
            className="flex size-12 items-center justify-center rounded-full bg-ca-ink text-white transition hover:bg-ca-teal"
          >
            <ArrowRight aria-hidden className="size-5" />
          </button>
          <p className="ml-2 text-sm text-ca-muted">Choose a petal, or step through them.</p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------- */
/* Often misunderstood: cards that turn over to the answer.                   */
/* ------------------------------------------------------------------------- */

export function Myths({ items }: { items: { myth: string; fact: string }[] }) {
  const [turned, setTurned] = useState<number[]>([]);
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((m, i) => {
        const on = turned.includes(i);
        return (
          <li key={m.myth} className="cm-reveal" style={{ ["--cm-delay" as string]: `${i * 90}ms` }}>
            <button
              type="button"
              aria-expanded={on}
              onClick={() => setTurned((t) => (on ? t.filter((x) => x !== i) : [...t, i]))}
              className="ca-flip group block size-full text-left"
              data-flipped={on}
            >
              <span className="ca-flip-in grid size-full min-h-[260px]">
                <span className="ca-face col-start-1 row-start-1 flex flex-col rounded-[26px] bg-ca-cream p-7 ring-1 ring-ca-line transition group-hover:ring-ca-marigold">
                  <span className="text-[12px] font-bold uppercase tracking-[0.16em] text-ca-muted">Often heard</span>
                  <span className="mt-3 font-display text-[22px] font-medium leading-snug text-ca-ink">“{m.myth}”</span>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-bold text-ca-amber">
                    <RotateCcw aria-hidden className="size-4" /> Turn over
                  </span>
                </span>
                <span className="ca-face ca-back col-start-1 row-start-1 flex flex-col rounded-[26px] bg-ca-ink p-7 text-white">
                  <span className="text-[12px] font-bold uppercase tracking-[0.16em] text-ca-petal">In fact</span>
                  <span className="mt-3 text-[15.5px] leading-relaxed text-white/90">{m.fact}</span>
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/* ------------------------------------------------------------------------- */
/* The care journey's line, filling in marigold as the page scrolls past.     */
/* ------------------------------------------------------------------------- */

export function FillLine({ className }: { className?: string }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const line = el.current;
    const box = line?.parentElement;
    if (!line || !box) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = box.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.62 - r.top) / r.height));
      line.style.setProperty("--ca-p", p.toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);
  return <span ref={el} aria-hidden className={cn("ca-fill", className)} />;
}

/* ------------------------------------------------------------------------- */
/* Notes from the clinic (lib/procedures.ts): a list of titles beside a large */
/* preview of the chosen note; a note opens in a reader in the middle of the  */
/* screen with a reading bar, previous / next and a link of its own           */
/* (#t-monsoon-colds-in-children). On phones a title opens the reader.        */
/* ------------------------------------------------------------------------- */

export function Notes({ items, clinic }: { items: Article[]; clinic: string }) {
  const [sel, setSel] = useState(0);
  // The preview only animates once the reader picks a note, never on first paint.
  const [moved, setMoved] = useState(false);
  const choose = (i: number) => {
    setMoved(true);
    setSel(i);
  };
  const [open, setOpen] = useState<number | null>(null);
  const [read, setRead] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);

  const show = useCallback(
    (i: number) => {
      setOpen(i);
      setSel(i);
      setRead(0);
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

  const pick = (i: number) => {
    if (window.matchMedia("(min-width: 1024px)").matches) choose(i);
    else show(i);
  };

  const cur = open !== null ? items[open] : undefined;
  const p = items[sel] ?? items[0]!;

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
        <ol className="cm-reveal cm-left min-w-0 space-y-2">
          {items.map((a, i) => (
            <li key={`${a.name}-${i}`} id={articleId(a, i)}>
              <button
                type="button"
                onClick={() => pick(i)}
                onMouseEnter={() => i !== sel && choose(i)}
                aria-current={i === sel ? "true" : undefined}
                className={cn(
                  "group flex w-full items-start gap-4 rounded-[22px] p-4 text-left transition sm:p-5",
                  i === sel ? "bg-ca-cream shadow-ca ring-1 ring-ca-line" : "hover:bg-ca-cream/70",
                )}
              >
                <span
                  className={cn(
                    "flex size-11 shrink-0 items-center justify-center rounded-full font-display text-lg font-semibold transition",
                    i === sel ? "bg-ca-marigold text-ca-ink" : "bg-ca-peach text-ca-amber",
                  )}
                >
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[20px] font-medium leading-snug text-ca-ink">{a.name}</span>
                  <span className="mt-1 line-clamp-2 text-[14.5px] leading-relaxed text-ca-text/65">{paragraphs(a.description).join(" ")}</span>
                  <span className="mt-2 flex items-center gap-1.5 text-xs font-bold text-ca-muted">
                    <Clock aria-hidden className="size-3.5" /> {minutes(a.description)} min read
                  </span>
                </span>
                <span className="relative size-[72px] shrink-0 overflow-hidden rounded-[18px] bg-ca-peach sm:size-20">
                  <Image src={a.photo.url} alt="" fill sizes="80px" className="object-cover" />
                </span>
              </button>
            </li>
          ))}
        </ol>

        <article key={sel} className={cn("ca-card relative hidden min-w-0 lg:block", moved && "ca-in")} aria-label={`Preview: ${p.name}`}>
          <div className="sticky top-28">
            <button type="button" onClick={() => show(sel)} className="relative block aspect-[16/10] w-full overflow-hidden rounded-[32px] bg-ca-peach" aria-label={`Read: ${p.name}`}>
              <Image src={p.photo.url} alt={p.photo.alt} fill sizes="(min-width:1024px) 680px, 1px" className="object-cover" />
              <span className="absolute left-5 top-5 rounded-full bg-ca-cream/95 px-3.5 py-1.5 text-xs font-bold text-ca-ink shadow-ca">
                Note {pad(sel + 1)} of {pad(items.length)}
              </span>
            </button>
            <h3 className="mt-7 font-display text-[34px] font-medium leading-[1.12] tracking-[-0.02em] text-ca-ink">{p.name}</h3>
            <p className="mt-3 line-clamp-3 text-[17px] leading-relaxed text-ca-text/75">{paragraphs(p.description)[0]}</p>
            <button type="button" onClick={() => show(sel)} className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-ca-ink px-6 text-sm font-bold text-white transition hover:bg-ca-teal">
              <BookOpen aria-hidden className="size-4" /> Read the note · {minutes(p.description)} min
            </button>
          </div>
        </article>
      </div>

      <dialog
        ref={dialog}
        aria-label={cur?.name ?? "Note from the clinic"}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        className="ca-reader m-auto h-[100dvh] max-h-[100dvh] w-full max-w-[760px] overflow-hidden bg-transparent p-0 sm:h-[min(92dvh,900px)] sm:w-[calc(100%-2rem)]"
      >
        {cur && open !== null && (
          <div className="flex h-full flex-col overflow-hidden bg-ca-cream sm:rounded-[32px]">
            <div className="relative flex items-center justify-between gap-3 border-b border-ca-line px-5 py-3 sm:px-7">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-ca-amber">
                Note {open + 1} of {items.length}
              </p>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="flex size-11 items-center justify-center rounded-full bg-ca-sand text-ca-ink transition hover:bg-ca-ink hover:text-white"
              >
                <X aria-hidden className="size-5" />
              </button>
              <span aria-hidden className="absolute inset-x-0 -bottom-px h-[3px] origin-left bg-ca-marigold" style={{ transform: `scaleX(${read})` }} />
            </div>
            <div
              ref={body}
              onScroll={(e) => {
                const t = e.currentTarget;
                setRead(t.scrollHeight > t.clientHeight ? t.scrollTop / (t.scrollHeight - t.clientHeight) : 1);
              }}
              className="flex-1 overflow-y-auto"
            >
              <div key={open} className="ca-in px-5 pb-10 pt-6 sm:px-10">
                <div className="relative aspect-[16/9] overflow-hidden rounded-[24px] bg-ca-peach">
                  <Image src={cur.photo.url} alt={cur.photo.alt} fill sizes="(min-width:760px) 680px, 100vw" className="object-cover" />
                </div>
                <p className="mt-7 flex items-center gap-2 text-sm font-semibold text-ca-muted">
                  <Clock aria-hidden className="size-4" /> {minutes(cur.description)} min read · {clinic}
                </p>
                <h2 className="mt-2 font-display text-[32px] font-medium leading-[1.12] tracking-[-0.02em] text-ca-ink sm:text-[40px]">{cur.name}</h2>
                <div className="ca-dropcap mt-6 space-y-5 text-[17px] leading-[1.8] text-ca-text/90">
                  {paragraphs(cur.description).map((t, k) => (
                    <p key={k}>{t}</p>
                  ))}
                </div>
                <div className="mt-10 flex flex-col gap-4 rounded-[24px] bg-ca-peach p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
                  <div>
                    <p className="font-display text-xl font-medium text-ca-ink">Questions about this?</p>
                    <p className="mt-1 text-sm text-ca-muted">Ask at your consultation; the doctor will explain what suits you.</p>
                  </div>
                  <a
                    href="#appointment"
                    onClick={close}
                    className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-ca-ink px-6 text-sm font-bold text-white transition hover:bg-ca-teal"
                  >
                    <CalendarCheck aria-hidden className="size-4" /> Book a visit
                  </a>
                </div>
              </div>
            </div>
            {items.length > 1 && (
              <div className="grid grid-cols-2 gap-2 border-t border-ca-line bg-ca-sand p-3 sm:px-5">
                <button
                  type="button"
                  onClick={() => show((open - 1 + items.length) % items.length)}
                  className="flex min-h-12 min-w-0 items-center gap-2 rounded-full px-4 text-left text-sm font-semibold text-ca-ink transition hover:bg-ca-cream"
                >
                  <ArrowLeft aria-hidden className="size-4 shrink-0" />
                  <span className="truncate">{items[(open - 1 + items.length) % items.length]!.name}</span>
                </button>
                <button
                  type="button"
                  onClick={() => show((open + 1) % items.length)}
                  className="flex min-h-12 min-w-0 items-center justify-end gap-2 rounded-full px-4 text-right text-sm font-semibold text-ca-ink transition hover:bg-ca-cream"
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
