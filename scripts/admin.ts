/** Creates a super admin, or resets the password of an existing person: npm run admin -- you@example.com "Your Name" */
import { randomBytes } from "node:crypto";
import { audit, one, run } from "../lib/db";
import { hashPassword } from "../lib/crypto";
const [email = "", name = ""] = process.argv.slice(2);
async function main() {
  if (!/^\S+@\S+\.\S+$/.test(email)) { console.error('Usage: npm run admin -- you@example.com "Your Name"'); process.exit(1); }
  const e = email.toLowerCase(), pw = randomBytes(12).toString("base64url"), h = await hashPassword(pw), old = await one<{ id: number }>("SELECT id FROM users WHERE email=?", [e]);
  if (old) { await run("UPDATE users SET pass=?,must_change=1,active=1,role='super_admin',totp=NULL,totp_on=0,backup='[]' WHERE id=?", [h, old.id]); await run("DELETE FROM sessions WHERE user_id=?", [old.id]); }
  else await run("INSERT INTO users(email,name,role,pass,must_change,created_at) VALUES(?,?,'super_admin',?,1,?)", [e, name || e.split("@")[0], h, Date.now()]);
  await run("DELETE FROM hits WHERE key=?", [`login:${e}`]);
  await audit("command line", old ? "Reset super admin password" : "Created super admin", e);
  console.log(`\n  Sign in at   /admin/\n  Email        ${e}\n  Password     ${pw}\n\n  You will choose your own password and set up two-step sign-in when you first sign in.\n`);
}
main();
