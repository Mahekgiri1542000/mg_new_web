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
import { cases, pages, services } from "../seed/content";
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

/** One time: the home page opens with the 3D block story from the design. The old page is under History. */
async function blockLook() {
  if ((await all("SELECT key FROM settings WHERE key='block_look'")).length) return;
  const home = (await all<any>("SELECT id,title,slug,data,seo FROM content WHERE type='page' AND slug='home'"))[0], d = home && JSON.parse(home.data);
  if (home && !d.blocks?.some((b: any) => b.type === "blockHero")) {
    const seed = pages.find((p) => p.slug === "home")!.data.blocks.find((b: any) => b.type === "blockHero"), blocks = [...cleanBlocks([{ ...seed, id: "blockstory" }]), ...(d.blocks ?? []).map((b: any) => (b.type === "toyHero" || (b.type === "story" && b.scene === "flow") ? { ...b, hidden: true } : b))];
    await run("INSERT INTO revisions(content_id,snapshot,user_name,created_at) VALUES(?,?,?,?)", [home.id, JSON.stringify({ title: home.title, slug: home.slug, data: d, seo: JSON.parse(home.seo) }), "Before the block story", Date.now()]);
    await run("UPDATE content SET data=? WHERE id=?", [JSON.stringify({ ...d, blocks }), home.id]);
  }
  await run("INSERT OR IGNORE INTO settings(key,value) VALUES('block_look',?)", [JSON.stringify("2026-12-31")]);
}

/** One time: sections somebody edited keep their own text and only get the new moving looks. Pages nobody edited are updated in full before this. The old version is under History. */
async function movingLooks() {
  if ((await all("SELECT key FROM settings WHERE key='moving_looks'")).length) return;
  const LOOKS = ["look", "pics", "stop", "jobs", "models"], PARTS = ["scene", "say", "icon", "name"], TYPES = ["steps", "serviceCards", "toolRows", "workPicks", "cards", "rows", "columns", "features", "compare", "split"];
  for (const [type, list] of [["page", pages], ["service", services], ["work", cases]] as const) for (const s of list) {
    const row = (await all<any>("SELECT id,title,slug,data,seo FROM content WHERE type=? AND slug=?", [type, s.slug]))[0]; if (!row) continue;
    const d = JSON.parse(row.data); let hit = false;
    const blocks = (d.blocks ?? []).map((b: any) => {
      const n = TYPES.includes(b.type) && s.data.blocks?.find((x: any) => x.type === b.type && x.title === b.title); if (!n || !LOOKS.some((k) => n[k]) || n.look === b.look && !n.jobs || b.jobs?.length) return b;
      if (n.look === "climb" && b.items?.length !== 4) return b;
      hit = true; const same = (x: any) => n.items?.find((y: any) => (y.h ?? y.site) === (x.h ?? x.site)) ?? {}, from = (x: any, keys: string[]) => Object.fromEntries(keys.filter((k) => x[k] !== undefined).map((k) => [k, x[k]]));
      return cleanBlocks([{ ...b, ...from(n, LOOKS), ...(b.items ? { items: b.items.map((x: any) => ({ ...x, ...from(same(x), PARTS) })) } : {}) }])[0];
    });
    if (!hit) continue;
    await run("INSERT INTO revisions(content_id,snapshot,user_name,created_at) VALUES(?,?,?,?)", [row.id, JSON.stringify({ title: row.title, slug: row.slug, data: d, seo: JSON.parse(row.seo) }), "Before the moving sections", Date.now()]);
    await run("UPDATE content SET data=? WHERE id=?", [JSON.stringify({ ...d, blocks }), row.id]);
  }
  await run("INSERT OR IGNORE INTO settings(key,value) VALUES('moving_looks',?)", [JSON.stringify("2026-12-31")]);
}

async function main() {
  const empty = !(await all("SELECT id FROM content LIMIT 1")).length;
  const redesign = !empty && !(await all("SELECT key FROM settings WHERE key='redesign'")).length;
  if (!empty && !redesign) await blockLook();
  const r = spawnSync(process.execPath, ["node_modules/tsx/dist/cli.mjs", "scripts/seed.ts", ...(empty ? [] : [redesign ? "--redesign" : "--update"])], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("The starter content could not be added.");
  await blockLook();
  await movingLooks();
  await ensureAdmin();
  console.log("Database ready.");
}
main().catch((e) => { console.error(e); process.exit(1); });
