import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Hides the admin. When ADMIN_PATH is set, /admin answers "not found" until the browser has opened
 * the secret address once. This is an extra layer: password and two-step sign-in still apply.
 */
export const GATE_COOKIE = process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "1" ? "__Host-mg-door" : "mg-door";
export const GATE_DAYS = 30;
export const adminPath = () => (process.env.ADMIN_PATH || "").trim().replace(/^\/+|\/+$/g, "");
/** Changing ADMIN_PATH or AUTH_SECRET closes the door for every browser again. */
export const gateValue = () => createHmac("sha256", process.env.AUTH_SECRET || "").update(`door:${adminPath()}`).digest("base64url");
export function gateOpen(cookie: string | undefined) {
  if (!adminPath()) return true;
  const a = Buffer.from(cookie ?? ""), b = Buffer.from(gateValue());
  return a.length === b.length && timingSafeEqual(a, b);
}
