import { requireUser } from "@/lib/auth";
import { all, one } from "@/lib/db";
import { can, ROLES } from "@/lib/roles";
import { TYPES } from "@/lib/schema";
import { Logo } from "@/components/site/A";
import { ThemeButton } from "@/components/site/Theme";
import { Nav } from "@/components/admin/Nav";
import { logout } from "../actions";
export default async function Panel({ children }: { children: React.ReactNode }) {
  const u = await requireUser(), c = (p: Parameters<typeof can>[1]) => can(u.role, p), counts = Object.fromEntries((await all<{ type: string; n: number }>("SELECT type,COUNT(*) n FROM content GROUP BY type")).map((r) => [r.type, r.n]));
  const fresh = c("leads") ? (await one<{ n: number }>("SELECT COUNT(*) n FROM leads WHERE status='new'"))!.n : 0;
  const types = u.role === "author" ? ["post"] : ["page", "post", "topic", "service", "location", "work"], L = (ok: boolean, href: string, label: string, n?: number) => (ok ? [{ href: `/admin/${href}`, label, n }] : []);
  const groups = [
    { name: "content", links: [{ href: "/admin/", label: "./dashboard" }, ...types.map((t) => ({ href: `/admin/content/${t}/`, label: `./${TYPES[t as "page"].name.toLowerCase().replace(" ", "-")}`, n: u.role === "author" ? undefined : counts[t] })), ...L(true, "media/", "./media")] },
    { name: "business", links: [...L(c("leads"), "leads/", "./form-entries", fresh)] },
    { name: "site", links: [...L(c("settings"), "design/", "./design"), ...L(c("settings"), "forms/", "./forms"), ...L(c("menus"), "menus/", "./menus"), ...L(c("redirects"), "redirects/", "./redirects"), ...L(c("users"), "alerts/", "./alerts"), ...L(c("settings"), "settings/", "./settings")] },
    { name: "access", links: [...L(c("users"), "users/", "./people"), ...L(c("audit"), "activity/", "./activity"), ...L(true, "account/", "./my-account")] },
  ].filter((g) => g.links.length);
  return <div className="pg adm"><a className="skip ab1 on" href="#main">Skip to content</a><header className="ah2"><a href="/admin/" className="logo m"><Logo />admin</a><div><a className="ab1 dk" href="/" target="_blank">View site ↗</a><ThemeButton /><form action={logout}><button className="ab1">Sign out</button></form></div></header><div className="ag"><aside><Nav groups={groups} /><p className="who3"><b>{u.name}</b><br />{ROLES[u.role].name}</p></aside><main id="main">{children}</main></div></div>;
}
