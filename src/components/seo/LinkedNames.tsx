import { Fragment } from "react";

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * A sentence with the names in it linked to their pages (a clinic's doctors, a
 * doctor's clinics), in the colours of whatever design it sits in. Each name
 * is linked once.
 */
export function LinkedNames({ text, links }: { text: string; links: { name: string; url?: string }[] }) {
  const urls = new Map(links.flatMap((l) => (l.url && l.name.trim() ? [[l.name, l.url] as const] : [])));
  if (urls.size === 0) return <>{text}</>;
  // Longest first, so "Sai Clinic Baner" wins over "Sai Clinic".
  const names = [...urls.keys()].sort((a, b) => b.length - a.length).map(escape);
  const seen = new Set<string>();
  return (
    <>
      {text.split(new RegExp(`(${names.join("|")})`)).map((part, i) => {
        const url = urls.get(part);
        if (!url || seen.has(part)) return <Fragment key={i}>{part}</Fragment>;
        seen.add(part);
        return (
          <a key={i} href={url} className="underline decoration-1 underline-offset-4 hover:decoration-2">
            {part}
          </a>
        );
      })}
    </>
  );
}
