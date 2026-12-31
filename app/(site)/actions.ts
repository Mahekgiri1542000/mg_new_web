"use server";
import { z } from "zod";
import { allow } from "@/lib/db";
import { getSettings } from "@/lib/content";
import { HAS_OPTIONS, fieldProblem } from "@/lib/forms";
import { TOO_MANY, saveLead, visitorKey } from "@/lib/leads";
import { answerFor, type Answer } from "@/lib/chat";
import { newTicket, useTicket as spendTicket } from "@/lib/ticket";

const Sent = z.object({ form: z.string().max(40), page: z.string().max(300).optional(), trap: z.string().max(500), ms: z.number(), proof: z.string().max(200), values: z.record(z.string().max(40), z.union([z.string().max(6000), z.boolean(), z.array(z.string().max(120)).max(40)])) });

const UNPROVEN = "The spam check didn't finish. Please press send once more.";
/** The first half of the form check. The browser solves it while the visitor types. */
export async function formTicket() { return newTicket(); }

/** Checks a submission against the form as it is saved now, then stores it as an entry. */
export async function sendLead(raw: unknown): Promise<{ ok: boolean; note: string }> {
  const p = Sent.safeParse(raw); if (!p.success) return { ok: false, note: "Please check your answers and try again." };
  const { form, values, page, trap, ms, proof } = p.data, def = (await getSettings()).forms.find((f) => f.id === form);
  if (!def) return { ok: false, note: "This form is no longer available. Please email me instead." };
  if (trap || ms < 1500) return { ok: true, note: def.done }; // bots get a normal answer and nothing is saved
  for (const q of def.fields) { const bad = fieldProblem(q, values[q.id]); if (bad) return { ok: false, note: bad }; }
  if (!(await spendTicket(proof))) return { ok: false, note: UNPROVEN };
  const show = (v: unknown) => (Array.isArray(v) ? v.join(", ") : v === true ? "yes" : typeof v === "string" ? v.trim() : ""), col = { name: "", email: "", company: "", kind: "", message: "" } as Record<string, string>, extra: Record<string, string> = {};
  // Only fields that are in the form are kept. The label is saved with the answer, so old entries stay readable after edits.
  for (const q of def.fields) { const v = show(values[q.id]); if (q.id in col) col[q.id] = v; else if (v) { let k = q.label.replace(/, optional$/i, ""); while (k in extra) k += " "; extra[k] = v; } }
  if (!col.email) col.email = show(values[def.fields.find((q) => q.kind === "email")?.id ?? ""]);
  if (!(await saveLead({ name: col.name || "Someone", email: col.email, company: col.company, message: col.message, kinds: col.kind ? [col.kind] : [], extra, form: def.name, picked: def.fields.filter((q) => HAS_OPTIONS.includes(q.kind)).map((q): [string, string] => [q.label.replace(/, optional$/i, ""), show(values[q.id])]) }, page ?? ""))) return { ok: false, note: TOO_MANY };
  return { ok: true, note: def.done };
}

/** The chat helper. Questions are answered and forgotten; nothing is stored. */
export async function askHelper(raw: unknown): Promise<Answer | { error: string }> {
  const q = z.string().trim().min(1).max(500).safeParse(raw); if (!q.success) return { error: "Please write a shorter question." };
  if (!(await getSettings()).chat.on) return { error: "The chat is closed right now. Please use the contact page." };
  if (!(await allow(`chat:${await visitorKey()}`, 80, 36e5))) return { error: "That's a lot of questions. Please try again in an hour, or email us." };
  return answerFor(q.data);
}
const ChatMsg = z.object({ name: z.string().trim().max(120), reach: z.string().trim().max(200), message: z.string().trim().max(3000), asked: z.array(z.string().max(500)).max(20), page: z.string().max(300), trap: z.string().max(500), ms: z.number(), proof: z.string().max(200) });
/** A message left in the chat. It is stored and announced like any form. */
export async function leaveMessage(raw: unknown): Promise<{ ok: boolean; note: string }> {
  const p = ChatMsg.safeParse(raw); if (!p.success) return { ok: false, note: "Please check your answers and try again." };
  const { name, reach, message, asked, page, trap, ms, proof } = p.data, s = await getSettings(), done = "Sent. You'll get a reply within 1 working day.";
  if (!s.chat.on) return { ok: false, note: "The chat is closed right now. Please use the contact page." };
  const mail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(reach), phone = /^[+()\d][\d\s().-]{5,24}$/.test(reach);
  if (!name) return { ok: false, note: "Add your name." }; if (!mail && !phone) return { ok: false, note: "Add an email or a phone number, so I can reply." }; if (!message) return { ok: false, note: "Write a short message." };
  if (trap || ms < 1500) return { ok: true, note: done };
  if (!(await spendTicket(proof))) return { ok: false, note: UNPROVEN };
  if (!(await saveLead({ name, email: mail ? reach : "", message, kinds: [], form: "Chat", extra: { ...(phone ? { "Phone or WhatsApp": reach } : {}), ...(asked.length ? { "Asked the helper": asked.join(" / ").slice(0, 1500) } : {}) } }, page))) return { ok: false, note: TOO_MANY };
  return { ok: true, note: done };
}
