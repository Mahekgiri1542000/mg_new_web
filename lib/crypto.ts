import { createCipheriv, createDecipheriv, createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const N = 2 ** 16, r = 8, p = 1;
const derive = (pw: string, salt: Buffer, n = N) =>
  new Promise<Buffer>((ok, no) => scrypt(pw.normalize("NFKC"), salt, 32, { N: n, r, p, maxmem: 256 * n * r }, (e, k) => (e ? no(e) : ok(k))));

export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  return `scrypt$${N}$${salt.toString("base64")}$${(await derive(pw, salt)).toString("base64")}`;
}
export async function checkPassword(pw: string, stored: string) {
  const [, n, salt, key] = stored.split("$");
  const want = Buffer.from(key, "base64");
  const got = await derive(pw, Buffer.from(salt, "base64"), Number(n));
  return want.length === got.length && timingSafeEqual(want, got);
}

export const token = () => randomBytes(32).toString("base64url");
export const sha = (s: string) => createHash("sha256").update(s).digest("hex");

function key() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET is missing or shorter than 32 characters. See .env.example.");
  return createHash("sha256").update(s).digest();
}
export function seal(text: string) {
  const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString("base64");
}
export function unseal(v: string) {
  const b = Buffer.from(v, "base64"), d = createDecipheriv("aes-256-gcm", key(), b.subarray(0, 12));
  d.setAuthTag(b.subarray(12, 28));
  return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8");
}

/** Returns a problem to show, or an empty string when the password is good enough. */
export function passwordProblem(pw: string, email = "") {
  if (pw.length < 12) return "Use at least 12 characters.";
  if (pw.length > 200) return "Use 200 characters or fewer.";
  if (new Set(pw).size < 6) return "Use a wider mix of characters.";
  if (email && pw.toLowerCase().includes(email.split("@")[0].toLowerCase())) return "Leave your email name out of the password.";
  if (/^(password|qwerty|123456|welcome|admin|letmein|iloveyou|mahek)/i.test(pw) || /(password|qwerty|12345678|87654321|abcdefg|mahekgiri)/i.test(pw)) return "That is too easy to guess.";
  return "";
}
