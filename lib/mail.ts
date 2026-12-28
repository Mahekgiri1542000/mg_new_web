import nodemailer from "nodemailer";
export async function mailLead(d: { name: string; email: string; company?: string; message: string; kinds: string[]; extra?: Record<string, string | undefined> }) {
  const { SMTP_HOST: host, SMTP_PORT, SMTP_USER: user, SMTP_PASS: pass, LEADS_TO: to } = process.env;
  if (!host || !to) return;
  const port = Number(SMTP_PORT || 587), line = (s: string) => s.replace(/[\r\n]+/g, " ");
  await nodemailer.createTransport({ host, port, secure: port === 465, auth: user ? { user, pass } : undefined }).sendMail({
    from: user || to, to, ...(d.email ? { replyTo: { name: line(d.name), address: d.email } } : {}), subject: line(`New project: ${d.kinds.join(", ") || "not sure yet"}`),
    text: [`Name: ${d.name}`, `Email: ${d.email}`, d.company && `Company: ${d.company}`, ...Object.entries(d.extra ?? {}).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`), "", d.message].filter((x) => x !== undefined && x !== "").join("\n"),
  });
}
