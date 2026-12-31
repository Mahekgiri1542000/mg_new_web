import { formTicket } from "@/app/(site)/actions";
import { WORK, leadingZeros } from "@/lib/proof-rule";

/** Solves the form check in the background while the visitor is still typing. See lib/ticket.ts. */
let held: { at: number; job: Promise<string> } | null = null;
async function solve() {
  const t = await formTicket(), text = new TextEncoder();
  for (let n = 0; ; n += 128) {
    const tries = await Promise.all(Array.from({ length: 128 }, (_, i) => crypto.subtle.digest("SHA-256", text.encode(`${t}.${n + i}`))));
    const hit = tries.findIndex((x) => leadingZeros(new Uint8Array(x)) >= WORK);
    if (hit >= 0) return `${t}.${n + hit}`;
  }
}
export function warm() {
  if (held && Date.now() - held.at < 36e5) return held.job;
  const mine = { at: Date.now(), job: solve() }; held = mine;
  mine.job.catch(() => { if (held === mine) held = null; });
  return mine.job;
}
/** Each proof works once, so it is given out once. */
export function proof() { const job = warm(); held = null; return job; }
