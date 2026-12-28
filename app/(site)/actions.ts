"use server";
import { z } from "zod";
import { allow, run } from "@/lib/db";
import { clientIp } from "@/lib/auth";
import { sha } from "@/lib/crypto";
import { mailLead } from "@/lib/mail";

const Lead = z.object({
  name: z.string().trim().min(1).max(120), email: z.string().trim().max(200).pipe(z.email()), company: z.string().max(160).optional(),
  message: z.string().trim().min(1).max(5000), kinds: z.array(z.string().max(60)).max(20).default([]), page: z.string().max(300).optional(),
  extra: z.object({ budget: z.string().max(60), launch: z.string().max(60), website: z.string().max(300), design: z.string().max(300), nda: z.string().max(5) }).partial().optional(),
  trap: z.string().max(500), ms: z.number(),
});
const DONE = { ok: true, note: "Sent. I'll reply within 1 working day." };

export async function sendLead(raw: unknown): Promise<{ ok: boolean; note: string }> {
  const p = Lead.safeParse(raw);
  if (!p.success) return { ok: false, note: "Please check your name, email and message." };
  const d = p.data;
  if (d.trap || d.ms < 1500) return DONE; // bots get a normal answer and nothing is saved
  const ip = sha((await clientIp()) + (process.env.AUTH_SECRET ?? ""));
  if (!(await allow(`lead:${ip}`, 5, 36e5))) return { ok: false, note: "Too many messages in a short time. Please try again in an hour, or email me." };
  await run("INSERT INTO leads(name,email,company,kinds,message,extra,page,created_at) VALUES(?,?,?,?,?,?,?,?)", [d.name, d.email, d.company ?? "", d.kinds.join(", "), d.message, JSON.stringify(d.extra ?? {}), d.page ?? "", Date.now()]);
  await mailLead(d).catch((e) => console.error("Lead saved, but the email failed:", e?.message));
  return DONE;
}
