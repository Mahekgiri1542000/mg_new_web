"use server";
import { randomBytes, randomInt } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { tellSearch } from "@/lib/indexnow";
import { cookies } from "next/headers";
import { after } from "next/server";
import { redirect } from "next/navigation";
import * as OTPAuth from "otpauth";
import QRCode from "qrcode";
import { createHmac } from "node:crypto";
import { all, allow, audit, clearHits, one, run } from "@/lib/db";
import { authorize, clientIp, endOtherSessions, endSession, getUser, startSession, type User } from "@/lib/auth";
import { checkPassword, hashPassword, passwordProblem, seal, sha, unseal } from "@/lib/crypto";
import { cleanBlocks, cleanFields, safeUrl, slugify } from "@/lib/clean";
import { SEO_FIELDS, TYPES, isType, pathOf, type TypeKey } from "@/lib/schema";
import { LINK_FIELDS, MENU_FIELDS, MENU_TEXT, SETTING_GROUPS, SITE_FIELDS } from "@/lib/settings";
import { ROLES, can, cleanUsername, needsTwoStep, usernameOk, type Permission, type Role } from "@/lib/roles";
import { UPLOADS } from "@/lib/uploads";
import { getSettings } from "@/lib/content";
import { HAS_OPTIONS, cleanForms } from "@/lib/forms";
import { cleanTheme, themeProblem } from "@/lib/theme";
import { GATE_COOKIE, gateOpen } from "@/lib/gate";
import { readLeads } from "@/lib/leads";
import { loadAlerts, notifySecurity, saveAlertsRow, telegram, testAlert, type AlertKind, type Alerts } from "@/lib/notify";

export type Result = { ok: boolean; note: string; id?: number; src?: string; at?: number; [k: string]: unknown };
const no = (note: string): Result => ({ ok: false, note }), yes = (note: string, x: object = {}): Result => ({ ok: true, note, ...x });
/** Checks permission first, then runs. Unexpected errors are logged and never shown in detail. */
async function guard(p: Permission, fn: (u: User) => Promise<Result>): Promise<Result> {
  let u: User;
  try { u = await authorize(p); } catch (e) { return no((e as Error).message); }
  try { return await fn(u); } catch (e) { console.error(e); return no("Something went wrong and nothing was saved. Please try again."); }
}
const log = async (u: User, action: string, detail = "") => audit(u.name, action, detail, await clientIp());
/** Sent after the answer, so it neither slows the action nor shows whether an account exists. */
const warn = (title: string, text: string) => after(() => notifySecurity(title, text).catch((e) => console.error("The security alert failed:", e?.message)));
const refresh = () => revalidatePath("/", "layout");

/* ---------- signing in ---------- */
const DUMMY = hashPassword("not-a-real-password");
const otp = (secret: string, email: string) => new OTPAuth.TOTP({ issuer: "Mahek Giri", label: email, secret: OTPAuth.Secret.fromBase32(secret) });
/** Accepts each code once, so a code someone watched you type cannot be used again. */
async function codeOk(userId: number, email: string, sealed: string, code: string) {
  const c = code.replace(/\s/g, "");
  if (!/^\d{6}$/.test(c)) return false;
  const delta = otp(unseal(sealed), email).validate({ token: c, window: 1 });
  if (delta === null) return false;
  const step = Math.floor(Date.now() / 30000) + delta;
  return (await run("UPDATE users SET totp_last=? WHERE id=? AND totp_last<?", [step, userId, step])).changes === 1;
}
/** Ten one-time codes for when the phone is lost. Only scrambled copies are stored. */
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
async function newBackupCodes(userId: number) {
  const codes = Array.from({ length: 10 }, () => { const c = Array.from({ length: 10 }, () => LETTERS[randomInt(LETTERS.length)]).join(""); return `${c.slice(0, 5)}-${c.slice(5)}`; });
  await run("UPDATE users SET backup=? WHERE id=?", [JSON.stringify(codes.map((c) => sha(c.replace("-", "")))), userId]);
  return codes;
}
async function useBackupCode(userId: number, code: string) {
  const h = sha(code.toUpperCase().replace(/[^A-Z0-9]/g, "")), r = await one<{ backup: string }>("SELECT backup FROM users WHERE id=?", [userId]), list: string[] = JSON.parse(r?.backup || "[]");
  if (!list.includes(h)) return false;
  return (await run("UPDATE users SET backup=? WHERE id=? AND backup=?", [JSON.stringify(list.filter((x) => x !== h)), userId, r!.backup])).changes === 1;
}
export async function login(f: { email: string; password: string; code?: string }): Promise<Result> {
  if (!gateOpen((await cookies()).get(GATE_COOKIE)?.value)) return no("Those sign-in details don't match.");
  const typed = String(f.email ?? "").trim().toLowerCase().slice(0, 200), pw = String(f.password ?? "").slice(0, 200), ip = await clientIp();
  const u = await one<{ id: number; email: string; name: string; pass: string; active: number; totp: string; totp_on: number }>("SELECT id,email,name,pass,active,totp,totp_on FROM users WHERE email=? OR username=?", [typed, typed]);
  // Counted per account, so switching between email and username gives no extra guesses.
  const email = u?.email ?? typed, okIp = await allow(`ip:${ip}`, 30, 9e5), okUser = await allow(`login:${email}`, 5, 9e5), okDay = await allow(`ipday:${ip}`, 100, 864e5);
  if (!okUser && u && (await allow(`locked:${email}`, 1, 36e5))) { await audit(null, "Locked for 15 minutes after wrong passwords", email, ip); warn("Someone is guessing a password", `The account ${email} was locked for 15 minutes after repeated wrong tries.\nNetwork address: ${ip || "unknown"}`); }
  if (!okIp || !okUser || !okDay) return no("Too many attempts. Wait 15 minutes, then try again.");
  const good = await checkPassword(pw, u?.pass ?? (await DUMMY));
  if (!u || !u.active || !good) { await audit(null, "Failed sign-in", email, ip); return no("Those sign-in details don't match."); }
  if (u.totp_on) {
    if (!f.code) return { ok: false, note: "", needCode: true };
    const code = String(f.code).slice(0, 20), byApp = await codeOk(u.id, email, u.totp, code), byBackup = !byApp && (await useBackupCode(u.id, code));
    if (byBackup) await audit(u.name, "Used a backup code", email, ip);
    if (!byApp && !byBackup) { await audit(u.name, "Failed sign-in code", email, ip); return { ok: false, note: "That code didn't work. Wait for the next one and try again.", needCode: true }; }
  }
  await clearHits(`login:${email}`);
  await run("UPDATE users SET last_login=? WHERE id=?", [Date.now(), u.id]);
  await startSession(u.id); await audit(u.name, "Signed in", email, ip);
  const jar = await cookies(), seen = createHmac("sha256", process.env.AUTH_SECRET || "").update(`known:${u.id}`).digest("base64url").slice(0, 32), name = `${GATE_COOKIE.replace(/door$/, "seen")}-${u.id}`;
  if (jar.get(name)?.value !== seen) { warn("New sign-in to your website admin", `${u.name} (${email}) signed in with a browser we have not seen before.\nNetwork address: ${ip || "unknown"}`); }
  jar.set(name, seen, { httpOnly: true, secure: name.startsWith("__Host-"), sameSite: "strict", path: "/", maxAge: 365 * 86400 });
  return yes("");
}
export async function logout() { await endSession(); redirect("/admin/login/"); }

export async function changePassword(f: { current?: string; next: string }): Promise<Result> {
  const u = await getUser(); if (!u) return no("Please sign in again.");
  if (!(await allow(`pw:${u.id}`, 8, 9e5))) return no("Too many attempts. Wait 15 minutes, then try again.");
  const row = await one<{ pass: string }>("SELECT pass FROM users WHERE id=?", [u.id]);
  if (!u.must_change && !(await checkPassword(String(f.current ?? ""), row!.pass))) return no("Your current password is not right.");
  const bad = passwordProblem(String(f.next ?? ""), u.email); if (bad) return no(bad);
  if (await checkPassword(f.next, row!.pass)) return no("Choose a password you haven't used here.");
  await run("UPDATE users SET pass=?,must_change=0 WHERE id=?", [await hashPassword(f.next), u.id]);
  await endOtherSessions(u.id, u.sid); await log(u, "Changed own password"); warn("A password was changed", `${u.name} (${u.email}) changed their password.`);
  return yes("Password changed. Other devices were signed out.");
}
/** Setting up two-step sign-in has to work before the other actions do, so it has its own check. */
async function mine(fn: (u: User) => Promise<Result>): Promise<Result> {
  const u = await getUser(); if (!u || u.must_change) return no("Please sign in again.");
  try { return await fn(u); } catch (e) { console.error(e); return no("Something went wrong and nothing was saved. Please try again."); }
}
const samePassword = async (u: User, pw: string) => checkPassword(String(pw).slice(0, 200), (await one<{ pass: string }>("SELECT pass FROM users WHERE id=?", [u.id]))!.pass);
/** With two-step sign-in on, the password alone is not enough to change it. A backup code also works. */
async function sameCode(u: User, code: string) {
  if (!u.totp_on) return true;
  const r = await one<{ totp: string }>("SELECT totp FROM users WHERE id=?", [u.id]), c = String(code ?? "").slice(0, 20);
  return !!r?.totp && ((await codeOk(u.id, u.email, r.totp, c)) || (await useBackupCode(u.id, c)));
}
const BADCODE = "That code didn't work. Wait for the next one and try again.";
export async function setUsername(value: string): Promise<Result> {
  return mine(async (u) => {
    const name = cleanUsername(value);
    if (name && !usernameOk(name)) return no("Use 3 to 30 letters, numbers, dots, dashes or underscores.");
    if (name && (await one("SELECT id FROM users WHERE username=? AND id<>?", [name, u.id]))) return no("That username is taken.");
    await run("UPDATE users SET username=? WHERE id=?", [name || null, u.id]); await log(u, "Changed own username", name || "removed"); return yes(name ? "Username saved. You can sign in with it now." : "Username removed.");
  });
}
export async function startTwoStep(): Promise<Result> {
  return mine(async (u) => {
    if (u.totp_on) return no("Two-step sign-in is already on.");
    const secret = new OTPAuth.Secret({ size: 20 }).base32;
    await run("UPDATE users SET totp=? WHERE id=? AND totp_on=0", [seal(secret), u.id]);
    return yes("", { secret, qr: await QRCode.toDataURL(otp(secret, u.email).toString(), { margin: 2, width: 240 }) });
  });
}
export async function confirmTwoStep(code: string): Promise<Result> {
  return mine(async (u) => {
    if (u.totp_on) return no("Two-step sign-in is already on.");
    if (!(await allow(`2fa:${u.id}`, 10, 9e5))) return no("Too many attempts. Wait 15 minutes.");
    const r = await one<{ totp: string }>("SELECT totp FROM users WHERE id=?", [u.id]);
    if (!r?.totp || !(await codeOk(u.id, u.email, r.totp, String(code)))) return no("That code didn't match. Try the newest one in your app.");
    const codes = await newBackupCodes(u.id);
    await run("UPDATE users SET totp_on=1 WHERE id=?", [u.id]); await endOtherSessions(u.id, u.sid); await log(u, "Turned on two-step sign-in");
    return yes("Two-step sign-in is on.", { codes });
  });
}
/** Turns it off. Super admins and admins are then asked to set up their new phone straight away. */
export async function stopTwoStep(password: string, code: string): Promise<Result> {
  return mine(async (u) => {
    if (!(await allow(`pw:${u.id}`, 8, 9e5))) return no("Too many attempts. Wait 15 minutes, then try again.");
    if (!(await samePassword(u, password))) return no("That password is not right.");
    if (!(await sameCode(u, code))) return no(BADCODE);
    await run("UPDATE users SET totp=NULL,totp_on=0,backup='[]' WHERE id=?", [u.id]); await log(u, needsTwoStep(u.role) ? "Started moving two-step sign-in to a new phone" : "Turned off two-step sign-in"); warn("Two-step sign-in was removed", `${u.name} (${u.email}) removed two-step sign-in from their account, or is moving it to a new phone.`);
    return yes("Two-step sign-in is off.");
  });
}
export async function freshBackupCodes(password: string, code: string): Promise<Result> {
  return mine(async (u) => {
    if (!u.totp_on) return no("Turn on two-step sign-in first.");
    if (!(await allow(`pw:${u.id}`, 8, 9e5))) return no("Too many attempts. Wait 15 minutes, then try again.");
    if (!(await samePassword(u, password))) return no("That password is not right.");
    if (!(await sameCode(u, code))) return no(BADCODE);
    const codes = await newBackupCodes(u.id); await log(u, "Made new backup codes"); return yes("New codes made. The old ones no longer work.", { codes });
  });
}
export async function signOutOthers(): Promise<Result> { return guard("write", async (u) => { await endOtherSessions(u.id, u.sid); await log(u, "Signed out other devices"); return yes("Other devices were signed out."); }); }

/* ---------- content ---------- */
type Input = { id?: number; type: string; slug: string; title: string; status: string; publishAt?: number | null; data: any; seo: any; seen?: number };
const RESERVED = /^(admin|api|media|og|_next|art|sitemap|robots|llms|feed)(\/|$)/;
const mayEdit = (u: User, r: { type: string; author_id: number | null; status: string } | undefined, type: string) => u.role !== "author" || (type === "post" && (!r || (r.author_id === u.id && r.status !== "published")));
async function addRedirectRow(from: string, to: string) {
  if (from === to) return;
  await run("DELETE FROM redirects WHERE source=?", [to]);
  await run("UPDATE redirects SET target=? WHERE target=?", [to, from]);
  await run("INSERT INTO redirects(source,target,created_at) VALUES(?,?,?) ON CONFLICT(source) DO UPDATE SET target=excluded.target", [from, to, Date.now()]);
}
export async function saveItem(x: Input): Promise<Result> {
  return guard("write", async (u) => {
    if (!isType(x.type)) return no("Unknown content type.");
    const type: TypeKey = x.type, T = TYPES[type];
    const old = x.id ? await one<any>("SELECT * FROM content WHERE id=? AND type=?", [Number(x.id), type]) : undefined;
    if (x.id && !old) return no("This item no longer exists.");
    if (!mayEdit(u, old, type)) return no("Authors can only edit their own draft posts.");
    if (old && x.seen && old.updated_at !== x.seen) return no("Someone else saved this while you were editing. Reload the page to see their version first.");
    const title = String(x.title ?? "").trim().slice(0, 200); if (!title) return no("Add a title first.");
    const home = old?.type === "page" && old.slug === "home";
    const slug = home ? "home" : slugify(String(x.slug || title), type === "page" || type === "location");
    if (!slug) return no("Add an address using letters or numbers.");
    if (T.prefix === "" && (RESERVED.test(slug) || (/^(blog|services|work)\//.test(slug)))) return no("That address is reserved. Please choose another.");
    const clash = (T.prefix === "" ? await one("SELECT id FROM content WHERE type IN ('page','location') AND slug=? AND id<>?", [slug, old?.id ?? 0]) : await one("SELECT id FROM content WHERE type=? AND slug=? AND id<>?", [type, slug, old?.id ?? 0]));
    if (clash) return no("Another item already uses that address.");
    const seo = cleanFields(SEO_FIELDS, x.seo); if (seo.schema) try { JSON.parse(seo.schema); } catch { return no("The extra schema is not valid JSON."); }
    const data: any = cleanFields(T.fields, x.data); if (T.blocks) data.blocks = cleanBlocks(x.data?.blocks);
    const status = x.status === "published" && can(u.role, "publish") ? "published" : "draft";
    if (home && status !== "published") return no("The home page has to stay published.");
    const now = Date.now(), when = Number(x.publishAt) || 0, pub = status === "published" ? (when > 0 ? when : old?.published_at && old.published_at <= now ? old.published_at : now) : old?.published_at ?? null;
    let id = old?.id as number;
    if (old) {
      await run("INSERT INTO revisions(content_id,snapshot,user_name,created_at) VALUES(?,?,?,?)", [id, JSON.stringify({ title: old.title, slug: old.slug, data: old.data, seo: old.seo }), u.name, now]);
      await run("DELETE FROM revisions WHERE content_id=? AND id NOT IN (SELECT id FROM revisions WHERE content_id=? ORDER BY id DESC LIMIT 25)", [id, id]);
      await run("UPDATE content SET slug=?,title=?,status=?,data=?,seo=?,published_at=?,updated_at=? WHERE id=?", [slug, title, status, JSON.stringify(data), JSON.stringify(seo), pub, now, id]);
      if (old.slug !== slug && old.status === "published") await addRedirectRow(pathOf(type, old.slug), pathOf(type, slug));
    } else {
      const s = await one<{ n: number }>("SELECT COALESCE(MAX(sort),-1)+1 n FROM content WHERE type=?", [type]);
      id = (await run("INSERT INTO content(type,slug,title,status,sort,data,seo,author_id,published_at,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)", [type, slug, title, status, s!.n, JSON.stringify(data), JSON.stringify(seo), u.id, pub, now, now])).id;
    }
    await log(u, `${old ? "Updated" : "Created"} ${T.one}${status === "published" ? "" : " (draft)"}`, title); refresh();
    if (status === "published" && pub! <= now && !seo.noindex) after(() => tellSearch([pathOf(type, slug)]));
    return yes(status === "published" ? (pub! > now ? "Scheduled." : "Published.") : "Draft saved.", { id, at: now, slug, status });
  });
}
export async function deleteItem(id: number): Promise<Result> {
  return guard("write", async (u) => {
    const r = await one<any>("SELECT * FROM content WHERE id=?", [Number(id)]); if (!r) return no("Already deleted.");
    if (!mayEdit(u, r, r.type)) return no("Your role does not allow this.");
    if (r.type === "page" && r.slug === "home") return no("The home page can't be deleted.");
    await run("DELETE FROM revisions WHERE content_id=?", [r.id]); await run("DELETE FROM content WHERE id=?", [r.id]);
    await log(u, `Deleted ${TYPES[r.type as TypeKey].one}`, r.title); refresh(); return yes("Deleted.");
  });
}
export async function duplicateItem(id: number): Promise<Result> {
  return guard("write", async (u) => {
    const r = await one<any>("SELECT * FROM content WHERE id=?", [Number(id)]); if (!r) return no("Not found.");
    if (u.role === "author" && (r.type !== "post" || r.author_id !== u.id)) return no("Authors can only copy their own posts.");
    let slug = `${r.slug}-copy`, n = 2; while (await one("SELECT id FROM content WHERE slug=?", [slug])) slug = `${r.slug}-copy-${n++}`;
    const d = JSON.parse(r.data); if (d.lang) d.lang = ""; const now = Date.now();
    const x = await run("INSERT INTO content(type,slug,title,status,sort,data,seo,author_id,created_at,updated_at) VALUES(?,?,?,'draft',?,?,?,?,?,?)", [r.type, slug, `${r.title} (copy)`, r.sort + 1, JSON.stringify(d), r.seo, u.id, now, now]);
    await log(u, "Copied", r.title); return yes("Copied as a draft.", { id: x.id });
  });
}
export async function moveItem(id: number, by: 1 | -1): Promise<Result> {
  return guard("publish", async () => {
    const r = await one<{ type: string }>("SELECT type FROM content WHERE id=?", [Number(id)]); if (!r) return no("Not found.");
    const ids = (await all<{ id: number }>("SELECT id FROM content WHERE type=? ORDER BY sort,id", [r.type])).map((x) => x.id), i = ids.indexOf(Number(id)), j = i + (by === 1 ? 1 : -1);
    if (j < 0 || j >= ids.length) return yes("");
    [ids[i], ids[j]] = [ids[j], ids[i]]; for (const [n, x] of ids.entries()) await run("UPDATE content SET sort=? WHERE id=?", [n, x]);
    refresh(); return yes("Order saved.");
  });
}
export async function getRevision(id: number): Promise<Result> {
  return guard("write", async (u) => {
    const r = await one<any>("SELECT r.snapshot,c.type,c.author_id,c.status FROM revisions r JOIN content c ON c.id=r.content_id WHERE r.id=?", [Number(id)]); if (!r) return no("Not found.");
    if (!mayEdit(u, r, r.type)) return no("Your role does not allow this.");
    const s = JSON.parse(r.snapshot); return yes("Older version loaded. Save to keep it.", { title: s.title, data: JSON.parse(s.data), seo: JSON.parse(s.seo) });
  });
}

/* ---------- menus, settings, redirects ---------- */
const setKey = (k: string, v: unknown) => run("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", [k, JSON.stringify(v)]);
const MENUS = { header: LINK_FIELDS, footerPages: LINK_FIELDS, footerServices: LINK_FIELDS, menuServices: MENU_FIELDS, menuWork: SITE_FIELDS };
export async function saveMenus(x: Record<string, unknown>): Promise<Result> {
  return guard("menus", async (u) => {
    for (const [k, fields] of Object.entries(MENUS)) if (k in x) await setKey(k, (Array.isArray(x[k]) ? x[k] as any[] : []).slice(0, 24).map((l) => cleanFields(fields, l)).filter((l: any) => l.label && l.href));
    if (x.menuText) await setKey("menuText", cleanFields(MENU_TEXT, x.menuText as any));
    await log(u, "Updated menus"); refresh(); return yes("Menus saved.");
  });
}
/* ---------- design ---------- */
export async function saveTheme(raw: unknown): Promise<Result> {
  return guard("settings", async (u) => {
    const next = cleanTheme(raw), bad = themeProblem(next); if (bad) return no(bad);
    const s = await getSettings(), now = cleanTheme(s.theme);
    if (JSON.stringify(now) !== JSON.stringify(next)) await setKey("themePast", [now, ...s.themePast.map(cleanTheme)].slice(0, 20));
    await setKey("theme", next); await log(u, "Changed the site design", `${next.ink} ${next.paper} ${next.accent}, ${next.head} and ${next.body}`); refresh(); return yes("The whole website now uses this design.");
  });
}
export async function undoTheme(): Promise<Result> {
  return guard("settings", async (u) => {
    const s = await getSettings(), [last, ...rest] = s.themePast; if (!last) return no("There is nothing to undo.");
    await setKey("theme", cleanTheme(last)); await setKey("themePast", rest); await log(u, "Undid a design change"); refresh(); return yes("Back to the previous design.", { theme: cleanTheme(last) });
  });
}
export async function savePalettes(raw: unknown): Promise<Result> {
  return guard("settings", async (u) => {
    const list = (Array.isArray(raw) ? raw : []).slice(0, 40).map((p: any) => { const t = cleanTheme(p); return { name: String(p?.name ?? "").trim().slice(0, 60) || "My colours", ink: t.ink, paper: t.paper, accent: t.accent }; });
    await setKey("palettes", list); await log(u, "Updated saved colour combinations"); return yes("Saved.");
  });
}
export async function saveForms(raw: unknown): Promise<Result> {
  return guard("settings", async (u) => {
    const forms = cleanForms(raw), empty = forms.flatMap((f) => f.fields.filter((q) => HAS_OPTIONS.includes(q.kind) && !q.options.length).map((q) => `“${q.label}” in ${f.name}`))[0];
    if (empty) return no(`Add at least one option to ${empty}.`);
    await setKey("forms", forms); await log(u, "Updated forms", forms.map((f) => f.name).join(", ")); refresh(); return yes("Forms saved and live.", { forms });
  });
}
/** Every matching entry as a spreadsheet file. */
export async function exportEntries(form: string): Promise<Result> {
  return guard("leads", async (u) => {
    const rows = await readLeads(100000, form ? String(form) : ""), keys = [...new Set(rows.flatMap((r) => Object.keys(JSON.parse(r.extra))))];
    // A leading quote stops spreadsheet programs from running an answer as a formula.
    const cell = (v: unknown) => { let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; return `"${s.replace(/"/g, '""')}"`; };
    const csv = [["Date", "Form", "Status", "Name", "Email", "Company", "Type", "Message", ...keys, "Sent from"], ...rows.map((r) => { const x = JSON.parse(r.extra); return [new Date(r.created_at).toISOString(), r.form, r.status, r.name, r.email, r.company, r.kinds, r.message, ...keys.map((k) => x[k]), r.page]; })].map((l) => l.map(cell).join(",")).join("\r\n");
    await log(u, "Exported form entries", `${rows.length} entries`); return yes(`${rows.length} entries exported.`, { csv });
  });
}
export async function saveSettings(key: string, data: unknown): Promise<Result> {
  return guard("settings", async (u) => { const g = SETTING_GROUPS.find((x) => x.key === key); if (!g) return no("Unknown settings."); await setKey(key, cleanFields(g.fields, data)); await log(u, "Updated settings", g.name); refresh(); return yes("Settings saved."); });
}
/* ---------- alerts ---------- */
const KINDS_OF_ALERT = ["email", "telegram", "push"];
const isKind = (k: unknown): k is AlertKind => KINDS_OF_ALERT.includes(k as string);
const MAIL = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/;
/** Saves one channel. An empty password or key keeps the stored one, because stored ones are never sent to the browser. */
export async function saveAlert(kind: string, raw: any): Promise<Result> {
  return guard("users", async (u) => {
    if (!isKind(kind)) return no("Unknown alert."); const a = structuredClone(await loadAlerts()), s = (v: unknown, n = 200) => String(v ?? "").trim().slice(0, n), on = raw?.on === true;
    if (kind === "email") {
      const host = s(raw.host).toLowerCase(), port = Number(raw.port), user = s(raw.user), to = s(raw.to), same = host === a.email.host && user === a.email.user, pass = s(raw.pass) || (same ? a.email.pass : "");
      if (on || host || user) {
        if (!/^(?=.{4,200}$)([a-z0-9-]+\.)+[a-z]{2,}$/.test(host)) return no("Add a mail server like smtp.gmail.com."); if (![465, 587, 2525].includes(port)) return no("The port is usually 465 or 587.");
        if (!MAIL.test(user)) return no("Add the full email address that sends the alerts."); if (!MAIL.test(to)) return no("Add the email address that gets the alerts."); if (!pass) return no("Add the email password.");
      }
      a.email = { on, host, port, user, to, pass };
    }
    if (kind === "telegram") {
      const token = s(raw.token) || a.telegram.token; if (token && !/^\d{5,20}:[\w-]{20,80}$/.test(token)) return no("That doesn't look like a bot key. It looks like 123456789:ABC… in the message from BotFather.");
      if (token !== a.telegram.token) a.telegram = { on: false, token, chat: "", who: "" };
      if (on && !a.telegram.chat) return no("Connect your Telegram first."); a.telegram.on = on;
    }
    if (kind === "push") a.push = { on, topic: a.push.topic || `mg-${randomBytes(18).toString("base64url").replace(/[^a-zA-Z0-9]/g, "x")}` };
    await saveAlertsRow(a); await log(u, "Changed alerts", `${kind} ${on ? "on" : "off"}`); warn("Alert settings were changed", `${u.name} saved the ${kind} alert, which is now ${on ? "on" : "off"}.`); return yes(on ? "Saved. Send a test to check it." : "Saved. This alert is off.");
  });
}
/** Finds the chat of the person who pressed Start in the new bot. */
export async function connectTelegram(rawToken: string, code: string): Promise<Result> {
  return guard("users", async (u) => {
    const a: Alerts = structuredClone(await loadAlerts()), token = String(rawToken ?? "").trim() || a.telegram.token; if (!/^\d{5,20}:[\w-]{20,80}$/.test(token)) return no("Paste the bot key from BotFather first."); if (!/^\d{6}$/.test(String(code))) return no("Reload the page and try again.");
    let list: any[]; try { list = await telegram(token, "getUpdates", { limit: 100, allowed_updates: ["message"] }); } catch (e) { return no((e as Error).message); }
    // The code proves the message came from the owner and not from a stranger who found the bot.
    const m = list.map((x) => x.message).filter((x) => x?.chat?.type === "private" && String(x.text ?? "").includes(code)).pop(); if (!m) return no(`Send ${code} to your bot in Telegram, then press Connect again.`);
    a.telegram = { on: true, token, chat: String(m.chat.id), who: String(m.chat.first_name || m.chat.username || "you").slice(0, 60) };
    await saveAlertsRow(a); await log(u, "Connected Telegram alerts", a.telegram.who); return yes(`Connected to ${a.telegram.who}. Alerts are on.`);
  });
}
export async function tryAlert(kind: string): Promise<Result> {
  return guard("users", async (u) => {
    if (!isKind(kind)) return no("Unknown alert."); if (!(await allow(`alert-test:${u.id}`, 20, 36e5))) return no("Too many tests. Try again in an hour.");
    const a = await loadAlerts(), ready = kind === "email" ? a.email.host && a.email.to : kind === "telegram" ? a.telegram.chat : a.push.topic; if (!ready) return no("Set this up and save it first.");
    const r = (await testAlert(a, kind))[kind]!; return r.ok ? yes(kind === "email" ? "Two test emails sent: yours and the one visitors get. Check that they arrived." : "Test sent. Check that it arrived.") : no(r.note);
  });
}
export async function addRedirect(from: string, to: string): Promise<Result> {
  return guard("redirects", async (u) => {
    const s = `/${slugify(String(from).replace(/^https?:\/\/[^/]+/, ""), true)}/`, t = safeUrl(to);
    if (s === "//" || !t || t.startsWith("#")) return no("Add an old address and a full new address."); if (s === t) return no("Both addresses are the same.");
    await addRedirectRow(s, t); await log(u, "Added redirect", `${s} to ${t}`); refresh(); return yes("Redirect added.");
  });
}
export async function deleteRedirect(id: number): Promise<Result> { return guard("redirects", async (u) => { await run("DELETE FROM redirects WHERE id=?", [Number(id)]); await log(u, "Deleted redirect"); refresh(); return yes("Redirect deleted."); }); }

/* ---------- media ---------- */
export async function uploadMedia(fd: FormData): Promise<Result> {
  return guard("media", async (u) => {
    const f = fd.get("file"); if (!(f instanceof File) || !f.size) return no("Choose a picture first."); if (f.size > 10 * 1024 * 1024) return no("Pictures can be up to 10 MB.");
    const sharp = (await import("sharp")).default; let out;
    try {
      const img = sharp(Buffer.from(await f.arrayBuffer()), { limitInputPixels: 60_000_000 }), m = await img.metadata();
      if (!["jpeg", "png", "webp", "avif", "heif", "gif"].includes(m.format ?? "")) return no("Use a JPG, PNG, WebP, AVIF or GIF picture.");
      // Always re-encoded: this strips location data and anything hidden in the file.
      out = await img.rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
    } catch { return no("That file could not be read as a picture."); }
    const name = f.name.replace(/\.[^.]+$/, "").slice(0, 100), file = `${slugify(name).slice(0, 50) || "image"}-${randomBytes(4).toString("hex")}.webp`, src = `/media/${file}`;
    await mkdir(UPLOADS, { recursive: true }); await writeFile(path.join(UPLOADS, file), out.data);
    const r = await run("INSERT INTO media(src,name,alt,w,h,size,user_id,created_at) VALUES(?,?,?,?,?,?,?,?)", [src, name, String(fd.get("alt") ?? "").slice(0, 300), out.info.width, out.info.height, out.info.size, u.id, Date.now()]);
    await log(u, "Uploaded picture", name); return yes("Picture added.", { id: r.id, src });
  });
}
export async function saveAlt(id: number, alt: string): Promise<Result> { return guard("media", async (u) => {
  const m = await one<{ user_id: number | null }>("SELECT user_id FROM media WHERE id=?", [Number(id)]); if (!m) return no("Not found.");
  if (!can(u.role, "publish") && m.user_id !== u.id) return no("You can only describe pictures you uploaded.");
  await run("UPDATE media SET alt=? WHERE id=?", [String(alt).slice(0, 300), Number(id)]); return yes("Description saved.");
}); }
export async function deleteMedia(id: number): Promise<Result> {
  return guard("publish", async (u) => {
    const m = await one<{ src: string; name: string }>("SELECT src,name FROM media WHERE id=?", [Number(id)]); if (!m) return no("Already deleted.");
    const used = await one<{ title: string }>("SELECT title FROM content WHERE instr(data,?)>0 OR instr(seo,?)>0", [m.src, m.src]); if (used) return no(`Still used in “${used.title}”. Remove it there first.`);
    await unlink(path.join(UPLOADS, path.basename(m.src))).catch(() => {}); await run("DELETE FROM media WHERE id=?", [Number(id)]); await log(u, "Deleted picture", m.name); return yes("Picture deleted.");
  });
}
export async function listMedia(): Promise<{ id: number; src: string; name: string; alt: string; w: number; h: number; size: number }[]> { await authorize("media"); return all("SELECT id,src,name,alt,w,h,size FROM media ORDER BY id DESC LIMIT 500"); }

/* ---------- leads ---------- */
export async function setLead(id: number, status: string): Promise<Result> { return guard("leads", async () => { if (!["new", "replied", "won", "closed", "spam"].includes(status)) return no("Unknown status."); await run("UPDATE leads SET status=? WHERE id=?", [status, Number(id)]); return yes("Saved."); }); }
export async function deleteLead(id: number): Promise<Result> { return guard("leads", async (u) => { await run("DELETE FROM leads WHERE id=?", [Number(id)]); await log(u, "Deleted lead", `#${Number(id)}`); return yes("Lead deleted."); }); }

/* ---------- people (super admin only) ---------- */
const lastSuper = async (id: number) => !(await one("SELECT id FROM users WHERE role='super_admin' AND active=1 AND id<>?", [id]));
export async function createUser(f: { name: string; email: string; username?: string; role: string }): Promise<Result> {
  return guard("users", async (u) => {
    const email = String(f.email).trim().toLowerCase(), name = String(f.name).trim().slice(0, 100);
    if (!name || !/^\S+@\S+\.\S+$/.test(email)) return no("Add a name and a valid email."); if (!(f.role in ROLES)) return no("Choose a role.");
    if (await one("SELECT id FROM users WHERE email=?", [email])) return no("Someone with that email already has access.");
    const username = cleanUsername(f.username);
    if (username && !usernameOk(username)) return no("Usernames use 3 to 30 letters, numbers, dots, dashes or underscores.");
    if (username && (await one("SELECT id FROM users WHERE username=?", [username]))) return no("That username is taken.");
    const pw = randomBytes(12).toString("base64url");
    await run("INSERT INTO users(email,username,name,role,pass,must_change,created_at) VALUES(?,?,?,?,?,1,?)", [email, username || null, name, f.role, await hashPassword(pw), Date.now()]);
    await log(u, `Added ${ROLES[f.role as Role].name}`, email); warn("A new person has admin access", `${u.name} added ${email} as ${ROLES[f.role as Role].name}.`); return yes(`${name} can sign in now.`, { password: pw });
  });
}
export async function updateUser(id: number, f: { role?: string; active?: boolean }): Promise<Result> {
  id = Number(id); // the browser decides what it sends, so "1" has to count as 1
  return guard("users", async (u) => {
    if (id === u.id) return no("You can't change your own access. Ask another super admin."); const t = await one<{ email: string; role: string; active: number }>("SELECT email,role,active FROM users WHERE id=?", [Number(id)]); if (!t) return no("Not found.");
    const role = f.role ?? t.role, active = f.active ?? !!t.active; if (!(role in ROLES)) return no("Choose a role.");
    if ((role !== "super_admin" || !active) && t.role === "super_admin" && (await lastSuper(id))) return no("At least one super admin has to stay.");
    await run("UPDATE users SET role=?,active=? WHERE id=?", [role, active ? 1 : 0, id]); await run("DELETE FROM sessions WHERE user_id=?", [id]);
    await log(u, active ? `Changed access to ${ROLES[role as Role].name}` : "Turned off access", t.email); warn("Admin access was changed", `${u.name} ${active ? `set ${t.email} to ${ROLES[role as Role].name}` : `turned off access for ${t.email}`}.`); return yes("Access updated. They need to sign in again.");
  });
}
export async function resetUser(id: number): Promise<Result> {
  id = Number(id); // the browser decides what it sends, so "1" has to count as 1
  return guard("users", async (u) => {
    if (id === u.id) return no("Use My account to change your own password."); const t = await one<{ email: string }>("SELECT email FROM users WHERE id=?", [Number(id)]); if (!t) return no("Not found.");
    const pw = randomBytes(12).toString("base64url"); await run("UPDATE users SET pass=?,must_change=1,totp=NULL,totp_on=0,backup='[]' WHERE id=?", [await hashPassword(pw), id]); await run("DELETE FROM sessions WHERE user_id=?", [id]); await clearHits(`login:${t.email}`);
    await log(u, "Reset sign-in", t.email); warn("A sign-in was reset", `${u.name} reset the sign-in of ${t.email}.`); return yes("Sign-in reset.", { password: pw });
  });
}
export async function deleteUser(id: number): Promise<Result> {
  id = Number(id); // the browser decides what it sends, so "1" has to count as 1
  return guard("users", async (u) => {
    if (id === u.id) return no("You can't delete yourself."); const t = await one<{ email: string; role: string }>("SELECT email,role FROM users WHERE id=?", [Number(id)]); if (!t) return no("Not found.");
    if (t.role === "super_admin" && (await lastSuper(id))) return no("At least one super admin has to stay.");
    await run("DELETE FROM sessions WHERE user_id=?", [id]); await run("UPDATE content SET author_id=NULL WHERE author_id=?", [id]); await run("UPDATE media SET user_id=NULL WHERE user_id=?", [id]); await run("DELETE FROM users WHERE id=?", [id]); await log(u, "Deleted person", t.email); warn("Admin access was changed", `${u.name} removed ${t.email}.`); return yes("Person removed.");
  });
}

/* ---------- find anything ---------- */
export async function findAll(): Promise<Result> {
  return guard("write", async (u) => {
    const mine = u.role === "author", rows = await all<{ id: number; type: TypeKey; title: string; status: string }>(`SELECT id,type,title,status FROM content ${mine ? "WHERE author_id=?" : ""} ORDER BY updated_at DESC LIMIT 3000`, mine ? [u.id] : []);
    return yes("", { items: rows.filter((r) => isType(r.type)).map((r) => ({ t: r.title, k: TYPES[r.type].one[0].toUpperCase() + TYPES[r.type].one.slice(1) + (r.status === "draft" ? ", draft" : ""), icon: r.type, href: `/admin/content/${r.type}/${r.id}/` })) });
  });
}
