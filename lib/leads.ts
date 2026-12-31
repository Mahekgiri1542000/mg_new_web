import "server-only";
import { after } from "next/server";
import { all, allow, run } from "./db";
import { clientIp } from "./auth";
import { seal, sha, unseal } from "./crypto";
import { notifyLead, type Lead } from "./notify";

export const visitorKey = async () => sha((await clientIp()) + (process.env.AUTH_SECRET ?? ""));
export const TOO_MANY = "Too many messages in a short time. Please try again in an hour, or email us.";

/* ---------- encryption ---------- */
/** What visitors write is encrypted in the database (AES-256-GCM). A stolen copy is useless without AUTH_SECRET, which is kept outside it. */
const MARK = "enc1:", SECRET = ["name", "email", "company", "message", "extra"] as const;
const shut = (v: string) => MARK + seal(v);
function open(v: string, k: string) {
  if (!v?.startsWith(MARK)) return v ?? "";
  try { return unseal(v.slice(MARK.length)); } catch { return k === "extra" ? "{}" : k === "email" ? "" : "Can't be read. Was AUTH_SECRET changed?"; }
}
/** Messages saved before encryption was added. Each one is checked before the readable copy is replaced. */
async function shutOld() {
  const old = await all<any>(`SELECT id,${SECRET.join(",")} FROM leads WHERE message NOT LIKE '${MARK}%' LIMIT 5000`);
  if (old.length) await run("DELETE FROM settings WHERE key='leads_wiped'");
  for (const r of old) {
    const next = SECRET.map((k) => shut(String(r[k] ?? "")));
    if (SECRET.some((k, i) => open(next[i], k) !== String(r[k] ?? ""))) throw new Error("Encryption check failed. The message was left as it was.");
    await run(`UPDATE leads SET ${SECRET.map((k) => `${k}=?`).join(",")} WHERE id=?`, [...next, r.id]);
  }
  // Rebuilds the file, so no readable traces stay behind in its unused parts.
  // The note is only written after it worked, so a failed try is repeated next time.
  if (!(await all("SELECT key FROM settings WHERE key='leads_wiped'")).length) { await run("VACUUM"); await run("INSERT OR IGNORE INTO settings(key,value) VALUES('leads_wiped','true')"); }
}
export type LeadRow = { id: number; name: string; email: string; company: string; kinds: string; message: string; extra: string; page: string; form: string; status: string; created_at: number };
/** Newest first, readable. Only call this after checking the "leads" permission. */
export async function readLeads(limit: number, form = ""): Promise<LeadRow[]> {
  await shutOld().catch((e) => console.error("Old messages are not encrypted yet:", e?.message));
  const rows = await all<LeadRow>(`SELECT * FROM leads ${form ? "WHERE form=?" : ""} ORDER BY id DESC LIMIT ?`, form ? [form, limit] : [limit]);
  return rows.map((r) => ({ ...r, ...Object.fromEntries(SECRET.map((k) => [k, open(r[k], k)])) }));
}

/* ---------- saving ---------- */
/** Adverts: a web address as the name, forum link code, or a pile of links. They are kept under "spam", without an alert. */
export function looksLikeSpam(d: Lead) {
  const text = [d.message, d.company, ...Object.values(d.extra ?? {})].join("\n");
  return /https?:|www\.|\[url|<a\s/i.test(d.name) || /\[url[=\]]|<a\s+href/i.test(text) || (text.match(/https?:\/\/|www\./gi)?.length ?? 0) > 6;
}
/** Saves a message, then sends the alerts after the visitor has their answer. Returns false when someone sends too many. */
export async function saveLead(d: Lead, page: string) {
  if (!(await allow(`lead:${await visitorKey()}`, 5, 36e5))) return false;
  // The same text again and again, from any address, is a program.
  const spam = looksLikeSpam(d) || (d.message.length > 20 && !(await allow(`same:${sha(d.message.toLowerCase().replace(/\s+/g, " ") + (process.env.AUTH_SECRET ?? ""))}`, 3, 864e5)));
  await run("INSERT INTO leads(name,email,company,kinds,message,extra,page,form,status,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)", [shut(d.name), shut(d.email), shut(d.company ?? ""), d.kinds.join(", "), shut(d.message), shut(JSON.stringify(d.extra ?? {})), page, d.form, spam ? "spam" : "new", Date.now()]);
  // A flood must not use up the mailbox's daily sending limit. The messages themselves are all saved.
  if (!spam && (await allow("alerts:all", 60, 36e5))) after(() => notifyLead(d, page).catch((e) => console.error("Message saved, but the alerts failed:", e?.message)));
  return true;
}
