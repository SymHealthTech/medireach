"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Copy, ExternalLink, Loader2, RefreshCw, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { checkIndexingAction, submitSitemapAction } from "./actions";

/**
 * For one website: is it on Google yet, and ask Google to index it. `inspectLink`
 * is Google's link to this website's inspection (from the last check). Without
 * one, Search Console has no address-based link (its `id=` is Google's own
 * code), so the address is copied for pasting there.
 */
export function IndexingButtons({ url, consoleUrl, inspectLink }: { url: string; consoleUrl: string; inspectLink?: string }) {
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
        {inspectLink ? (
          <a href={inspectLink} target="_blank" rel="noopener noreferrer">
            <ExternalLink /> Open in Search Console
          </a>
        ) : (
          <a href={consoleUrl} target="_blank" rel="noopener noreferrer" onClick={copy}>
            <Copy /> Copy and open Search Console
          </a>
        )}
      </Button>
    </span>
  );
}

/** Ask Google about every website (or one), then show the new state. */
export function CheckIndexingButton({ url }: { url?: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = () =>
    start(async () => {
      const r = await checkIndexingAction(url ? { url } : {});
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      const { checked, onGoogle, left, error } = r.data;
      if (error) toast.error(error);
      if (checked > 0) toast.success(url ? (onGoogle ? "It's on Google" : "Not on Google yet") : `Checked ${checked}: ${onGoogle} on Google${left ? `. ${left} still to check, press again` : ""}`);
      else if (!error) toast.info("Everything was checked recently.");
      router.refresh();
    });
  return (
    <Button variant={url ? "ghost" : "outline"} size="sm" onClick={run} disabled={pending} aria-label={url ? `Check ${url.replace(/^https?:\/\//, "")} again` : undefined}>
      {pending ? <Loader2 className="animate-spin" /> : <RefreshCw />}
      {url ? null : pending ? "Checking…" : "Check all now"}
    </Button>
  );
}

export function SubmitSitemapButton() {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const r = await submitSitemapAction({});
          if (r.ok) toast.success("Sitemap sent to Google");
          else toast.error(r.error);
          router.refresh();
        })
      }
    >
      {pending && <Loader2 className="animate-spin" />} Send sitemap now
    </Button>
  );
}
