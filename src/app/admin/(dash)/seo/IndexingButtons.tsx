"use client";

import { Copy, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

/**
 * For one website: is it on Google yet, and ask Google to index it. Search
 * Console has no link that opens the inspection of an address (its `id=` is
 * Google's own code), so the address is copied for pasting there.
 */
export function IndexingButtons({ url, consoleUrl }: { url: string; consoleUrl: string }) {
  const site = url.replace(/^https?:\/\//, "");
  const copy = () => {
    // Started before the new tab opens: browsers only copy from the focused page.
    navigator.clipboard.writeText(url).then(
      () => toast.success("Address copied. Paste it in the box at the top of Search Console."),
      () => toast.error(`Couldn't copy. Type ${site} in the box at the top of Search Console.`),
    );
  };
  return (
    <span className="flex flex-wrap gap-2">
      <Button asChild variant="outline" size="sm">
        <a href={`https://www.google.com/search?q=${encodeURIComponent(`site:${site}`)}`} target="_blank" rel="noopener noreferrer">
          <Search /> Is it on Google?
        </a>
      </Button>
      <Button asChild variant="outline" size="sm">
        <a href={consoleUrl} target="_blank" rel="noopener noreferrer" onClick={copy}>
          <Copy /> Copy and open Search Console
        </a>
      </Button>
    </span>
  );
}
