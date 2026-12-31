/**
 * Runs before every build. On a new server it fills the empty database and creates the super
 * admin named in ADMIN_EMAIL. Later builds only update starter content that
 * nobody has edited. The first build with the new design also moves the main pages to it, once.
 */
import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";
import { all, audit, run } from "../lib/db";
import { hashPassword } from "../lib/crypto";
import { cleanBlocks } from "../lib/clean";
import { DEFAULT_THEME, cleanTheme } from "../lib/theme";
import { pages } from "../seed/content";
import { cleanUsername, usernameOk } from "../lib/roles";

/**
 * Makes sure the person named in ADMIN_EMAIL can sign in. An account that already exists is never
 * touched. If the only account has never been used, it is moved to the new email instead of leaving
 * a spare super admin behind.
 */
async function ensureAdmin() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase(), username = cleanUsername(process.env.ADMIN_USERNAME);
  if (!email) return;
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error("ADMIN_EMAIL is not a valid email address.");
  if (username && !usernameOk(username)) throw new Error("ADMIN_USERNAME needs 3 to 30 letters, numbers, dots, dashes or underscores.");
  const people = await all<{ id: number; email: string; username: string | null; must_change: number; last_login: number | null }>("SELECT id,email,username,must_change,last_login FROM users");
  if (people.some((p) => p.email === email || (username && p.username === username))) return;
  const pw = randomBytes(12).toString("base64url"), hash = await hashPassword(pw), spare = people.length === 1 && people[0].must_change && !people[0].last_login ? people[0] : null;
  if (spare) await run("UPDATE users SET email=?,username=?,pass=? WHERE id=?", [email, username || null, hash, spare.id]);
  else await run("INSERT INTO users(email,username,name,role,pass,must_change,created_at) VALUES(?,?,?,'super_admin',?,1,?)", [email, username || null, "Super Admin", hash, Date.now()]);
  await audit("build", spare ? "Moved the unused super admin to a new email" : "Created super admin", email);
  console.log(`${spare ? "Super admin moved to the new email" : "Super admin created"}. One-time password: ${pw}  (sign in now to replace it)`);
}

/** One time: the home page opens with the 3D block story and the site gets the sand colours. The old page is under History, and the old look is under Design, Undo. */
async function blockLook() {
  if ((await all("SELECT key FROM settings WHERE key='block_look'")).length) return;
  const home = (await all<any>("SELECT id,title,slug,data,seo FROM content WHERE type='page' AND slug='home'"))[0], d = home && JSON.parse(home.data);
  if (home && !d.blocks?.some((b: any) => b.type === "blockHero")) {
    const seed = pages.find((p) => p.slug === "home")!.data.blocks.find((b: any) => b.type === "blockHero"), blocks = [...cleanBlocks([{ ...seed, id: "blockstory" }]), ...(d.blocks ?? []).map((b: any) => (b.type === "toyHero" || (b.type === "story" && b.scene === "flow") ? { ...b, hidden: true } : b))];
    await run("INSERT INTO revisions(content_id,snapshot,user_name,created_at) VALUES(?,?,?,?)", [home.id, JSON.stringify({ title: home.title, slug: home.slug, data: d, seo: JSON.parse(home.seo) }), "Before the block story", Date.now()]);
    await run("UPDATE content SET data=? WHERE id=?", [JSON.stringify({ ...d, blocks }), home.id]);
  }
  const save = (k: string, v: unknown) => run("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", [k, JSON.stringify(v)]), row = async (k: string) => { const r = (await all<{ value: string }>("SELECT value FROM settings WHERE key=?", [k]))[0]; return r && JSON.parse(r.value); };
  if (home) { const old = cleanTheme((await row("theme")) ?? BEFORE); await save("themePast", [old, ...((await row("themePast")) ?? [])].slice(0, 20)); await save("theme", { ...old, ink: DEFAULT_THEME.ink, paper: DEFAULT_THEME.paper, accent: DEFAULT_THEME.accent, edges: "raised", bands: "soft", mode: "light" }); }
  await save("block_look", "2026-12-31");
}
const BEFORE = { ink: "#000000", paper: "#FFFFFF", accent: "#F96300", mode: "dark", edges: "flat", bands: "strong" };

async function main() {
  const empty = !(await all("SELECT id FROM content LIMIT 1")).length;
  const redesign = !empty && !(await all("SELECT key FROM settings WHERE key='redesign'")).length;
  if (!empty && !redesign) await blockLook();
  const r = spawnSync(process.execPath, ["node_modules/tsx/dist/cli.mjs", "scripts/seed.ts", ...(empty ? [] : [redesign ? "--redesign" : "--update"])], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("The starter content could not be added.");
  await blockLook();
  await ensureAdmin();
  console.log("Database ready.");
}
main().catch((e) => { console.error(e); process.exit(1); });
