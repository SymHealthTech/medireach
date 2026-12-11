"use client";

import { useEffect, useState } from "react";
import { Download, Share, SquarePlus, X } from "lucide-react";
import { cn } from "@/lib/cn";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
  interface Window {
    __mrInstallPrompt?: InstallPromptEvent | null;
  }
}

/**
 * "Install app": installs the login dashboard (never the website) as an app
 * on the phone or computer. Uses the browser's install prompt where there is
 * one (Chrome, Edge, Android); on iPhone/iPad it shows the Share → Add to Home
 * Screen steps. Hidden once running as the installed app.
 */
export function InstallAppButton({ variant = "sidebar" }: { variant?: "sidebar" | "icon" | "card" }) {
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [standalone, setStandalone] = useState(true);
  const [ios, setIos] = useState(false);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    const nav = navigator as Navigator & { standalone?: boolean };
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true;
    setStandalone(isStandalone);
    if (isStandalone) return;
    const ua = navigator.userAgent;
    setIos(/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1));
    if (window.__mrInstallPrompt) setPrompt(window.__mrInstallPrompt);
    const onPrompt = (e: Event) => {
      e.preventDefault();
      window.__mrInstallPrompt = e as InstallPromptEvent;
      setPrompt(e as InstallPromptEvent);
    };
    const onInstalled = () => {
      window.__mrInstallPrompt = null;
      setPrompt(null);
      setStandalone(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (standalone || (!prompt && !ios)) return null;

  async function install() {
    if (!prompt) return setHelp(true);
    await prompt.prompt();
    const choice = await prompt.userChoice.catch(() => null);
    if (choice?.outcome === "accepted") {
      window.__mrInstallPrompt = null;
      setPrompt(null);
    }
  }

  const button =
    variant === "icon" ? (
      <button type="button" onClick={install} className="inline-flex min-h-10 items-center gap-1.5 rounded-[10px] bg-lagoon px-3 text-sm font-semibold text-white hover:bg-lagoon-700 dark:text-paper">
        <Download className="size-4" strokeWidth={2} /> <span>Install app</span>
      </button>
    ) : variant === "card" ? (
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-lagoon/25 bg-lagoon/[.06] p-4">
        <span className="flex size-11 items-center justify-center rounded-xl bg-lagoon text-white dark:text-paper">
          <Download className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-ink">Install the dashboard as an app</p>
          <p className="text-sm text-muted-foreground">Opens straight to your appointments, full screen, from your home screen or desktop.</p>
        </div>
        <button type="button" onClick={install} className="inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-lagoon px-4 text-sm font-semibold text-white hover:bg-lagoon-700 dark:text-paper">
          Install app
        </button>
      </div>
    ) : (
      <button
        type="button"
        onClick={install}
        className="flex w-full items-center gap-3 rounded-xl bg-gradient-to-r from-lagoon to-lagoon-700 px-3 py-2.5 text-left text-sm font-semibold text-white shadow-soft hover:brightness-110 dark:text-paper"
      >
        <span className="flex size-8 items-center justify-center rounded-lg bg-white/15">
          <Download className="size-4" />
        </span>
        <span className="leading-tight">
          Install app
          <span className="block text-xs font-medium opacity-80">Phone or computer</span>
        </span>
      </button>
    );

  return (
    <>
      {button}
      {help && (
        <div role="dialog" aria-modal="true" aria-labelledby="install-help" className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-4 sm:items-center" onClick={() => setHelp(false)}>
          <div className={cn("w-full max-w-sm rounded-2xl border border-line bg-surface p-5 text-body shadow-lift")} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <h2 id="install-help" className="font-display text-lg font-semibold text-ink">
                Add to your Home Screen
              </h2>
              <button type="button" aria-label="Close" onClick={() => setHelp(false)} className="-m-2 p-2 text-muted-foreground hover:text-ink">
                <X className="size-4" />
              </button>
            </div>
            <ol className="mt-3 space-y-3 text-sm">
              <li className="flex items-center gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-mist text-lagoon dark:bg-sage">
                  <Share className="size-4" />
                </span>
                Tap the <strong>Share</strong> button in Safari&apos;s toolbar.
              </li>
              <li className="flex items-center gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-mist text-lagoon dark:bg-sage">
                  <SquarePlus className="size-4" />
                </span>
                Choose <strong>Add to Home Screen</strong>, then <strong>Add</strong>.
              </li>
            </ol>
            <p className="mt-3 text-xs text-muted-foreground">The MediReach icon opens your dashboard directly.</p>
          </div>
        </div>
      )}
    </>
  );
}
