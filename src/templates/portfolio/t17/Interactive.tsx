"use client";

import { useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";
import { CASE_AREAS, MEDICINE_FORMS, POTENCY_STEPS, TAKING_CARE } from "@/templates/shared/homoeopathy";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"] as const;

/* ── The case history as a notebook with a thumb index ────────────────────── */

/**
 * The parts of a homoeopathic case history as the pages of a notebook, with
 * a thumb index down its edge (along the top, on phones). Choose a tab to
 * turn to that part: what it covers, and the questions you may be asked,
 * written on the ruled lines. Every part's text is in the page; only the
 * chosen one shows. Arrow keys move between the tabs.
 */
export function CaseNotebook() {
  const [at, setAt] = useState(0);
  const id = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const n = CASE_AREAS.length;
  const go = (i: number, focus = false) => {
    const next = (i + n) % n;
    setAt(next);
    if (focus) tabs.current[next]?.focus();
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") go(at + 1, true);
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") go(at - 1, true);
    else if (e.key === "Home") go(0, true);
    else if (e.key === "End") go(n - 1, true);
    else return;
    e.preventDefault();
  };

  return (
    <div className="flex min-w-0 flex-col lg:flex-row">
      <div className="relative min-w-0 flex-1 rounded-[10px] bg-se-paper shadow-se-lg ring-1 ring-se-line lg:rounded-r-none">
        {/* The binding: a row of stitches down the spine */}
        <span aria-hidden className="absolute bottom-6 left-3 top-6 hidden w-px border-l-2 border-dashed border-se-sepia/30 sm:block" />
        {CASE_AREAS.map((a, i) => (
          <div key={a.key} id={`${id}-p-${a.key}`} role="tabpanel" aria-labelledby={`${id}-t-${a.key}`} hidden={i !== at} className={cn("p-6 sm:p-10 sm:pl-14", i === at && "se-turn")}>
            <p className="flex items-center justify-between gap-4 text-[12px] font-bold uppercase tracking-[0.2em] text-se-sepia">
              <span>
                Part {ROMAN[i]} of {ROMAN[n - 1]}
              </span>
              <span className="font-display text-[14px] normal-case italic tracking-normal text-se-muted">p. {i + 1}</span>
            </p>
            <h3 className="mt-3 font-display text-[28px]/[1.15] font-semibold tracking-[-0.01em] text-se-ink sm:text-[36px]/[1.1]">{a.title}</h3>
            <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-se-text/80">{a.text}</p>
            <p className="mt-8 text-[12px] font-bold uppercase tracking-[0.18em] text-se-teal">You may be asked</p>
            <ol className="se-ruled mt-2 rounded-sm sm:pl-[60px]">
              {a.asks.map((q, k) => (
                <li key={q} className="flex gap-3 font-display text-[18px]/[36px] italic text-se-umber sm:text-[19px]/[36px]">
                  <span aria-hidden className="w-5 shrink-0 font-sans text-[13px] font-bold not-italic text-se-sepia sm:-ml-9 sm:w-9 sm:text-right sm:pr-4">
                    {k + 1}.
                  </span>
                  <span className="min-w-0">{q}</span>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex items-center justify-between gap-3 border-t border-se-line pt-5">
              <button type="button" onClick={() => go(i - 1)} className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold text-se-teal hover:bg-se-vellum">
                <ArrowLeft aria-hidden className="size-4" /> {CASE_AREAS[(i - 1 + n) % n]!.short}
              </button>
              <button type="button" onClick={() => go(i + 1)} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-se-ink px-4 text-sm font-semibold text-white hover:bg-se-teal">
                {CASE_AREAS[(i + 1) % n]!.short} <ArrowRight aria-hidden className="size-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* The thumb index */}
      <div role="tablist" aria-label="Parts of the case history" aria-orientation="vertical" onKeyDown={onKey} className="se-scroll -order-1 -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-0 sm:-mx-6 sm:px-6 lg:order-none lg:mx-0 lg:w-[190px] lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0 lg:py-6">
        {CASE_AREAS.map((a, i) => (
          <button
            key={a.key}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            id={`${id}-t-${a.key}`}
            type="button"
            role="tab"
            aria-selected={i === at}
            aria-controls={`${id}-p-${a.key}`}
            tabIndex={i === at ? 0 : -1}
            onClick={() => go(i)}
            className={cn(
              "flex min-h-11 shrink-0 items-center gap-2.5 rounded-t-[10px] px-3.5 text-left text-[14px] font-semibold transition lg:rounded-l-none lg:rounded-r-[10px] lg:py-2",
              i === at ? "bg-se-paper text-se-ink shadow-se lg:-ml-px lg:pl-5" : "bg-se-line/60 text-se-text/75 hover:bg-se-line hover:text-se-ink",
            )}
          >
            <span className={cn("font-display text-[14px] italic", i === at ? "text-se-teal" : "text-se-sepia")}>{ROMAN[i]}</span>
            <span className="whitespace-nowrap">{a.short}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Reading a medicine's label ───────────────────────────────────────────── */

type Field = "name" | "potency" | "form" | "dose" | "keep" | "doctor";

const NOTES: Record<Exclude<Field, "potency" | "form">, { title: string; text: string }> = {
  name: {
    title: "The medicine's name",
    text: "Usually in Latin, from the plant, mineral or other source it is made from, such as Arnica montana or Natrum muriaticum. Check that it matches your prescription.",
  },
  dose: {
    title: "How much, and how often",
    text: "The number of globules or drops and how often to take them, written for you. Two people with the same complaint may be given different doses, so medicines are never shared.",
  },
  keep: {
    title: "Keeping it",
    text: "How to keep the bottle, and the date to use it by. Ask the clinic if the label has faded or the medicine looks different.",
  },
  doctor: {
    title: "Who prescribed it, and when",
    text: "The prescribing doctor and the date. Bring the bottle or its label to your follow-up so the doctor can see exactly what you have been taking.",
  },
};

/**
 * A homoeopathic medicine's label, drawn: press a part of it (or its number)
 * to read what it means. The potency and the form can be changed from the
 * note, and the label changes with them: Q to LM, globules to ointments.
 */
export function LabelReader({ doctorName }: { doctorName: string }) {
  const [field, setField] = useState<Field>("potency");
  const [potency, setPotency] = useState(2);
  const [form, setForm] = useState(0);
  const id = useId();
  const step = POTENCY_STEPS[potency]!;
  const f = MEDICINE_FORMS[form]!;
  const FIELDS: Field[] = ["name", "potency", "form", "dose", "keep", "doctor"];
  const num = (k: Field) => FIELDS.indexOf(k) + 1;

  // A plain function, not a component, so a press doesn't remount the button and lose its focus.
  const spot = (k: Field, className: string | undefined, children: React.ReactNode) => (
    <button
      type="button"
      onClick={() => setField(k)}
      aria-pressed={field === k}
      aria-controls={`${id}-note`}
      className={cn("group relative block w-full rounded-md px-2 py-1 text-left transition", field === k ? "bg-se-teal-soft ring-2 ring-se-teal" : "hover:bg-se-parchment", className)}
    >
      <span aria-hidden className={cn("absolute -right-2.5 -top-2.5 flex size-6 items-center justify-center rounded-full text-[11px] font-bold transition", field === k ? "bg-se-teal text-white" : "bg-se-umber text-se-sepia-2 group-hover:bg-se-teal group-hover:text-white")}>
        {num(k)}
      </span>
      {children}
    </button>
  );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-12">
      {/* The label */}
      <div className="mx-auto w-full max-w-[500px]">
        <div className="relative rounded-[8px] bg-se-paper p-3 shadow-se-lg">
          <div className="se-grain rounded-[4px] border-[3px] border-double border-se-sepia/50 bg-se-vellum p-5 text-se-ink sm:p-7">
            <p className="flex items-center justify-between border-b border-se-sepia/30 pb-3 text-[11px] font-bold uppercase tracking-[0.24em] text-se-sepia">
              Homoeopathic medicine
              <span aria-hidden className="font-display text-[26px] font-semibold normal-case italic leading-none tracking-normal text-se-umber">℞</span>
            </p>
            {spot(
              "name",
              "mt-4",
              <>
              <span className="block font-display text-[26px]/[1.15] font-semibold italic sm:text-[30px]/[1.1]">Name of the medicine</span>
              <span className="block text-[12px] text-se-muted">in Latin, as on your prescription</span>
            </>,
            )}
            <div className="mt-3 grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-3">
              {spot(
              "potency",
              undefined,
              <>
                <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-se-muted">Potency</span>
                <span key={step.label} className="se-in block font-display text-[40px] font-semibold leading-none text-se-teal">
                  {step.label}
                </span>
              </>,
            )}
              {spot(
              "form",
              undefined,
              <>
                <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-se-muted">Form</span>
                <span key={f.key} className="se-in mt-1 block text-[17px] font-bold leading-tight">
                  {f.name}
                </span>
              </>,
            )}
            </div>
            <div className="mt-3 space-y-1.5 border-t border-se-sepia/30 pt-3">
              {spot(
              "dose",
              undefined,
              <>
                <span className="block text-[15px] font-semibold">As directed: the dose and how often</span>
              </>,
            )}
              {spot(
              "keep",
              undefined,
              <>
                <span className="block text-[14px] text-se-text/80">Keep closed, out of the sun · Use by ——</span>
              </>,
            )}
              {spot(
              "doctor",
              undefined,
              <>
                <span className="block font-display text-[15px] italic text-se-umber">{doctorName} · Date ——</span>
              </>,
            )}
            </div>
          </div>
        </div>
        <p className="mt-4 text-center text-[13px] text-se-muted">An example label. Press a part of it to read what it means.</p>
      </div>

      {/* The note for the part chosen */}
      <div id={`${id}-note`} aria-live="polite" className="min-w-0 rounded-[10px] border-l-4 border-se-teal bg-se-paper p-6 shadow-se ring-1 ring-se-line sm:p-8">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Parts of the label">
          {FIELDS.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setField(k)}
              aria-pressed={field === k}
              className={cn("min-h-9 rounded-full px-3 text-[13px] font-semibold capitalize transition", field === k ? "bg-se-teal text-white" : "bg-se-vellum text-se-text ring-1 ring-se-line hover:ring-se-teal")}
            >
              <span className={cn("mr-1 tabular-nums", field === k ? "text-se-teal-2" : "text-se-sepia")}>{num(k)}</span>
              {k}
            </button>
          ))}
        </div>

        <div key={field} className="se-in mt-6">
          {field === "potency" ? (
            <>
              <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-se-sepia">{step.steps}</p>
              <h3 className="mt-2 font-display text-[28px]/[1.15] font-semibold text-se-ink">
                {step.label} · <span className="italic text-se-teal">{step.name}</span>
              </h3>
              <p className="mt-3 text-[16px] leading-relaxed text-se-text/80">{step.text}</p>
              <div className="mt-5 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Potency on the label">
                {POTENCY_STEPS.map((p, i) => (
                  <button key={p.label} type="button" role="radio" aria-checked={i === potency} onClick={() => setPotency(i)} className={cn("min-h-10 min-w-[52px] rounded-md px-3 font-display text-[16px] font-semibold transition", i === potency ? "bg-se-ink text-white" : "bg-se-vellum text-se-umber ring-1 ring-se-line hover:ring-se-teal")}>
                    {p.label}
                  </button>
                ))}
              </div>
            </>
          ) : field === "form" ? (
            <>
              <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-se-sepia">{f.how}</p>
              <h3 className="mt-2 font-display text-[28px]/[1.15] font-semibold text-se-ink">{f.name}</h3>
              <p className="mt-3 text-[16px] leading-relaxed text-se-text/80">{f.text}</p>
              <div className="mt-5 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Form on the label">
                {MEDICINE_FORMS.map((m, i) => (
                  <button key={m.key} type="button" role="radio" aria-checked={i === form} onClick={() => setForm(i)} className={cn("min-h-10 rounded-md px-3 text-[14px] font-semibold transition", i === form ? "bg-se-ink text-white" : "bg-se-vellum text-se-umber ring-1 ring-se-line hover:ring-se-teal")}>
                    {m.name}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-se-sepia">Part {num(field)} of the label</p>
              <h3 className="mt-2 font-display text-[28px]/[1.15] font-semibold text-se-ink">{NOTES[field].title}</h3>
              <p className="mt-3 text-[16px] leading-relaxed text-se-text/80">{NOTES[field].text}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Before each dose: a checklist ────────────────────────────────────────── */

/**
 * The usual advice for taking homoeopathic medicines as a checklist to tick
 * through, with a vial that fills as you go. Nothing is stored: it is a
 * reading aid, and your own instructions are on your prescription.
 */
export function DoseChecklist() {
  const [done, setDone] = useState<boolean[]>(() => TAKING_CARE.map(() => false));
  const id = useId();
  const count = done.filter(Boolean).length;
  const total = TAKING_CARE.length;
  const all = count === total;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 sm:grid-cols-[minmax(0,1fr)_110px] sm:gap-8">
      <ul className="min-w-0 divide-y divide-se-line border-y border-se-line">
        {TAKING_CARE.map((t, i) => (
          <li key={t.key}>
            <label htmlFor={`${id}-${t.key}`} className={cn("flex cursor-pointer gap-4 py-4 transition", done[i] && "opacity-70")}>
              <input
                id={`${id}-${t.key}`}
                type="checkbox"
                checked={done[i]}
                onChange={(e) => setDone((d) => d.map((v, k) => (k === i ? e.target.checked : v)))}
                className="peer sr-only"
              />
              <span aria-hidden className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md border-2 border-se-sepia/50 bg-se-paper text-white transition peer-checked:border-se-teal peer-checked:bg-se-teal peer-focus-visible:ring-4 peer-focus-visible:ring-se-teal/30">
                {done[i] && <Check className="size-4" strokeWidth={3} />}
              </span>
              <span className="min-w-0">
                <span className={cn("block font-display text-[20px] font-semibold text-se-ink", done[i] && "line-through decoration-se-sepia/60 decoration-2")}>{t.title}</span>
                <span className="mt-1 block text-[15px] leading-relaxed text-se-muted">{t.text}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>

      {/* The vial, filling as you tick */}
      <div className="flex items-center gap-5 sm:sticky sm:top-28 sm:flex-col sm:self-start">
        <div aria-hidden className="relative h-[150px] w-[64px] shrink-0 sm:h-[190px] sm:w-[78px]">
          <span className="absolute left-1/2 top-0 h-5 w-9 -translate-x-1/2 rounded-t-md bg-se-umber sm:w-11" />
          <span className="absolute inset-x-0 bottom-0 top-4 overflow-hidden rounded-b-[26px] rounded-t-[12px] border-2 border-se-sepia/45 bg-se-paper">
            <span className={cn("se-fill absolute inset-x-0 bottom-0", all ? "bg-se-teal" : "bg-se-teal-2")} style={{ height: `${(count / total) * 100}%` }} />
            <span className="absolute inset-x-3 top-[38%] rounded-sm bg-se-vellum/90 py-1 text-center font-display text-[15px] font-semibold text-se-ink ring-1 ring-se-line">
              {count}/{total}
            </span>
          </span>
        </div>
        <div className="min-w-0 sm:text-center" aria-live="polite">
          <p className="font-display text-[18px] font-semibold leading-snug text-se-ink">{all ? "All set" : `${count} of ${total}`}</p>
          <p className="mt-1 text-[13px] leading-snug text-se-muted">{all ? "Your own instructions are on your prescription." : "Tick each as you read it."}</p>
          {count > 0 && (
            <button type="button" onClick={() => setDone(TAKING_CARE.map(() => false))} className="mt-2 inline-flex min-h-9 items-center gap-1.5 rounded-full px-2 text-[13px] font-semibold text-se-teal hover:bg-se-vellum">
              <RotateCcw aria-hidden className="size-3.5" /> Start again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
