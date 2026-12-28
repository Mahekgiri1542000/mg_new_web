"use server";
import { z } from "zod";
import { allow, run } from "@/lib/db";
import { clientIp } from "@/lib/auth";
import { sha } from "@/lib/crypto";
import { getSettings } from "@/lib/content";
import { fieldProblem } from "@/lib/forms";
import { mailLead } from "@/lib/mail";

const Sent = z.object({ form: z.string().max(40), page: z.string().max(300).optional(), trap: z.string().max(500), ms: z.number(), values: z.record(z.string().max(40), z.union([z.string().max(6000), z.boolean(), z.array(z.string().max(120)).max(40)])) });

/** Checks a submission against the form as it is saved now, then stores it as an entry. */
export async function sendLead(raw: unknown): Promise<{ ok: boolean; note: string }> {
  const p = Sent.safeParse(raw); if (!p.success) return { ok: false, note: "Please check your answers and try again." };
  const { form, values, page, trap, ms } = p.data, def = (await getSettings()).forms.find((f) => f.id === form);
  if (!def) return { ok: false, note: "This form is no longer available. Please email me instead." };
  if (trap || ms < 1500) return { ok: true, note: def.done }; // bots get a normal answer and nothing is saved
  for (const q of def.fields) { const bad = fieldProblem(q, values[q.id]); if (bad) return { ok: false, note: bad }; }
  const ip = sha((await clientIp()) + (process.env.AUTH_SECRET ?? ""));
  if (!(await allow(`lead:${ip}`, 5, 36e5))) return { ok: false, note: "Too many messages in a short time. Please try again in an hour, or email me." };
  const show = (v: unknown) => (Array.isArray(v) ? v.join(", ") : v === true ? "yes" : typeof v === "string" ? v.trim() : ""), col = { name: "", email: "", company: "", kind: "", message: "" } as Record<string, string>, extra: Record<string, string> = {};
  // Only fields that are in the form are kept. The label is saved with the answer, so old entries stay readable after edits.
  for (const q of def.fields) { const v = show(values[q.id]); if (q.id in col) col[q.id] = v; else if (v) { let k = q.label.replace(/, optional$/i, ""); while (k in extra) k += " "; extra[k] = v; } }
  if (!col.email) col.email = show(values[def.fields.find((q) => q.kind === "email")?.id ?? ""]);
  await run("INSERT INTO leads(name,email,company,kinds,message,extra,page,form,created_at) VALUES(?,?,?,?,?,?,?,?,?)", [col.name, col.email, col.company, col.kind, col.message, JSON.stringify(extra), page ?? "", def.name, Date.now()]);
  await mailLead({ name: col.name || "Someone", email: col.email, company: col.company, message: col.message, kinds: col.kind ? [col.kind] : [def.name], extra }).catch((e) => console.error("Entry saved, but the email failed:", e?.message));
  return { ok: true, note: def.done };
}
