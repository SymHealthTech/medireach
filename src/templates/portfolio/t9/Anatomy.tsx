import { cn } from "@/lib/cn";

/** Where each label sits on the 400 × 440 drawing, and the point it names. */
const LABELS: { part: string; text: string; x: number; y: number; px: number; py: number; left?: boolean }[] = [
  { part: "enamel", text: "Enamel", x: 300, y: 46, px: 252, py: 62 },
  { part: "dentine", text: "Dentine", x: 300, y: 124, px: 238, py: 138 },
  { part: "pulp", text: "Pulp", x: 300, y: 188, px: 205, py: 160 },
  { part: "root", text: "Root", x: 300, y: 316, px: 230, py: 318 },
  { part: "bone", text: "Jaw bone", x: 300, y: 404, px: 290, py: 380 },
  { part: "gum", text: "Gum", x: 10, y: 176, px: 56, py: 226, left: true },
];

const OUTLINE =
  "M 96 78 C 96 46, 128 34, 150 48 C 164 57, 196 57, 210 48 C 232 34, 264 46, 264 78 L 262 168 C 261 186, 256 196, 250 204 C 256 260, 250 320, 236 372 C 232 386, 216 388, 212 374 C 206 330, 198 284, 180 252 C 162 284, 154 330, 148 374 C 144 388, 128 386, 124 372 C 110 320, 104 260, 110 204 C 104 196, 99 186, 98 168 Z";
const ENAMEL = "M 96 78 C 96 46, 128 34, 150 48 C 164 57, 196 57, 210 48 C 232 34, 264 46, 264 78 L 262 168 C 261 186, 256 196, 250 204 L 110 204 C 104 196, 99 186, 98 168 Z";
const DENTINE_CROWN = "M 112 84 C 113 62, 134 54, 150 64 C 164 72, 196 72, 210 64 C 226 54, 247 62, 248 84 L 246 166 C 245 180, 241 190, 236 204 L 124 204 C 119 190, 115 180, 114 166 Z";
const ROOTS = "M 250 204 C 256 260, 250 320, 236 372 C 232 386, 216 388, 212 374 C 206 330, 198 284, 180 252 C 162 284, 154 330, 148 374 C 144 388, 128 386, 124 372 C 110 320, 104 260, 110 204";
const PULP =
  "M 150 120 C 150 106, 166 102, 172 114 L 180 124 L 188 114 C 194 102, 210 106, 210 120 L 210 178 C 210 196, 216 230, 222 300 C 226 340, 226 362, 224 372 C 222 377, 218 377, 217 370 C 214 330, 206 280, 192 240 C 188 232, 172 232, 168 240 C 154 280, 146 330, 143 370 C 142 377, 138 377, 136 372 C 134 362, 134 340, 138 300 C 144 230, 150 196, 150 178 Z";
const GUM = "M 14 214 C 52 210, 86 198, 108 186 C 112 200, 114 222, 114 262 L 14 262 Z M 346 214 C 308 210, 274 198, 252 186 C 248 200, 246 222, 246 262 L 346 262 Z";
/** Drawn behind the tooth, so the bone shows between the roots too. */
const BONE = "M 14 250 C 54 244, 90 240, 110 242 L 250 242 C 270 240, 306 244, 346 250 L 346 432 L 14 432 Z";

/**
 * A molar cut in half: enamel, dentine, pulp and nerve, roots, gum and jaw
 * bone, labelled. The outlines draw themselves when the drawing comes into
 * view; hovering a concern group lights the parts it affects (CSS, see
 * `.zs-concerns` in globals.css). Server-rendered; the labels are HTML so
 * they stay sharp and readable at any size.
 */
export function ToothDrawing({ className }: { className?: string }) {
  return (
    <figure className={cn("zs-anatomy relative mx-auto w-full max-w-[460px]", className)}>
      <div className="relative aspect-[400/440]">
        <svg viewBox="0 0 400 440" aria-hidden className="absolute inset-0 h-full w-full" fill="none" strokeLinejoin="round">
          <path data-part="bone" data-line pathLength={1} d={BONE} fill="#efe7d4" stroke="#c9bb98" style={{ ["--zs-delay" as string]: "0ms" }} />
          {[
            [40, 300], [70, 340], [46, 390], [92, 410], [300, 296], [276, 336], [318, 360], [270, 404], [318, 414], [62, 280], [300, 270], [180, 300], [172, 352], [190, 410],
          ].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={5} fill="#e2d6b8" />
          ))}
          <path d={OUTLINE} fill="#fbf3dc" stroke="none" />
          <path data-part="enamel" data-line pathLength={1} d={ENAMEL} fill="#ffffff" stroke="#111511" style={{ ["--zs-delay" as string]: "150ms" }} />
          <path data-part="dentine" data-line pathLength={1} d={DENTINE_CROWN} fill="#fbf3dc" stroke="#b9ad8a" style={{ ["--zs-delay" as string]: "300ms" }} />
          <path data-part="root" data-line pathLength={1} d={ROOTS} stroke="#111511" style={{ ["--zs-delay" as string]: "300ms" }} />
          <path data-part="pulp" data-line pathLength={1} d={PULP} fill="#f3a091" stroke="#c4513f" style={{ ["--zs-delay" as string]: "500ms" }} />
          {/* Nerve and blood vessels entering the root tips */}
          <path d="M 139 374 C 136 398, 124 416, 104 434" stroke="#c4513f" strokeWidth={2} />
          <path d="M 220 374 C 223 398, 236 416, 256 434" stroke="#c4513f" strokeWidth={2} />
          <path d="M 145 376 C 143 400, 134 418, 118 434" stroke="#5b7fb8" strokeWidth={1.6} />
          <path d="M 214 376 C 216 400, 224 418, 240 434" stroke="#5b7fb8" strokeWidth={1.6} />
          <path data-part="gum" data-line pathLength={1} d={GUM} fill="#f3b2aa" stroke="#c97c72" style={{ ["--zs-delay" as string]: "200ms" }} />
          {/* Leader lines */}
          {LABELS.map((l) => (
            <g key={l.part}>
              <line x1={l.px} y1={l.py} x2={l.left ? l.x + 22 : l.x - 6} y2={l.y} stroke="#111511" strokeWidth={1} strokeDasharray="2 3" />
              <circle cx={l.px} cy={l.py} r={3.5} fill="#111511" />
            </g>
          ))}
        </svg>
        {LABELS.map((l) => (
          <span
            key={l.part}
            data-part={l.part}
            className="absolute -translate-y-1/2 whitespace-nowrap rounded-full px-2 py-0.5 text-[12px] font-bold text-zs-ink sm:text-[13px]"
            style={{ left: `${(l.x / 400) * 100}%`, top: `${(l.y / 440) * 100}%` }}
          >
            {l.text}
          </span>
        ))}
      </div>
      <figcaption className="mt-3 flex items-center justify-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-zs-muted">
        <span aria-hidden className="h-px w-6 bg-zs-muted/50" />
        Inside a back tooth
      </figcaption>
    </figure>
  );
}
