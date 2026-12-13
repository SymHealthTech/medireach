"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * Keeps the name in a site's header whole: never cut short with "…".
 *
 * Put `<NavFit />` anywhere inside the <header>, and mark the name (and its
 * tagline) with `data-fit-name`. Those stay on one line beside the section
 * links on wide screens; when one doesn't fit, the header's links are hidden
 * one at a time until it does: first links to other pages (the visiting
 * card), then from the end of the list. If it still doesn't fit with every
 * link hidden, the name wraps onto a second line. Below `lg` (no link row)
 * the name simply wraps.
 *
 * Re-checked when the header resizes, its links change, and web fonts load.
 * Before the page's script runs, an over-long name is clipped (no "…").
 */
export function NavFit() {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const header = ref.current?.closest("header");
    if (!header) return;
    let busy = false;

    const fit = () => {
      if (busy) return;
      busy = true;
      const names = Array.from(header.querySelectorAll<HTMLElement>("[data-fit-name]"));
      const items = Array.from(header.querySelectorAll<HTMLElement>("nav li"));
      for (const el of items) el.style.removeProperty("display");
      for (const el of names) el.style.removeProperty("white-space");
      const over = () => names.some((n) => n.offsetParent !== null && n.scrollWidth > n.clientWidth + 1);
      if (over()) {
        const isPage = (li: HTMLElement) => !(li.querySelector("a")?.getAttribute("href") ?? "#").startsWith("#");
        const order = [...items.filter(isPage).reverse(), ...items.filter((li) => !isPage(li)).reverse()];
        for (const li of order) {
          if (li.offsetParent === null) continue;
          li.style.display = "none";
          if (!over()) break;
        }
        if (over()) for (const el of names) el.style.whiteSpace = "normal";
      }
      // A name wrapped so far that it spills out of the header (long names on phones): a little smaller, never cut.
      const name = names[0];
      if (name) {
        name.style.removeProperty("font-size");
        const room = header.getBoundingClientRect().bottom - 4;
        const block = name.parentElement ?? name;
        let size = parseFloat(getComputedStyle(name).fontSize);
        while (block.getBoundingClientRect().bottom > room && size > 13) {
          size -= 1;
          name.style.fontSize = `${size}px`;
        }
      }
      busy = false;
    };

    fit();
    const ro = new ResizeObserver(() => fit());
    ro.observe(header);
    const mo = new MutationObserver((records) => {
      if (records.some((r) => r.type === "childList" || r.type === "characterData")) fit();
    });
    mo.observe(header, { childList: true, subtree: true, characterData: true });
    document.fonts?.ready.then(fit).catch(() => {});
    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, []);

  return <span ref={ref} hidden aria-hidden />;
}
