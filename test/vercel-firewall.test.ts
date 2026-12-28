import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * vercel.json denies known bulk crawlers at Vercel's edge (before any of our
 * code runs, so they cost no CPU: see the Dec 2026 Fluid Active CPU pause).
 * The list must never catch search engines, link previews, the AI fetchers
 * that act for a person asking about a page, Vercel cron, our own
 * server-to-server requests (middleware's subdomain lookup, the own-domain
 * check) or normal browsers.
 *
 * vercel.json can only deny or challenge: the `/api/public/` bypass for
 * Bot Protection has to be a dashboard rule.
 */

interface Route { src: string; has?: { type: string; key: string; value?: { re: string } }[]; mitigate?: { action: string } }
const config = JSON.parse(readFileSync(join(__dirname, "..", "vercel.json"), "utf8")) as { routes: Route[] };
const rule = config.routes.find((r) => r.mitigate)!;
const pattern = rule.has![0]!.value!.re;
const re = new RegExp(pattern);

const MUST_PASS: Record<string, string> = {
  chrome: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  androidChrome: "Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  iphoneSafari: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  googlebot: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  googlebotImage: "Googlebot-Image/1.0",
  googleInspection: "Mozilla/5.0 (compatible; Google-InspectionTool/1.0;)",
  bingbot: "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
  duckduckbot: "DuckDuckBot/1.1; (+http://duckduckgo.com/duckduckbot.html)",
  whatsapp: "WhatsApp/2.23.20.0",
  facebookPreview: "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
  twitterPreview: "Twitterbot/1.0",
  linkedinPreview: "LinkedInBot/1.0 (compatible; Mozilla/5.0; Apache-HttpClient +http://www.linkedin.com)",
  telegramPreview: "TelegramBot (like TwitterBot)",
  chatgptUser: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot",
  oaiSearch: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot",
  perplexity: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)",
  claudeUser: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Claude-User/1.0; +Claude-User@anthropic.com)",
  vercelCron: "vercel-cron/1.0",
  vercelScreenshot: "Mozilla/5.0 (compatible; vercel-screenshot/1.0)",
  nodeFetch: "node",
  undici: "undici",
  nextMiddleware: "Next.js Middleware",
  curl: "curl/8.9.1",
  uptimeRobot: "Mozilla/5.0+(compatible; UptimeRobot/2.0; http://www.uptimerobot.com/)",
};

const MUST_DENY: Record<string, string> = {
  gptbot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.2; +https://openai.com/gptbot",
  claudebot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)",
  ccbot: "CCBot/2.0 (https://commoncrawl.org/faq/)",
  bytespider: "Mozilla/5.0 (Linux; Android 5.0) AppleWebKit/537.36 (KHTML, like Gecko) Mobile Safari/537.36 (compatible; Bytespider; spider-feedback@bytedance.com)",
  metaTraining: "meta-externalagent/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)",
  amazonbot: "Mozilla/5.0 (compatible; Amazonbot/0.1; +https://developer.amazon.com/support/amazonbot)",
  ahrefs: "Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)",
  semrush: "Mozilla/5.0 (compatible; SemrushBot/7~bl; +http://www.semrush.com/bot.html)",
  mj12: "Mozilla/5.0 (compatible; MJ12bot/v1.4.8; http://mj12bot.com/)",
  dotbot: "Mozilla/5.0 (compatible; DotBot/1.2; +https://opensiteexplorer.org/dotbot)",
  petal: "Mozilla/5.0 (Linux; Android 7.0;) AppleWebKit/537.36 (KHTML, like Gecko) Mobile Safari/537.36 (compatible; PetalBot;+https://webmaster.petalsearch.com/site/petalbot)",
  dataforseo: "Mozilla/5.0 (compatible; DataForSeoBot/1.0; +https://dataforseo.com/dataforseo-bot)",
  scrapy: "Scrapy/2.11.2 (+https://scrapy.org)",
  pythonRequests: "python-requests/2.32.3",
  aiohttp: "Python/3.12 aiohttp/3.10.5",
};

describe("vercel.json bot block list", () => {
  it("is one deny rule on every path, matched on the user agent", () => {
    expect(rule).toMatchObject({ src: "/(.*)", mitigate: { action: "deny" } });
    expect(rule.has).toEqual([expect.objectContaining({ type: "header", key: "user-agent" })]);
  });

  it.each(Object.entries(MUST_PASS))("never blocks %s", (_name, ua) => {
    expect(re.test(ua)).toBe(false);
  });

  it.each(Object.entries(MUST_DENY))("blocks %s", (_name, ua) => {
    expect(re.test(ua)).toBe(true);
  });

  it("uses a plain pattern (no inline flags, which Vercel's regex engine may not accept)", () => {
    expect(pattern).not.toMatch(/\(\?[a-z]/);
  });
});

describe("vercel.json scanner paths", () => {
  // Hacking scanners try these on every host; none exists here, and each made-up address would cost a page render.
  const scan = config.routes.filter((r) => r.mitigate)[1]!;
  const path = new RegExp(`^${scan.src}$`, "i"); // Vercel matches the whole path, ignoring case

  it.each(["/wp-login.php", "/index.php", "/blog/xmlrpc.php", "/.env", "/.env.local", "/api/.env", "/.git/config", "/wp-admin/", "/wp-content/plugins/x.js", "/blog/wp-includes/wlwmanifest.xml", "/backup.sql", "/cgi-bin/luci"])("blocks %s", (p) => {
    expect(path.test(p)).toBe(true);
  });

  it.each([
    "/", "/pune", "/pune/doctor/dr-amit-shah-general-physician", "/pune/clinic/shree-skin/website", "/card", "/card/phone.pdf", "/card/print.png",
    "/contact.vcf", "/robots.txt", "/sitemap.xml", "/sitemap/0.xml", "/sitemap_index.xml", "/manifest.webmanifest", "/dashboard.webmanifest", "/sw.js", "/favicon.ico",
    "/.well-known/medireach-site", "/.well-known/acme-challenge/abc", "/api/public/subdomain/amit", "/api/cron/renewals", "/_next/static/chunks/main.js",
    "/sample/gp", "/designs", "/account", "/admin/login", "/dr-amit-shah", "/pune/doctor/dr-amit/opengraph-image",
  ])("never blocks %s", (p) => {
    expect(path.test(p)).toBe(false);
  });
});
