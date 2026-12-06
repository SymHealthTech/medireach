/**
 * The "Beyond medicine" story is typed (or pasted from ChatGPT, Word or a
 * blog) as plain text with light Markdown. This turns it into blocks the
 * designs render, so "**Author:**" shows as bold rather than with stars.
 *
 *   # Heading / ## Heading       → sub-heading
 *   - item / * item / • item     → bullet list
 *   1. item / 1) item            → numbered list
 *   **bold** / __bold__          → bold
 *   *italic* / _italic_          → italic
 *   blank line                   → new paragraph (single line breaks join up)
 *
 * Nothing else is interpreted: no links, no HTML, so the output is safe text.
 */

export interface StorySpan {
  text: string;
  bold?: true;
  italic?: true;
}

export type StoryBlock =
  | { kind: "p"; spans: StorySpan[] }
  | { kind: "h"; spans: StorySpan[] }
  | { kind: "ul" | "ol"; items: StorySpan[][] };

const HEADING = /^#{1,6}\s+(.*)$/;
const BULLET = /^[-*•]\s+(.*)$/;
const NUMBERED = /^\d{1,3}[.)]\s+(.*)$/;
const RULE = /^([-*_])(\s*\1){2,}$/;
const QUOTE = /^>\s?/;

const INLINE = /\*\*(.+?)\*\*|__(.+?)__|\*(?!\s)(.+?)(?<!\s)\*|(?<![\p{L}\p{N}])_(?!\s)(.+?)(?<!\s)_(?![\p{L}\p{N}])/gu;

function inline(text: string, base: { bold?: true; italic?: true } = {}): StorySpan[] {
  const out: StorySpan[] = [];
  const push = (t: string, style: { bold?: true; italic?: true }) => {
    // Stray markers (an unclosed ** or a lone heading #) are dropped, not shown.
    const clean = t.replace(/\*\*|__/g, "");
    if (!clean) return;
    const last = out[out.length - 1];
    if (last && last.bold === style.bold && last.italic === style.italic) last.text += clean;
    else out.push({ text: clean, ...style });
  };
  let at = 0;
  for (const m of text.matchAll(INLINE)) {
    push(text.slice(at, m.index), base);
    const [, b1, b2, i1, i2] = m;
    const inner = b1 ?? b2;
    const parts = inner !== undefined ? inline(inner, { ...base, bold: true }) : inline((i1 ?? i2)!, { ...base, italic: true });
    for (const p of parts) push(p.text, { ...(p.bold ? { bold: true as const } : {}), ...(p.italic ? { italic: true as const } : {}) });
    at = m.index! + m[0].length;
  }
  push(text.slice(at), base);
  return out;
}

const comparable = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

/**
 * Story text → blocks (see top of file). With `title`, an opening heading that
 * repeats it is dropped (pasted posts often start with "# <title>").
 */
export function storyBlocks(text: string | null | undefined, title?: string): StoryBlock[] {
  const blocks = parseBlocks(text);
  const head = blocks[0];
  if (title && head?.kind === "h" && comparable(head.spans.map((s) => s.text).join("")) === comparable(storyTitle(title))) blocks.shift();
  return blocks;
}

function parseBlocks(text: string | null | undefined): StoryBlock[] {
  const blocks: StoryBlock[] = [];
  let para: string[] = [];
  let list: { kind: "ul" | "ol"; items: string[] } | null = null;

  const flushPara = () => {
    if (para.length) {
      const spans = inline(para.join(" "));
      if (spans.length) blocks.push({ kind: "p", spans });
    }
    para = [];
  };
  const flushList = () => {
    if (list) {
      const items = list.items.map((i) => inline(i)).filter((s) => s.length);
      if (items.length) blocks.push({ kind: list.kind, items });
    }
    list = null;
  };

  for (const raw of (text ?? "").split(/\r?\n/)) {
    const line = raw.trim().replace(QUOTE, "");
    if (!line || RULE.test(line)) {
      flushPara();
      flushList();
      continue;
    }
    const h = HEADING.exec(line);
    if (h) {
      flushPara();
      flushList();
      const spans = inline(h[1]!.replace(/\s*#+$/, "")).map((s) => ({ text: s.text, ...(s.italic ? { italic: true as const } : {}) }));
      if (spans.length) blocks.push({ kind: "h", spans });
      continue;
    }
    const bullet = BULLET.exec(line);
    const numbered = bullet ? null : NUMBERED.exec(line);
    const item = bullet ?? numbered;
    if (item) {
      const kind = bullet ? "ul" : "ol";
      flushPara();
      if (list && list.kind !== kind) flushList();
      list ??= { kind, items: [] };
      list.items.push(item[1]!);
      continue;
    }
    // A plain line right after a list item continues that item.
    if (list) {
      list.items[list.items.length - 1] += ` ${line}`;
      continue;
    }
    para.push(line);
  }
  flushPara();
  flushList();
  return blocks;
}

/** The story title without Markdown markers ("# **Running**" → "Running"). */
export function storyTitle(title: string): string {
  return title
    .trim()
    .replace(/^#{1,6}\s+/, "")
    .replace(/\*\*|__/g, "")
    .replace(/(^|\s)[*_](?!\s)|(?<!\s)[*_](?=\s|$)/g, "$1")
    .trim();
}

/** The story as plain text (for word counts and checks). */
export function storyPlainText(blocks: StoryBlock[]): string {
  const join = (s: StorySpan[]) => s.map((x) => x.text).join("");
  return blocks.map((b) => (b.kind === "p" || b.kind === "h" ? join(b.spans) : b.items.map(join).join("\n"))).join("\n\n");
}
