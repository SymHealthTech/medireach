"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";
import { MYTHS, VERDICT_LABEL, type Verdict } from "@/templates/shared/dental";

const VERDICT_STYLE: Record<Verdict, string> = {
  myth: "bg-mn-rose text-mn-rose-ink",
  fact: "bg-mn-mint text-mn-ink",
  partly: "bg-mn-butter text-mn-butter-ink",
};

/**
 * Myth or fact: each card shows a common belief; turning it over gives the
 * answer. The answer is in the page from the start (for search engines and
 * screen readers it follows the claim); only its face is turned away.
 */
export function MythCards() {
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});
  const turned = Object.values(flipped).filter(Boolean).length;
  return (
    <div>
      <div className="mn-scroll -mx-4 flex scroll-px-4 snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
        {MYTHS.map((m, i) => {
          const on = !!flipped[i];
          return (
            <div key={m.claim} className="w-[82%] shrink-0 snap-start [perspective:1200px] sm:w-auto">
              <button
                type="button"
                aria-expanded={on}
                onClick={() => setFlipped((f) => ({ ...f, [i]: !f[i] }))}
                className="mn-flip relative block h-[260px] w-full text-left outline-none focus-visible:[&>span]:ring-4 focus-visible:[&>span]:ring-mn-mint"
                data-flipped={on}
              >
                <span className="mn-face absolute inset-0 flex flex-col rounded-[26px] bg-white/[0.06] p-6 ring-1 ring-white/15">
                  <span className="text-xs font-bold uppercase tracking-[0.16em] text-mn-mint">Myth or fact?</span>
                  <span className="mt-4 text-[21px] font-bold leading-snug tracking-[-0.01em] text-white">{m.claim}</span>
                  <span className="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-white/60">
                    <RotateCcw aria-hidden className="size-4" /> Tap to see
                  </span>
                </span>
                <span aria-hidden={!on} className="mn-face mn-back absolute inset-0 flex flex-col rounded-[26px] bg-white p-6">
                  <span className={cn("self-start rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-[0.14em]", VERDICT_STYLE[m.verdict])}>{VERDICT_LABEL[m.verdict]}</span>
                  <span className="mt-4 text-[15px] leading-relaxed text-mn-text">{m.text}</span>
                  <span className="mt-auto pt-3 text-xs font-semibold text-mn-muted">Tap to turn back</span>
                </span>
              </button>
            </div>
          );
        })}
      </div>
      <p className="mt-6 text-sm text-white/55" aria-live="polite">
        {turned ? `${turned} of ${MYTHS.length} turned over.` : `${MYTHS.length} cards. Guess first, then turn each one over.`}
      </p>
    </div>
  );
}
