import { contrast, mix, type Theme } from "./theme";
import type { Lead } from "./notify";
import type { Settings } from "./settings";

/** The two emails: one for the team, one for the visitor. Tables and inline styles, because mail apps ignore most other CSS. */
export type Mail = { subject: string; html: string; text: string };
export type MailText = Settings["emails"];
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const lines = (s: string) => esc(s).replace(/\r?\n/g, "<br>");
const one = (s: string) => s.replace(/[\r\n]+/g, " ").trim();
const FONT = "font-family:'Plus Jakarta Sans',Inter,'Segoe UI',Arial,sans-serif;";

/** Bots write adverts and links into the name field. The visitor email only repeats a name that looks like one. */
export function firstName(name: string) {
  const all = name.trim(), n = all.split(/\s+/)[0] ?? "";
  return all.length <= 60 && !/[\d:/@<>[\]{}\\]|www|\.\w/i.test(all) && /^[\p{L}\p{M}][\p{L}\p{M}'’-]{0,23}$/u.test(n) ? n[0].toUpperCase() + n.slice(1) : "";
}
export const fill = (s: string, name: string) => (name ? s.replaceAll("{name}", name) : s.replace(/[,\s]*\{name\}/g, "")).trim();

type Look = { ink: string; paper: string; accent: string; on: string; edge: string; mut: string; soft: string; line: string };
const look = (t: Theme): Look => ({ ink: t.ink, paper: t.paper, accent: t.accent, on: contrast(t.accent, "#000000") >= contrast(t.accent, "#FFFFFF") ? "#000000" : "#FFFFFF", edge: mix(t.accent, "#000000", 0.66), mut: mix(t.ink, t.paper, 0.71), soft: mix(t.ink, t.paper, 0.047), line: mix(t.ink, t.paper, 0.149) });
export const LOGO = (t: Theme) => `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="204" viewBox="0 0 240 204"><circle cx="120" cy="35" r="35" fill="${t.accent}"/><path fill="${t.paper}" d="M0 204V16Q0 0 12 11L120 112L228 11Q240 0 240 16V204H174V152L128 193Q120 200 112 193L66 152V204Z"/></svg>`;

const button = (c: Look, href: string, label: string, main = false) => `<table role="presentation" class="bt" cellpadding="0" cellspacing="0" style="display:inline-table;margin:0 10px 12px 0"><tr><td style="background:${main ? c.accent : c.ink};border-bottom:5px solid ${main ? c.edge : c.mut}"><a href="${esc(href)}" style="display:block;padding:14px 22px;${FONT}font-size:16px;font-weight:700;color:${main ? c.on : c.paper};text-decoration:none">${esc(label)}</a></td></tr></table>`;
const row = (c: Look, k: string, v: string) => `<tr><td class="k" width="170" valign="top" style="padding:12px 16px 12px 0;border-top:1px solid ${c.line};${FONT}font-size:14px;line-height:22px;color:${c.mut}">${esc(k)}</td><td class="v" valign="top" style="padding:12px 0;border-top:1px solid ${c.line};${FONT}font-size:16px;line-height:22px;font-weight:600;color:${c.ink};word-break:break-word">${v}</td></tr>`;
const table = (rows: string) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>`;

function shell(s: Settings, c: Look, o: { title: string; pre: string; tag: string; head: string; body: string; foot: string }) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(o.title)}</title><style>body{margin:0}a{color:${c.ink}}@media (max-width:600px){.pd{padding-left:22px!important;padding-right:22px!important}.h1{font-size:30px!important;line-height:35px!important}.k,.v{display:block!important;width:auto!important}.k{padding-bottom:0!important}.v{border-top:0!important;padding-top:2px!important}.bt,.bt a{display:block!important;width:100%!important;box-sizing:border-box;text-align:center}.bt tbody,.bt tr,.bt td{display:block!important}}</style></head>
<body style="margin:0;padding:0;background:${c.soft}"><div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(o.pre)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${c.soft}"><tr><td align="center" style="padding:24px 10px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:${c.paper}">
<tr><td class="pd" style="background:${c.ink};padding:26px 36px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td width="54"><img src="cid:logo" width="44" height="37" alt="" style="display:block;border:0"></td><td style="${FONT}font-size:22px;font-weight:800;letter-spacing:-.5px;color:${c.paper}">${esc(s.look.wordmark)}</td><td align="right" style="${FONT}font-size:14px;color:${c.paper}">${esc(o.tag)}</td></tr></table></td></tr>
<tr><td class="pd" style="background:${c.ink};padding:22px 36px 38px"><h1 class="h1" style="margin:0;${FONT}font-size:38px;line-height:43px;letter-spacing:-1.2px;font-weight:800;color:${c.paper};word-break:break-word">${o.head}</h1></td></tr>
<tr><td style="height:8px;line-height:8px;font-size:0;background:${c.accent}">&nbsp;</td></tr>
<tr><td class="pd" style="padding:34px 36px 26px">${o.body}</td></tr>
<tr><td class="pd" style="padding:20px 36px 28px;border-top:1px solid ${c.line};${FONT}font-size:14px;line-height:22px;color:${c.mut}">${o.foot}</td></tr>
</table></td></tr></table></body></html>`;
}

/** For the team: who wrote, what they want, and one press to answer. */
export function teamMail(d: Lead, s: Settings, page = ""): Mail {
  const c = look(s.theme), who = one(d.name) || "Someone", what = d.kinds.join(", "), extra = Object.entries(d.extra ?? {}).filter(([, v]) => v) as [string, string][];
  const phone = extra.find(([k]) => /phone|whatsapp|mobile/i.test(k))?.[1] ?? "", digits = phone.replace(/\D/g, ""), wa = digits.length >= 10 && (phone.trim().startsWith("+") ? digits : "");
  const when = new Date().toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
  const list: [string, string][] = [["Name", who], ["Email", d.email], ["Company", d.company ?? ""], ["Needs", what], ...extra, ["Sent from", page], ["Time", `${when}, India time`]].filter(([, v]) => v) as [string, string][];
  const subject = one(`${d.form === "Chat" ? "New chat message" : `New ${d.form.toLowerCase()}`} from ${who}${what ? `: ${what}` : ""}`).slice(0, 180), hi = encodeURIComponent(`Re: your message to ${s.business.name}`);
  const body = `<p style="margin:0 0 8px;${FONT}font-size:14px;color:${c.mut}">Message</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 26px"><tr><td style="background:${c.soft};border-left:6px solid ${c.accent};padding:18px 20px;${FONT}font-size:18px;line-height:28px;color:${c.ink};word-break:break-word">${lines(d.message || "No message was written.")}</td></tr></table>
<div style="margin:0 0 16px">${d.email ? button(c, `mailto:${d.email}?subject=${hi}`, "Reply by email", true) : ""}${wa ? button(c, `https://wa.me/${wa}`, "Open WhatsApp", !d.email) : ""}${digits.length >= 6 ? button(c, `tel:${phone.trim().startsWith("+") ? "+" : ""}${digits}`, "Call") : ""}</div>${table(list.map(([k, v]) => row(c, k, k === "Email" ? `<a href="mailto:${esc(v)}" style="color:${c.ink}">${esc(v)}</a>` : lines(v))).join(""))}`;
  return { subject, html: shell(s, c, { title: subject, pre: one(d.message).slice(0, 140), tag: d.form, head: `${esc(who.slice(0, 80))} ${d.form === "Chat" ? "left a chat message" : "wants to talk"}`, body, foot: "This message is also saved in your admin under Form entries. Links written by visitors can be unsafe, so check them before you open them." }), text: [...list.map(([k, v]) => `${k}: ${v}`), "", d.message].join("\n") };
}

/** For the visitor. It repeats only choices from our own lists, never free text, so nobody can use the form to send adverts to strangers. */
export function visitorMail(d: Lead, s: Settings): Mail {
  const c = look(s.theme), m = s.emails, b = s.business, n = firstName(d.name), subject = one(fill(m.subject, n)), title = fill(m.title, n), text = fill(m.text, n), steps = m.steps.filter(Boolean).slice(0, 5), picked = (d.picked ?? []).filter(([, v]) => v);
  const h2 = (t: string) => `<h2 style="margin:30px 0 14px;${FONT}font-size:22px;line-height:28px;letter-spacing:-.4px;font-weight:800;color:${c.ink}">${esc(t)}</h2>`, wa = b.whatsapp.replace(/\D/g, "");
  const body = `<p style="margin:0;${FONT}font-size:18px;line-height:29px;color:${c.ink}">${lines(text)}</p>${steps.length ? h2(m.stepsTitle) + table(steps.map((x, i) => `<tr><td width="54" valign="top" style="padding:0 0 14px"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td align="center" width="38" height="38" style="background:${c.accent};${FONT}font-size:18px;font-weight:800;color:${c.on}">${i + 1}</td></tr></table></td><td valign="top" style="padding:6px 0 16px;${FONT}font-size:17px;line-height:26px;color:${c.ink}">${esc(x)}</td></tr>`).join("")) : ""}${picked.length ? h2("What you picked") + table(picked.map(([k, v]) => row(c, k, esc(v))).join("")) : ""}
<p style="margin:30px 0 16px;${FONT}font-size:17px;line-height:26px;color:${c.ink}">${lines(m.more)}</p><div>${wa ? button(c, `https://wa.me/${wa}`, "Message us on WhatsApp", true) : ""}${button(c, `mailto:${b.email}`, "Write an email")}</div>
<p style="margin:18px 0 0;${FONT}font-size:17px;line-height:26px;color:${c.ink}"><b>${esc(b.person)}</b><br><span style="color:${c.mut}">${esc(b.role)}, ${esc(b.name)}</span></p>`;
  return { subject, html: shell(s, c, { title: subject, pre: one(text).slice(0, 140), tag: "", head: esc(title), body, foot: `${esc(b.name)}, ${esc([b.city, b.region].filter(Boolean).join(", "))}. ${esc(b.phone)}<br>You get this email because this address was used in a form on our website. If that was not you, you can ignore it.` }), text: [title, "", text, "", ...(steps.length ? [m.stepsTitle, ...steps.map((x, i) => `${i + 1}. ${x}`), ""] : []), ...(picked.length ? ["What you picked", ...picked.map(([k, v]) => `${k}: ${v}`), ""] : []), m.more, wa ? `WhatsApp: https://wa.me/${wa}` : "", `Email: ${b.email}`, "", b.person, `${b.role}, ${b.name}`].join("\n") };
}

/** A security notice for the owner. */
export function noticeMail(title: string, text: string, s: Settings): Mail {
  const c = look(s.theme);
  return { subject: one(`Security: ${title}`), html: shell(s, c, { title, pre: one(text).slice(0, 140), tag: "Security", head: esc(title), body: `<p style="margin:0;${FONT}font-size:18px;line-height:29px;color:${c.ink};word-break:break-word">${lines(text)}</p>`, foot: "You get this because alerts are on in your website admin. This email never asks for a password." }), text: `${title}\n\n${text}` };
}

/** Used for the previews and the test. */
export const SAMPLE: Lead = { form: "Project brief", name: "Asha Patel", email: "asha@example.com", company: "Patel Dental", kinds: ["AI agent", "WordPress site"], message: "We get the same ten questions on WhatsApp every day.\nCan an AI agent answer them and book appointments?", extra: { Budget: "$1k to $3k", "When do you want to launch?": "within a month", "Phone or WhatsApp": "+91 98765 43210" }, picked: [["What do you need?", "AI agent, WordPress site"], ["Budget", "$1k to $3k"], ["When do you want to launch?", "within a month"]] };
