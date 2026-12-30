import { requireUser } from "@/lib/auth";
import { all, one } from "@/lib/db";
import { can, ROLES } from "@/lib/roles";
import { TYPES } from "@/lib/schema";
import { Mark } from "@/components/site/A";
import { ThemeButton } from "@/components/site/Theme";
import { Nav } from "@/components/admin/Nav";
import { logout } from "../actions";
export default async function Panel({ children }: { children: React.ReactNode }) {
  const u = await requireUser(), c = (p: Parameters<typeof can>[1]) => can(u.role, p), counts = Object.fromEntries((await all<{ type: string; n: number }>("SELECT type,COUNT(*) n FROM content GROUP BY type")).map((r) => [r.type, r.n]));
  const fresh = c("leads") ? (await one<{ n: number }>("SELECT COUNT(*) n FROM leads WHERE status='new'"))!.n : 0;
  const types = u.role === "author" ? ["post"] : ["page", "post", "topic", "service", "location", "work"], L = (ok: boolean, href: string, label: string, art: string, n?: number) => (ok ? [{ href: `/admin/${href}`, label, art, n, fresh: href === "leads/" }] : []);
  const pic: Record<string, string> = { page: "blocks", post: "mega", topic: "braces", service: "bot", location: "cursor", work: "code" };
  const groups = [
    { name: "Content", links: [{ href: "/admin/", label: "Dashboard", art: "bolt" }, ...types.map((t) => ({ href: `/admin/content/${t}/`, label: TYPES[t as "page"].name, art: pic[t], n: u.role === "author" ? undefined : counts[t] })), ...L(true, "media/", "Media", "cursor")] },
    { name: "Business", links: [...L(c("leads"), "leads/", "Form entries", "chat", fresh), ...L(c("users"), "alerts/", "Alerts", "mega")] },
    { name: "Website", links: [...L(c("settings"), "design/", "Design", "blocks"), ...L(c("menus"), "menus/", "Menus", "braces"), ...L(c("settings"), "forms/", "Forms", "chat"), ...L(c("redirects"), "redirects/", "Redirects", "cursor"), ...L(c("settings"), "settings/", "Settings", "plug")] },
    { name: "Access", links: [...L(c("users"), "users/", "People", "bot"), ...L(c("audit"), "activity/", "Activity", "seo"), ...L(true, "account/", "My account", "plug")] },
  ].filter((g) => g.links.length);
  return <div className="pg adm"><a className="skip ab1 on" href="#main">Skip to content</a><header className="ah2"><a href="/admin/" className="alogo"><Mark /><span className="hide">Mahekgiri</span><small>admin</small></a><div><a className="ab1 hide" href="/" target="_blank">View site ↗</a><ThemeButton /><form action={logout}><button className="ab1">Sign out</button></form></div></header><div className="agr"><aside><Nav groups={groups} /><p className="who3"><b>{u.name}</b><br />{ROLES[u.role].name}</p></aside><main id="main">{children}</main></div></div>;
}
