import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { all } from "@/lib/db";
import { can, ROLES } from "@/lib/roles";
import { TYPES, type TypeKey } from "@/lib/schema";
import { getSettings } from "@/lib/content";
import { seoChecks } from "@/lib/checks";
import { ago } from "@/lib/when";
import { lastAlerts, loadAlerts } from "@/lib/notify";
import { Art } from "@/components/site/A";
import { Icon } from "@/components/admin/Icon";

const DAY = 864e5, IST = 198e5, dayOf = (t: number) => Math.floor((t + IST) / DAY), dayName = (d: number) => new Date(d * DAY).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
type Row = { id: number; type: TypeKey; title: string; status: string; data: string; seo: string; updated_at: number; published_at: number | null };

export default async function Page({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const u = await requireUser(), denied = (await searchParams).denied, mine = u.role === "author", now = Date.now(), today = dayOf(now);
  const rows = await all<Row>(`SELECT id,type,title,status,data,seo,updated_at,published_at FROM content ${mine ? "WHERE author_id=?" : ""} ORDER BY updated_at DESC`, mine ? [u.id] : []);
  const leads = can(u.role, "leads") ? await all<{ id: number; name: string; email: string; kinds: string; form: string; message: string; status: string; created_at: number }>("SELECT id,name,email,kinds,form,substr(message,1,160) message,status,created_at FROM leads ORDER BY id DESC LIMIT 2000") : null;
  const live = rows.filter((r) => r.status === "published" && (r.published_at ?? 0) <= now), drafts = rows.filter((r) => r.status === "draft"), next = rows.filter((r) => r.status === "published" && (r.published_at ?? 0) > now), fresh = leads?.filter((l) => l.status === "new") ?? [];
  const bars = leads && Array.from({ length: 30 }, (_, i) => { const d = today - 29 + i; return { d, n: leads.filter((l) => dayOf(l.created_at) === d).length }; }), month = bars?.reduce((a, b) => a + b.n, 0) ?? 0, top = Math.max(1, ...(bars ?? []).map((b) => b.n));
  const { titleEnd } = (await getSettings()).seo;
  const improve = live.map((r) => ({ r, n: seoChecks({ type: r.type, title: r.title, data: JSON.parse(r.data), seo: JSON.parse(r.seo), titleEnd }).filter((c) => !c.ok).length })).filter((x) => x.n > 1).sort((a, b) => b.n - a.n).slice(0, 5);
  const kinds = (mine ? ["post"] : ["page", "post", "service", "location", "work"]) as TypeKey[], waiting = drafts.length + next.length, first = drafts[0] ?? next[0];
  const boss = can(u.role, "users"), al = boss ? await loadAlerts() : null, last = boss ? await lastAlerts() : {}, todo: { t: string; d: string; href: string; go: string }[] = [];
  if (al && !al.email.on && !al.telegram.on && !al.push.on) todo.push({ t: "Alerts are off", d: "Nobody tells you when a visitor writes. Visitors get no thank-you email either.", href: "/admin/alerts/", go: "Connect email" });
  else if (al?.email.on && last.email && !last.email.ok) todo.push({ t: "The last email could not be sent", d: last.email.note, href: "/admin/alerts/", go: "Fix it" });
  if (!u.totp_on && can(u.role, "settings")) todo.push({ t: "Protect your account", d: "Turn on two-step sign-in, so a stolen password is not enough.", href: "/admin/account/", go: "Turn it on" });
  const tile = (href: string, art: string, label: string, note: string) => <Link href={href}><Art k={art} /><b>{label}</b><small>{note}</small></Link>;
  return <>{denied && <p className="ntc bad" role="alert">Your role ({ROLES[u.role].name}) can&apos;t open that page.</p>}
    <div className="ph2"><h1>Hello, {u.name.split(" ")[0]}</h1><div className="acts">{!mine && <Link className="ab1" href="/admin/content/page/new/">Add a page</Link>}<Link className="ab1 on" href="/admin/content/post/new/">Write a blog post</Link></div></div>
    {todo.length > 0 && <section className="need" aria-label="Needs your attention">{todo.map((x) => <div key={x.t}><p><b>{x.t}.</b> {x.d}</p><Link className="lnk" href={x.href}>{x.go}</Link></div>)}</section>}
    <div className="hm"><div>
      {leads && <section className="card inx" aria-label="Messages"><div className="big1" data-hot={fresh.length > 0}><p><b>{fresh.length}</b><span>{fresh.length === 1 ? "message waits" : "messages wait"} for your answer</span></p>
        {bars && month > 0 && <div><ol className="trend" aria-label="Messages per day, last 30 days">{bars.map((b) => <li key={b.d} tabIndex={b.n ? 0 : undefined}><i style={{ height: `${(b.n / top) * 100}%` }} /><span>{dayName(b.d)}: {b.n}</span></li>)}</ol><p className="trx"><span>{dayName(bars[0].d)}</span><span>{month} in 30 days</span><span>Today</span></p></div>}</div>
        {fresh.length ? <ul className="mls">{fresh.slice(0, 5).map((l) => <li key={l.id}><Link href={`/admin/leads/?open=${l.id}`}><b>{l.name || l.email || "No name given"}</b><span>{l.message || l.kinds || "No text"}</span><small>{ago(l.created_at, now)}</small></Link></li>)}</ul> : <p className="empty">You have answered everything. New messages from your forms and chat show here.</p>}
        <Link className="more1" href="/admin/leads/">{fresh.length > 5 ? `See all ${fresh.length} new messages` : "Open form entries"}</Link></section>}
      <section className="card"><h2 className="h3">Continue editing</h2>{rows.length ? <ul className="mls">{rows.slice(0, 5).map((r) => <li key={r.id}><Link href={`/admin/content/${r.type}/${r.id}/`}><b>{r.title}</b><span>{TYPES[r.type].one}{r.status === "draft" && ", draft"}</span><small>{ago(r.updated_at, now)}</small></Link></li>)}</ul> : <p className="empty">Nothing yet. Write your first post.</p>}</section>
    </div><div>
      <section className="card"><h2 className="h3">{live.length} {mine ? "live posts" : "live pages"}</h2><ul className="cnt">{kinds.map((t) => <li key={t}><Link href={`/admin/content/${t}/`}><Icon k={t} />{TYPES[t].name}<b>{live.filter((r) => r.type === t).length}</b></Link><Link className="ic" href={`/admin/content/${t}/new/`} aria-label={`New ${TYPES[t].one}`} title={`New ${TYPES[t].one}`}><Icon k="plus" /></Link></li>)}</ul>{first && <p className="hint">{waiting} not live yet. <Link className="lnk" href={`/admin/content/${first.type}/${first.id}/`}>Open {first.title}</Link></p>}</section>
      {improve.length > 0 && <section className="card"><h2 className="h3">Could rank better</h2><p className="hint">Open one, then choose Search and AI.</p><ul className="mls sm">{improve.map(({ r, n }) => <li key={r.id}><Link href={`/admin/content/${r.type}/${r.id}/`}><b>{r.title}</b><small>{n} to fix</small></Link></li>)}</ul></section>}
    </div></div>
    {can(u.role, "settings") && <section aria-labelledby="chg"><h2 className="h3" id="chg">Change your website</h2><div className="tiles">{tile("/admin/design/", "bolt", "Colours and fonts", "The look of every page")}{tile("/admin/menus/", "braces", "Menus", "Header and footer links")}{tile("/admin/forms/", "chat", "Form fields", "What visitors fill in")}{tile("/admin/settings/", "plug", "Contact details", "Phone, email, address")}</div></section>}</>;
}
