import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { allow } from "./db";
import { sha } from "./crypto";
import { WORK, leadingZeros } from "./proof-rule";

/**
 * The form check. A browser asks for a ticket, solves a small sum with it and sends both along.
 * People never notice. A program that sends thousands of messages has to pay for every one.
 * No outside service is involved.
 */
const LIFE = 2 * 36e5;
const sign = (v: string) => createHmac("sha256", process.env.AUTH_SECRET || "").update(`form:${v}`).digest("base64url");
export function newTicket() { const v = `${Date.now()}.${randomBytes(12).toString("base64url")}`; return `${v}.${sign(v)}`; }

/** True when the ticket is ours, recent, solved and not used before. Checking it uses it up. */
export async function useTicket(proof: string) {
  const [at, id, sig, n] = proof.split("."), a = Buffer.from(sig ?? ""), b = Buffer.from(sign(`${at}.${id}`));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  const age = Date.now() - Number(at);
  if (!(age >= 0 && age < LIFE) || !/^\d{1,12}$/.test(n ?? "")) return false;
  if (leadingZeros(Buffer.from(sha(proof), "hex")) < WORK) return false;
  return allow(`ticket:${id}`, 1, LIFE);
}
