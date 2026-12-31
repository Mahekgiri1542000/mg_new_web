import "server-only";
import { after } from "next/server";
import { allow, run } from "./db";
import { clientIp } from "./auth";
import { sha } from "./crypto";
import { notifyLead, type Lead } from "./notify";

export const visitorKey = async () => sha((await clientIp()) + (process.env.AUTH_SECRET ?? ""));
export const TOO_MANY = "Too many messages in a short time. Please try again in an hour, or email us.";
/** Saves a message, then sends the alerts after the visitor has their answer. Returns false when someone sends too many. */
export async function saveLead(d: Lead, page: string) {
  if (!(await allow(`lead:${await visitorKey()}`, 5, 36e5))) return false;
  await run("INSERT INTO leads(name,email,company,kinds,message,extra,page,form,created_at) VALUES(?,?,?,?,?,?,?,?,?)", [d.name, d.email, d.company ?? "", d.kinds.join(", "), d.message, JSON.stringify(d.extra ?? {}), page, d.form, Date.now()]);
  after(() => notifyLead(d, page).catch((e) => console.error("Message saved, but the alerts failed:", e?.message)));
  return true;
}
