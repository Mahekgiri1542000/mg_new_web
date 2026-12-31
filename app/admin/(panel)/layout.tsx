import { requireUser } from "@/lib/auth";
import { all, one } from "@/lib/db";
import { can, ROLES } from "@/lib/roles";
import { TYPES } from "@/lib/schema";
import { Mark } from "@/components/site/A";
import { ThemeButton } from "@/components/site/Theme";
import { Icon, Nav, type NavLink } from "@/components/admin/Nav";
import { loadAlerts } from "@/lib/notify";
import { logout } from "../actions";
export default async function Panel({ children }: { children: React.ReactNode }) {
  const u = await requireUser(), c = (p: Parameters<typeof can>[1]) => can(u.role, p), counts = Object.fromEntries((await all<{ type: string; n: number }>("SELECT type,COUNT(*) n FROM content GROUP BY type")).map((r) => [r.type, r.n]));
  const fresh = c("leads") ? (await one<{ n: number }>("SELECT COUNT(*) n FROM leads WHERE status='new'"))!.n : 0;
  const alerts = c("users") ? await loadAlerts() : null, quiet = !!alerts && !alerts.email.on && !alerts.telegram.on && !alerts.push.on;
  const types = u.role === "author" ? ["post"] : ["page", "post", "topic", "service", "location", "work"], L = (ok: boolean, href: string, label: string, icon: string, more: Partial<NavLink> = {}): NavLink[] => (ok ? [{ href: `/admin/${href}`, label, icon, ...more }] : []);
  const groups = [
    { name: "", links: [...L(true, "", "Dashboard", "home"), ...L(c("leads"), "leads/", "Form entries", "inbox", { n: fresh, fresh: true }), ...L(c("users"), "alerts/", "Alerts", "bell", quiet ? { tag: "Off" } : {})] },
    { name: "Content", links: [...types.map((t) => ({ href: `/admin/content/${t}/`, label: TYPES[t as "page"].name, icon: t, n: u.role === "author" ? undefined : counts[t] })), ...L(true, "media/", "Media", "media")] },
    { name: "Website", links: [...L(c("settings"), "design/", "Design", "design"), ...L(c("menus"), "menus/", "Menus", "menu"), ...L(c("settings"), "forms/", "Forms", "form"), ...L(c("redirects"), "redirects/", "Redirects", "redirect"), ...L(c("settings"), "settings/", "Settings", "settings")] },
    { name: "Team", links: [...L(c("users"), "users/", "People", "people"), ...L(c("audit"), "activity/", "Activity", "activity"), ...L(true, "account/", "My account", "account")] },
  ].filter((g) => g.links.length);
  return <div className="pg adm"><a className="skip ab1 on" href="#main">Skip to content</a><header className="ah2"><a href="/admin/" className="alogo"><Mark /><span>Mahekgiri</span><small>admin</small></a><div><a className="ab1 hide" href="/" target="_blank">View site ↗</a><ThemeButton /><a className="acc hide" href="/admin/account/"><Icon k="account" /><span><b>{u.name}</b><small>{ROLES[u.role].name}</small></span></a><form action={logout} className="hide"><button className="ab1">Sign out</button></form></div></header>
    <div className="agr"><aside><Nav groups={groups}><div className="who3"><p><b>{u.name}</b><br />{ROLES[u.role].name}</p><div className="acts"><a className="ab1" href="/" target="_blank">View site ↗</a><form action={logout}><button className="ab1">Sign out</button></form></div></div></Nav></aside><main id="main">{children}</main></div></div>;
}
