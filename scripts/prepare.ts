/**
 * Runs before every build. On a new server it fills the empty database and creates the first
 * super admin. After that it changes nothing.
 */
import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";
import { all, audit, run } from "../lib/db";
import { hashPassword } from "../lib/crypto";

async function main() {
  if (!(await all("SELECT id FROM content LIMIT 1")).length) {
    const r = spawnSync(process.execPath, ["node_modules/tsx/dist/cli.mjs", "scripts/seed.ts"], { stdio: "inherit" });
    if (r.status !== 0) throw new Error("The starter content could not be added.");
  }
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  if (email && !(await all("SELECT id FROM users LIMIT 1")).length) {
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error("ADMIN_EMAIL is not a valid email address.");
    const pw = randomBytes(12).toString("base64url");
    await run("INSERT INTO users(email,name,role,pass,must_change,created_at) VALUES(?,?,'super_admin',?,1,?)", [email, "Super Admin", await hashPassword(pw), Date.now()]);
    await audit("first build", "Created super admin", email);
    console.log(`First super admin created. One-time password: ${pw}  (sign in now to replace it)`);
  }
  console.log("Database ready.");
}
main().catch((e) => { console.error(e); process.exit(1); });
