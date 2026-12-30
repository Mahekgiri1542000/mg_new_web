/**
 * Runs before every build. On a new server it fills the empty database and creates the super
 * admin named in ADMIN_EMAIL. Later builds only update starter content that
 * nobody has edited. The first build with the new design also moves the main pages to it, once.
 */
import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";
import { all, audit, run } from "../lib/db";
import { hashPassword } from "../lib/crypto";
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

async function main() {
  const empty = !(await all("SELECT id FROM content LIMIT 1")).length;
  const redesign = !empty && !(await all("SELECT key FROM settings WHERE key='redesign'")).length;
  const r = spawnSync(process.execPath, ["node_modules/tsx/dist/cli.mjs", "scripts/seed.ts", ...(empty ? [] : [redesign ? "--redesign" : "--update"])], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("The starter content could not be added.");
  await ensureAdmin();
  console.log("Database ready.");
}
main().catch((e) => { console.error(e); process.exit(1); });
