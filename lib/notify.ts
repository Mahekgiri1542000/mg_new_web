import "server-only";
import nodemailer from "nodemailer";
import sharp from "sharp";
import { allow, one, run } from "./db";
import { seal, sha, unseal } from "./crypto";
import { getSettings } from "./content";
import { LOGO, SAMPLE, noticeMail, teamMail, visitorMail, type Mail } from "./mails";

/** Where alerts about new messages go. Passwords and keys are encrypted before they are stored. */
export type Alerts = {
  email: { on: boolean; host: string; port: number; user: string; pass: string; to: string };
  telegram: { on: boolean; token: string; chat: string; who: string };
  push: { on: boolean; topic: string };
};
export type AlertKind = keyof Alerts;
export const NO_ALERTS: Alerts = { email: { on: false, host: "", port: 465, user: "", pass: "", to: "" }, telegram: { on: false, token: "", chat: "", who: "" }, push: { on: false, topic: "" } };
export type LastAlert = Partial<Record<AlertKind, { ok: boolean; note: string; at: number }>>;
export type Lead = { name: string; email: string; company?: string; message: string; kinds: string[]; extra?: Record<string, string | undefined>; form: string; /** Answers chosen from our own lists. Only these are repeated in the email to the visitor. */ picked?: [string, string][] };

const put = (k: string, v: unknown) => run("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", [k, JSON.stringify(v)]);
export async function loadAlerts(): Promise<Alerts> {
  const r = await one<{ value: string }>("SELECT value FROM settings WHERE key='alerts'"), e = process.env;
  if (r) try { const v = JSON.parse(unseal(JSON.parse(r.value))); return { email: { ...NO_ALERTS.email, ...v.email }, telegram: { ...NO_ALERTS.telegram, ...v.telegram }, push: { ...NO_ALERTS.push, ...v.push } }; } catch { console.error("The saved alert settings can't be read. Was AUTH_SECRET changed?"); }
  // Email can also be set up with environment variables.
  return e.SMTP_HOST && e.LEADS_TO ? { ...NO_ALERTS, email: { on: true, host: e.SMTP_HOST, port: Number(e.SMTP_PORT || 587), user: e.SMTP_USER ?? "", pass: e.SMTP_PASS ?? "", to: e.LEADS_TO } } : NO_ALERTS;
}
export const saveAlertsRow = (a: Alerts) => put("alerts", seal(JSON.stringify(a)));
export async function lastAlerts(): Promise<LastAlert> { const r = await one<{ value: string }>("SELECT value FROM settings WHERE key='alertsLast'"); return r ? JSON.parse(r.value) : {}; }

const line = (s: string) => s.replace(/[\r\n]+/g, " ").trim(), MS = 10000;
/** An error the owner can act on. Keys never appear in it. */
class Plain extends Error {}

type Post = { mail: Mail; from: string; to: string; reply?: { name: string; address: string }; auto?: boolean };
async function byEmail(c: Alerts["email"], m: Post) {
  try {
    // The logo travels inside the email, so it shows without loading anything from the internet.
    const logo = await sharp(Buffer.from(LOGO((await getSettings()).theme))).resize(132).png().toBuffer();
    await nodemailer.createTransport({ host: c.host, port: c.port, secure: c.port === 465, requireTLS: c.port !== 465 && !!c.user, auth: c.user ? { user: c.user, pass: c.pass } : undefined, connectionTimeout: MS, greetingTimeout: MS, socketTimeout: MS })
      .sendMail({ from: { name: line(m.from), address: c.user || c.to }, to: m.to, replyTo: m.reply, subject: line(m.mail.subject), text: m.mail.text, html: m.mail.html, attachments: [{ filename: "logo.png", content: logo, cid: "logo", contentDisposition: "inline" }], ...(m.auto ? { headers: { "Auto-Submitted": "auto-replied", "X-Auto-Response-Suppress": "All" } } : {}) });
  } catch (e: any) {
    throw new Plain(e?.code === "EAUTH" ? "The email address or password was refused. Gmail needs an app password." : ["ECONNECTION", "ETIMEDOUT", "EDNS", "ESOCKET", "ECONNREFUSED"].includes(e?.code) ? "The mail server didn't answer. Check the server name and port." : "The mail server refused the message.");
  }
}
export async function telegram(token: string, method: string, body: object = {}): Promise<any> {
  let r: Response;
  try { r = await fetch(`https://api.telegram.org/bot${token}/${method}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(MS), cache: "no-store" }); }
  catch { throw new Plain("Telegram didn't answer. Try again in a minute."); }
  const j: any = await r.json().catch(() => ({}));
  if (!j.ok) throw new Plain(r.status === 401 || r.status === 404 ? "Telegram doesn't know this bot key. Copy it again from BotFather." : r.status === 403 ? "The bot can't write to you. Open it in Telegram and press Start." : "Telegram refused the message.");
  return j.result;
}
/** ntfy topics can be read by anyone who knows the name, so personal details never go there. */
async function byPush(topic: string, title: string, text: string) {
  let r: Response;
  try { r = await fetch("https://ntfy.sh/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic, title, message: text, priority: 4 }), signal: AbortSignal.timeout(MS), cache: "no-store" }); }
  catch { throw new Plain("The push service didn't answer. Try again in a minute."); }
  if (!r.ok) throw new Plain(r.status === 429 ? "The free push service is busy. Try again later." : "The push service refused the message.");
}

/** Sends to one channel or to all that are on. One failing channel never stops the others. */
async function deliver(a: Alerts, only: AlertKind | null, m: { title: string; /** For the push service, which others could read. Never a name. */ pushTitle?: string; text: string; short: string; posts: Omit<Post, "from">[] }) {
  const from = (await getSettings()).business.name;
  const jobs: [AlertKind, () => Promise<unknown>][] = [
    ["email", async () => { for (const x of m.posts) await byEmail(a.email, { ...x, from: x.auto ? from : `${from} website` }); }],
    ["telegram", () => telegram(a.telegram.token, "sendMessage", { chat_id: a.telegram.chat, text: `${m.title}\n\n${m.text}`.slice(0, 4000), link_preview_options: { is_disabled: true } })],
    ["push", () => byPush(a.push.topic, m.pushTitle ?? m.title, m.short)],
  ];
  const out: LastAlert = {};
  await Promise.all(jobs.filter(([k]) => (only ? k === only : a[k].on)).map(async ([k, go]) => {
    try { await go(); out[k] = { ok: true, note: "Sent", at: Date.now() }; }
    catch (e) { out[k] = { ok: false, note: e instanceof Plain ? e.message : "Something went wrong.", at: Date.now() }; console.error(`Alert by ${k} failed: ${out[k]!.note}`); }
  }));
  if (Object.keys(out).length) await put("alertsLast", { ...(await lastAlerts()), ...out });
  return out;
}
export async function notifyLead(d: Lead, page = "") {
  const text = [`Name: ${d.name}`, d.email && `Email: ${d.email}`, d.company && `Company: ${d.company}`, ...Object.entries(d.extra ?? {}).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`), "", d.message].filter((x) => x !== undefined && x !== "").join("\n"), a = await loadAlerts(), s = await getSettings();
  const out = await deliver(a, null, { title: line(`${d.form}: ${d.kinds.join(", ") || d.name}`).slice(0, 180), pushTitle: `New message: ${line(d.form)}`.slice(0, 180), text, short: "Someone sent a message on your website. Open the admin to read it.", posts: [{ mail: teamMail(d, s, page), to: a.email.to, reply: d.email ? { name: line(d.name), address: d.email } : undefined }] });
  // The thank-you email. At most two a day to one address, so the form can't be used to flood someone.
  if (a.email.on && s.emails.on && d.email && /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(d.email) && (await allow(`reply:${sha(d.email.toLowerCase())}`, 2, 864e5)))
    await byEmail(a.email, { mail: visitorMail(d, s), from: s.business.name, to: d.email, reply: { name: s.business.name, address: s.business.email || a.email.to }, auto: true }).catch((e) => console.error("The thank-you email failed:", e?.message));
  return out;
}
/** Tells the owner about sign-ins from new browsers, locked accounts and changed access. It never contains passwords or codes. */
export async function notifySecurity(title: string, text: string) {
  if (!(await allow("alerts:security", 30, 36e5))) return;
  const a = await loadAlerts(), full = `${text}\n\nIf this was not you or your team, change your password under My account and sign out other devices.`;
  await deliver(a, null, { title, text: full, short: "Open the activity log in your admin.", posts: [{ mail: noticeMail(title, full, await getSettings()), to: a.email.to }] });
}
/** The email test sends both templates to the owner, filled with an example. */
export async function testAlert(a: Alerts, k: AlertKind) {
  const s = await getSettings(), team = teamMail(SAMPLE, s, "/contact/"), guest = visitorMail(SAMPLE, s), tag = (m: Mail) => ({ ...m, subject: `Test: ${m.subject}` });
  return deliver(a, k, { title: "Test alert from your website", text: "It works. New messages from your forms and chat will arrive here.", short: "It works. You'll get an alert here when someone sends a message.", posts: [{ mail: tag(team), to: a.email.to }, { mail: tag(guest), to: a.email.to, auto: true }] });
}
