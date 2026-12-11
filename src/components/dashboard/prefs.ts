/** Login-dashboard preference cookie (owner dashboard and receptionist desk), path "/". */
export const DASH_THEME_COOKIE = "mr_dash_theme";

/**
 * Inline script for the dashboard layouts: keeps the browser's install prompt
 * if it fires before React loads (InstallAppButton picks it up), and
 * registers the dashboard's service worker (public/sw.js).
 */
export const INSTALL_CAPTURE_SCRIPT =
  "window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__mrInstallPrompt=e;});" +
  "if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){});});}";

export const LOGOUT_CLASS =
  "inline-flex min-h-10 items-center gap-2 rounded-[10px] border border-line bg-surface px-3 text-sm font-semibold text-ink transition hover:border-clay/40 hover:text-clay-text disabled:opacity-60";

/** Shared class names for dashboard pages (plain module: usable from server and client files). */
export const dash = {
  card: "rounded-2xl border border-line bg-surface shadow-soft dark:shadow-none",
  cardPad: "rounded-2xl border border-line bg-surface p-4 shadow-soft sm:p-6 dark:shadow-none",
  h1: "font-display text-[28px] font-semibold leading-tight tracking-[-0.01em] text-ink sm:text-[32px]",
  h2: "font-display text-xl font-semibold text-ink",
  sub: "mt-1 text-sm text-muted-foreground",
  label: "text-sm font-semibold text-ink",
  input:
    "h-11 w-full rounded-[10px] border border-line bg-paper px-3 text-[15px] text-body outline-none transition-colors placeholder:text-muted-foreground/70 focus-visible:border-lagoon focus-visible:bg-surface focus-visible:ring-[3px] focus-visible:ring-lagoon/20 aria-invalid:border-clay disabled:opacity-60",
  primary:
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] bg-marigold px-4 text-sm font-semibold text-white shadow-[0_8px_20px_-10px_rgba(218,138,67,.9)] transition hover:bg-marigold-700 active:scale-[.98] disabled:opacity-60",
  teal: "inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] bg-lagoon px-4 text-sm font-semibold text-white transition hover:bg-lagoon-700 active:scale-[.98] disabled:opacity-60 dark:text-paper",
  ghost:
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-line bg-surface px-4 text-sm font-semibold text-ink transition hover:border-ink/30 disabled:opacity-60",
  danger: "inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] bg-clay px-4 text-sm font-semibold text-white transition hover:bg-clay/90 disabled:opacity-60",
  chip: "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold",
} as const;
