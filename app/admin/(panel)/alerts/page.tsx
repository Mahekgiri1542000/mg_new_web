import { randomInt } from "node:crypto";
import { requireUser } from "@/lib/auth";
import { lastAlerts, loadAlerts } from "@/lib/notify";
import { AlertsForm, MailViews } from "@/components/admin/Alerts";
import { getSettings } from "@/lib/content";
import { LOGO, SAMPLE, teamMail, visitorMail } from "@/lib/mails";
export default async function Page() {
  await requireUser("users"); const a = await loadAlerts(), s = await getSettings(), logo = `data:image/svg+xml;base64,${Buffer.from(LOGO(s.theme)).toString("base64")}`, show = (m: { subject: string; html: string }) => ({ subject: m.subject, html: m.html.replace("cid:logo", logo) });
  // Passwords and keys stay on the server. The page only learns whether they are set.
  return <><h1>Alerts</h1><p>Get told when someone sends a form or a chat message. Every message is also kept under Form entries.</p><AlertsForm code={String(randomInt(100000, 1000000))} last={await lastAlerts()} v={{ email: { ...a.email, pass: "", has: !!a.email.pass }, telegram: { on: a.telegram.on, who: a.telegram.who, has: !!a.telegram.token }, push: a.push }} /><MailViews on={s.emails.on} team={show(teamMail(SAMPLE, s, "/contact/"))} visitor={show(visitorMail(SAMPLE, s))} /></>;
}
