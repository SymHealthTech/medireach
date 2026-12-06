import { cn } from "@/lib/cn";
import type { StoryBlock, StorySpan } from "@/lib/story";

/** Bold / italic runs of one paragraph, heading or list item. */
export function StorySpans({ spans, boldClass }: { spans: StorySpan[]; boldClass?: string }) {
  return (
    <>
      {spans.map((s, i) => {
        let node: React.ReactNode = s.text;
        if (s.italic) node = <em>{node}</em>;
        if (s.bold) node = <strong className={cn("font-semibold", boldClass)}>{node}</strong>;
        return <span key={i}>{node}</span>;
      })}
    </>
  );
}

/**
 * The "Beyond medicine" story (lib/story.ts blocks), styled by the design:
 * `first` goes on the opening paragraph (drop caps), `heading` on
 * sub-headings, `bold` on bold text, `marker` on list bullets / numbers.
 */
export function StoryBody({
  blocks,
  className,
  first,
  heading,
  bold,
  marker,
}: {
  blocks: StoryBlock[];
  className?: string;
  first?: string;
  heading?: string;
  bold?: string;
  marker?: string;
}) {
  const firstP = blocks.findIndex((b) => b.kind === "p");
  return (
    <div className={cn("break-words", className)}>
      {blocks.map((b, i) => {
        if (b.kind === "h")
          return (
            <h4 key={i} className={cn("!mt-9 text-xl font-bold leading-snug", heading)}>
              <StorySpans spans={b.spans} />
            </h4>
          );
        if (b.kind === "p")
          return (
            <p key={i} className={cn(i === firstP && firstP === 0 && first)}>
              <StorySpans spans={b.spans} boldClass={bold} />
            </p>
          );
        const List = b.kind === "ul" ? "ul" : "ol";
        return (
          <List key={i} className={cn("space-y-2 pl-6", b.kind === "ul" ? "list-disc" : "list-decimal", marker)}>
            {b.items.map((it, k) => (
              <li key={k} className="pl-1">
                <StorySpans spans={it} boldClass={bold} />
              </li>
            ))}
          </List>
        );
      })}
    </div>
  );
}
