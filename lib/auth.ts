import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { all, one, run } from "./db";
import { sha, token } from "./crypto";
import { can, needsTwoStep, type Permission, type Role } from "./roles";

const COOKIE = process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "1" ? "__Host-mg" : "mg";
const MAX = 7 * 864e5; // signed out after 7 days
const IDLE = 12 * 36e5; // or after 12 hours without use

export type User = { id: number; email: string; name: string; role: Role; must_change: number; totp_on: number; sid: string };

export async function clientIp() {
  const h = await headers();
  // The proxy in front of the app appends the real address last; earlier entries can be faked.
  return (h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",").pop() || "").trim().slice(0, 60);
}

export async function startSession(userId: number) {
  const t = token(), now = Date.now(), h = await headers();
  await run("DELETE FROM sessions WHERE expires_at<?", [now]);
  await run("INSERT INTO sessions(id,user_id,created_at,seen_at,expires_at,ip,ua) VALUES(?,?,?,?,?,?,?)", [
    sha(t), userId, now, now, now + MAX, await clientIp(), (h.get("user-agent") || "").slice(0, 200),
  ]);
  (await cookies()).set(COOKIE, t, { httpOnly: true, secure: COOKIE.startsWith("__Host-"), sameSite: "strict", path: "/", maxAge: MAX / 1000 });
}

const kindOf = (ua: string | null) => (ua ?? "").slice(0, 200).replace(/[\d._]+/g, "").trim();
export const getUser = cache(async (): Promise<User | null> => {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  const id = sha(t), now = Date.now();
  const u = await one<User & { seen_at: number; ua: string }>(
    `SELECT u.id,u.email,u.name,u.role,u.must_change,u.totp_on,s.id sid,s.seen_at,s.ua FROM sessions s JOIN users u ON u.id=s.user_id
     WHERE s.id=? AND s.expires_at>? AND s.seen_at>? AND u.active=1`,
    [id, now, now - IDLE],
  );
  if (!u) return null;
  if (now - u.seen_at > 6e4) await run("UPDATE sessions SET seen_at=? WHERE id=?", [now, id]);
  // A stolen cookie used in another kind of browser stops working. Version numbers may change.
  if (kindOf(u.ua) !== kindOf((await headers()).get("user-agent"))) { await run("DELETE FROM sessions WHERE id=?", [id]); return null; }
  return u;
});

/** For pages: sends people to sign in, or to set a new password first when required. */
export async function requireUser(p?: Permission): Promise<User> {
  const u = await getUser();
  if (!u) redirect("/admin/login/");
  if (u.must_change) redirect("/admin/welcome/");
  if (needsTwoStep(u.role) && !u.totp_on) redirect("/admin/two-step/");
  if (p && !can(u.role, p)) redirect("/admin/?denied=1");
  return u;
}

/** For server actions: every action checks its own permission and never trusts the page. */
export async function authorize(p: Permission): Promise<User> {
  const u = await getUser();
  if (!u || u.must_change) throw new Error("Please sign in again.");
  if (needsTwoStep(u.role) && !u.totp_on) throw new Error("Set up two-step sign-in first.");
  if (!can(u.role, p)) throw new Error("Your role does not allow this.");
  return u;
}

export async function endSession() {
  const u = await getUser();
  if (u) await run("DELETE FROM sessions WHERE id=?", [u.sid]);
  (await cookies()).delete({ name: COOKIE, path: "/", secure: COOKIE.startsWith("__Host-") });
}
export const endOtherSessions = (userId: number, keep = "") => run("DELETE FROM sessions WHERE user_id=? AND id<>?", [userId, keep]);
export const listSessions = (userId: number) =>
  all<{ id: string; ip: string; ua: string; seen_at: number }>("SELECT id,ip,ua,seen_at FROM sessions WHERE user_id=? AND expires_at>? ORDER BY seen_at DESC", [userId, Date.now()]);
