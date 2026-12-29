import { randomInt } from "node:crypto";
import { requireUser } from "@/lib/auth";
import { lastAlerts, loadAlerts } from "@/lib/notify";
import { AlertsForm } from "@/components/admin/Alerts";
export default async function Page() {
  await requireUser("users"); const a = await loadAlerts();
  // Passwords and keys stay on the server. The page only learns whether they are set.
  return <><h1>Alerts</h1><p>Get told when someone sends a form or a chat message. Every message is also kept under ./form-entries.</p><AlertsForm code={String(randomInt(100000, 1000000))} last={await lastAlerts()} v={{ email: { ...a.email, pass: "", has: !!a.email.pass }, telegram: { on: a.telegram.on, who: a.telegram.who, has: !!a.telegram.token }, push: a.push }} /></>;
}
