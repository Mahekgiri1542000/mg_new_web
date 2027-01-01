import { createClient, type Client, type InValue } from "@libsql/client";
import { chmodSync, mkdirSync } from "node:fs";
import path from "node:path";

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users(
    id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, role TEXT NOT NULL,
    pass TEXT NOT NULL, must_change INTEGER NOT NULL DEFAULT 0, totp TEXT, totp_on INTEGER NOT NULL DEFAULT 0,
    totp_last INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL, last_login INTEGER)`,
  `CREATE TABLE IF NOT EXISTS sessions(
    id TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at INTEGER NOT NULL, seen_at INTEGER NOT NULL, expires_at INTEGER NOT NULL, ip TEXT, ua TEXT)`,
  `CREATE TABLE IF NOT EXISTS content(
    id INTEGER PRIMARY KEY, type TEXT NOT NULL, slug TEXT NOT NULL, title TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft', sort INTEGER NOT NULL DEFAULT 0,
    data TEXT NOT NULL DEFAULT '{}', seo TEXT NOT NULL DEFAULT '{}', author_id INTEGER,
    published_at INTEGER, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, UNIQUE(type, slug))`,
  `CREATE INDEX IF NOT EXISTS content_list ON content(type, status, sort)`,
  `CREATE TABLE IF NOT EXISTS revisions(
    id INTEGER PRIMARY KEY, content_id INTEGER NOT NULL REFERENCES content(id) ON DELETE CASCADE,
    snapshot TEXT NOT NULL, user_name TEXT, created_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS media(
    id INTEGER PRIMARY KEY, src TEXT NOT NULL UNIQUE, name TEXT NOT NULL, alt TEXT NOT NULL DEFAULT '',
    w INTEGER, h INTEGER, size INTEGER, created_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS leads(
    id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, company TEXT, kinds TEXT, message TEXT NOT NULL,
    extra TEXT NOT NULL DEFAULT '{}', page TEXT, status TEXT NOT NULL DEFAULT 'new', created_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS redirects(id INTEGER PRIMARY KEY, source TEXT NOT NULL UNIQUE, target TEXT NOT NULL, created_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY, user_name TEXT, action TEXT NOT NULL, detail TEXT, ip TEXT, created_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS hits(key TEXT PRIMARY KEY, n INTEGER NOT NULL, reset_at INTEGER NOT NULL)`,
];

const g = globalThis as unknown as { __db?: Promise<Client> };

function open(): Promise<Client> {
  return (g.__db ??= (async () => {
    const url = process.env.DATABASE_URL || "file:./data/mg.db";
    if (url.startsWith("file:")) mkdirSync(path.dirname(url.slice(5)), { recursive: true, mode: 0o700 });
    const c = createClient({ url, authToken: process.env.DATABASE_TOKEN || undefined });
    if (url.startsWith("file:")) { await c.execute("PRAGMA busy_timeout=8000"); await c.execute("PRAGMA secure_delete=ON"); } // deleted and replaced text is wiped from the file
    for (const s of SCHEMA) await c.execute(s);
    // Shared hosting: only this account may open the database file.
    if (url.startsWith("file:")) try { chmodSync(url.slice(5).split("?")[0], 0o600); } catch (e) { console.error("The database file's permissions could not be tightened:", (e as Error).message); }
    // Columns added after the first release.
    const cols = (await c.execute("PRAGMA table_info(users)")).rows.map((x) => String(x.name));
    if (!cols.includes("backup")) await c.execute("ALTER TABLE users ADD COLUMN backup TEXT NOT NULL DEFAULT '[]'").catch((e) => { if (!/duplicate/i.test(String(e))) throw e; });
    if (!cols.includes("username")) await c.execute("ALTER TABLE users ADD COLUMN username TEXT").catch((e) => { if (!/duplicate/i.test(String(e))) throw e; });
    const lead = (await c.execute("PRAGMA table_info(leads)")).rows.map((x) => String(x.name));
    if (!lead.includes("form")) await c.execute("ALTER TABLE leads ADD COLUMN form TEXT NOT NULL DEFAULT ''").catch((e) => { if (!/duplicate/i.test(String(e))) throw e; });
    const media = (await c.execute("PRAGMA table_info(media)")).rows.map((x) => String(x.name));
    if (!media.includes("user_id")) await c.execute("ALTER TABLE media ADD COLUMN user_id INTEGER").catch((e) => { if (!/duplicate/i.test(String(e))) throw e; });
    await c.execute("CREATE UNIQUE INDEX IF NOT EXISTS users_username ON users(username)");
    return c;
  })());
}

export type Row = Record<string, any>;

export async function all<T = Row>(sql: string, args: InValue[] = []): Promise<T[]> {
  const r = await (await open()).execute({ sql, args });
  return r.rows.map((x) => ({ ...x })) as T[];
}
export async function one<T = Row>(sql: string, args: InValue[] = []): Promise<T | undefined> {
  return (await all<T>(sql, args))[0];
}
export async function run(sql: string, args: InValue[] = []) {
  const r = await (await open()).execute({ sql, args });
  return { id: Number(r.lastInsertRowid ?? 0), changes: r.rowsAffected };
}

/** Counts an attempt and returns false once `max` is passed inside the time window. */
export async function allow(key: string, max: number, windowMs: number) {
  const now = Date.now();
  if (Math.random() < 0.01) await run("DELETE FROM hits WHERE reset_at<?", [now]);
  const r = await one<{ n: number }>(
    `INSERT INTO hits(key,n,reset_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET
     n=CASE WHEN reset_at<? THEN 1 ELSE n+1 END, reset_at=CASE WHEN reset_at<? THEN ? ELSE reset_at END RETURNING n`,
    [key, now + windowMs, now, now, now + windowMs],
  );
  return (r?.n ?? 1) <= max;
}
export const clearHits = (key: string) => run("DELETE FROM hits WHERE key=?", [key]);

/** The activity log holds names and network addresses, so it is not kept longer than a year. */
const KEEP_ACTIVITY = 365 * 864e5;
export async function audit(user: string | null, action: string, detail = "", ip = "") {
  if (Math.random() < 0.05) await run("DELETE FROM audit WHERE created_at<?", [Date.now() - KEEP_ACTIVITY]);
  await run("INSERT INTO audit(user_name,action,detail,ip,created_at) VALUES(?,?,?,?,?)", [user, action, detail.slice(0, 300), ip, Date.now()]);
}
