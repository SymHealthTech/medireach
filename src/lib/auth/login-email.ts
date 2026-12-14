import { absUrl } from "@/lib/site";

/**
 * Branded login emails for doctors and clinic/hospital owners (magic link and login code). Pure: builds subject, HTML and a
 * plain-text fallback. Inline styles and tables only, so it renders in Gmail,
 * Outlook and phone mail apps; the wordmark is text, so it shows even when
 * images are blocked.
 */

const INK = "#0A3F3F";
const PAPER = "#F7F9FA";
const MUTED = "#5B6573";
const LINE = "#E5E7EB";
const ICON_URL = absUrl("/icon-192.png");

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export interface LoginEmail {
  subject: string;
  html: string;
  text: string;
}

/** The website a welcome email is about: its public link once published, and the website form it was made from. */
export interface WelcomeSite {
  /** Public website link; set only when the website is published. */
  liveUrl?: string;
  /** Ref of the website form (Get started) the website was made from. */
  formRef?: string;
}

export function loginEmail({
  name,
  url,
  welcome = false,
  uid,
  site,
}: {
  name: string;
  url: string;
  welcome?: boolean;
  uid?: string;
  site?: WelcomeSite;
}): LoginEmail {
  const live = welcome && Boolean(site?.liveUrl);
  const subject = !welcome ? "Your MediReach login link" : live ? "Your MediReach website is live" : "Manage your MediReach website";
  const fromForm = welcome && site?.formRef ? ` We made it from the website form you sent (ref ${site.formRef}).` : "";
  const intro = !welcome
    ? "Here is your link to log in to MediReach."
    : live
      ? `Your website is live.${fromForm} Have a look, and log in whenever you like to update everything on it yourself: details, photos, services, clinics, timings and more.`
      : `Your website dashboard is ready.${fromForm} Log in to check your details and update everything on your website yourself: details, photos, services, clinics, timings and more. We'll let you know when it goes live.`;
  const liveUrl = live ? site!.liveUrl! : "";
  const uidNote = welcome && uid ? `Your website UID is ${uid}. Please save it: quote it whenever you contact us, and we can find your website at once.` : "";
  const n = esc(name);
  const u = esc(url);

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:${PAPER};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER};padding:32px 16px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid ${LINE};border-radius:14px;">
<tr><td style="padding:28px 32px 0 32px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;font-size:24px;font-weight:bold;color:#0E7C7B;">
<img src="${ICON_URL}" width="32" height="32" alt="" style="vertical-align:middle;border:0;margin-right:8px;">Medi<span style="color:#F2994A">Reach</span>
</td></tr>
<tr><td style="padding:24px 32px 0 32px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;font-size:16px;line-height:24px;color:#1F2933;">
<p style="margin:0 0 12px 0;">Hello ${n},</p>
<p style="margin:0 0 24px 0;">${esc(intro)}</p>
${liveUrl ? `<p style="margin:0 0 24px 0;padding:12px 16px;border:1px solid ${LINE};border-radius:10px;">Your website:<br><a href="${esc(liveUrl)}" style="font-weight:bold;color:#0E7C7B;word-break:break-all;">${esc(liveUrl)}</a><br><span style="font-size:14px;color:${MUTED};">Share this link with your patients, on WhatsApp and Google.</span></p>` : ""}
${uidNote ? `<p style="margin:0 0 24px 0;padding:12px 16px;background:#ECF6F5;border-radius:10px;">Your website UID: <strong style="font-family:monospace;font-size:17px;color:${INK};">${esc(uid!)}</strong><br><span style="font-size:14px;color:${MUTED};">Please save it. Quote it whenever you contact us, and we can find your website at once.</span></p>` : ""}
</td></tr>
<tr><td align="center" style="padding:0 32px;">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td align="center" bgcolor="${INK}" style="border-radius:10px;">
<a href="${u}" style="display:inline-block;padding:16px 32px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;font-size:17px;font-weight:bold;color:#ffffff;text-decoration:none;border-radius:10px;">Log in to MediReach</a>
</td></tr></table>
</td></tr>
<tr><td style="padding:24px 32px 0 32px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;font-size:14px;line-height:21px;color:${MUTED};">
<p style="margin:0 0 8px 0;">The link works once and expires in 24 hours. If the button doesn't work, copy this link into your browser:</p>
<p style="margin:0 0 20px 0;word-break:break-all;"><a href="${u}" style="color:${INK};">${u}</a></p>
</td></tr>
<tr><td style="padding:16px 32px 28px 32px;border-top:1px solid ${LINE};font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;font-size:13px;line-height:20px;color:${MUTED};">
Didn't request this? Ignore this email. Nobody can log in without this link.<br>MediReach · Sym HealthTech
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  const text = [
    `Hello ${name},`,
    "",
    intro,
    ...(liveUrl ? ["", "Your website:", liveUrl] : []),
    ...(uidNote ? ["", uidNote] : []),
    "",
    "Log in to MediReach:",
    url,
    "",
    "The link works once and expires in 24 hours.",
    "",
    "Didn't request this? Ignore this email. Nobody can log in without this link.",
    "MediReach · Sym HealthTech",
  ].join("\n");

  return { subject, html, text };
}

/** Login code email (email OTP on /doctor-login): the 6-digit code, large, plus a plain-text fallback. */
export function loginCodeEmail({ name, code }: { name: string; code: string }): LoginEmail {
  return codeEmail({
    subject: `${code} is your MediReach login code`,
    name,
    code,
    intro: "Enter this code on your website dashboard login page:",
    note: "The code works once and expires in 10 minutes. Never share it with anyone, including anyone who says they are from MediReach.",
    footer: "Didn't request this? Ignore this email. Nobody can log in without this code.",
    text: [
      `Your MediReach login code is ${code}`,
      "",
      "Enter it on your website dashboard login page. It works once and expires in 10 minutes.",
      "Never share it with anyone, including anyone who says they are from MediReach.",
    ],
  });
}

/**
 * The code a sales executive needs from the owner before changing a live
 * website: the owner gives it to them only if they agreed to the change.
 */
export function editCodeEmail({ name, code, salesName, siteName, hours }: { name: string; code: string; salesName: string; siteName: string; hours: number }): LoginEmail {
  const lasts = `It works once, expires in 10 minutes, and lets them make changes for ${hours} hours.`;
  return codeEmail({
    subject: `${code} is your MediReach code to approve changes to your website`,
    name,
    code,
    intro: `${salesName} from MediReach wants to update your website “${siteName}”. If you asked for this change, give them this code:`,
    note: `${lasts} If you didn't ask for a change, don't share it.`,
    footer: "Nobody on the MediReach sales team can change your live website without this code.",
    text: [
      `${salesName} from MediReach wants to update your website "${siteName}".`,
      "",
      `If you asked for this change, give them this code: ${code}`,
      "",
      `${lasts} If you didn't ask for a change, don't share it.`,
    ],
  });
}

function codeEmail({ subject, name, code, intro, note, footer, text: lines }: { subject: string; name: string; code: string; intro: string; note: string; footer: string; text: string[] }): LoginEmail {
  const n = esc(name);
  const c = esc(code);
  const font = "system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif";

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:${PAPER};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER};padding:32px 16px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid ${LINE};border-radius:14px;">
<tr><td style="padding:28px 32px 0 32px;font-family:${font};font-size:24px;font-weight:bold;color:#0E7C7B;">
<img src="${ICON_URL}" width="32" height="32" alt="" style="vertical-align:middle;border:0;margin-right:8px;">Medi<span style="color:#F2994A">Reach</span>
</td></tr>
<tr><td style="padding:24px 32px 0 32px;font-family:${font};font-size:16px;line-height:24px;color:#1F2933;">
<p style="margin:0 0 12px 0;">Hello ${n},</p>
<p style="margin:0 0 20px 0;">${esc(intro)}</p>
</td></tr>
<tr><td align="center" style="padding:0 32px;">
<div style="display:inline-block;padding:16px 28px;background:#ECF6F5;border:1px solid #CDEAE8;border-radius:12px;font-family:${font};font-size:34px;font-weight:bold;letter-spacing:10px;color:${INK};">${c}</div>
</td></tr>
<tr><td style="padding:20px 32px 0 32px;font-family:${font};font-size:14px;line-height:21px;color:${MUTED};">
<p style="margin:0 0 20px 0;">${esc(note)}</p>
</td></tr>
<tr><td style="padding:16px 32px 28px 32px;border-top:1px solid ${LINE};font-family:${font};font-size:13px;line-height:20px;color:${MUTED};">
${esc(footer)}<br>MediReach · Sym HealthTech
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  const text = [`Hello ${name},`, "", ...lines, "", footer, "MediReach · Sym HealthTech"].join("\n");

  return { subject, html, text };
}
