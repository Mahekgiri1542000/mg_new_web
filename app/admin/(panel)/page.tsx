import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { all } from "@/lib/db";
import { can, ROLES } from "@/lib/roles";
import { TYPES, type TypeKey } from "@/lib/schema";
import { getSettings } from "@/lib/content";
import { seoChecks } from "@/lib/checks";
import { when } from "@/lib/when";
import { Art } from "@/components/site/A";

const DAY = 864e5, IST = 198e5, dayOf = (t: number) => Math.floor((t + IST) / DAY), dayName = (d: number) => new Date(d * DAY).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
type Row = { id: number; type: TypeKey; title: string; status: string; data: string; seo: string; updated_at: number; published_at: number | null };

export default async function Page({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const u = await requireUser(), denied = (await searchParams).denied, mine = u.role === "author", now = Date.now(), today = dayOf(now);
  const rows = await all<Row>(`SELECT id,type,title,status,data,seo,updated_at,published_at FROM content ${mine ? "WHERE author_id=?" : ""} ORDER BY updated_at DESC`, mine ? [u.id] : []);
  const leads = can(u.role, "leads") ? await all<{ id: number; name: string; email: string; kinds: string; status: string; created_at: number }>("SELECT id,name,email,kinds,status,created_at FROM leads ORDER BY id DESC LIMIT 2000") : null;
  const live = rows.filter((r) => r.status === "published" && (r.published_at ?? 0) <= now), drafts = rows.filter((r) => r.status === "draft"), next = rows.filter((r) => r.status === "published" && (r.published_at ?? 0) > now), fresh = leads?.filter((l) => l.status === "new") ?? [];
  const bars = leads && Array.from({ length: 30 }, (_, i) => { const d = today - 29 + i; return { d, n: leads.filter((l) => dayOf(l.created_at) === d).length }; }), month = bars?.reduce((a, b) => a + b.n, 0) ?? 0, top = Math.max(1, ...(bars ?? []).map((b) => b.n));
  const { titleEnd } = (await getSettings()).seo;
  const improve = live.map((r) => ({ r, n: seoChecks({ type: r.type, title: r.title, data: JSON.parse(r.data), seo: JSON.parse(r.seo), titleEnd }).filter((c) => !c.ok).length })).filter((x) => x.n > 1).sort((a, b) => b.n - a.n).slice(0, 5);
  const of = (t: TypeKey) => live.filter((r) => r.type === t).length, stats = [
    ...(leads ? [{ n: fresh.length, name: "New messages", note: "Waiting for your reply", art: "chat", href: "/admin/leads/", hot: fresh.length > 0 }] : []),
    { n: live.length, name: mine ? "Your live posts" : "Live pages", note: mine ? "On the website now" : `${of("page")} pages, ${of("service")} services, ${of("location")} places`, art: "blocks", href: mine ? "/admin/content/post/" : "/admin/content/page/" },
    ...(mine ? [] : [{ n: of("post"), name: "Blog posts", note: `In ${of("topic")} topics`, art: "mega", href: "/admin/content/post/" }]),
    { n: drafts.length + next.length, name: "Not live yet", note: `${drafts.length} ${drafts.length === 1 ? "draft" : "drafts"}, ${next.length} scheduled`, art: "cursor", href: drafts[0] ? `/admin/content/${drafts[0].type}/` : "/admin/content/post/" },
  ];
  const go = (href: string, art: string, label: string) => <Link href={href}><Art k={art} />{label}</Link>;
  return <>{denied && <p className="ntc bad" role="alert">Your role ({ROLES[u.role].name}) can&apos;t open that page.</p>}<div className="ph2"><div><h1>Hello, {u.name.split(" ")[0]}</h1><p>{leads ? fresh.length ? `${fresh.length} new ${fresh.length === 1 ? "message is" : "messages are"} waiting for you.` : "No new messages right now." : "Here is your work at a glance."}</p></div><div className="acts"><Link className="ab1 on" href="/admin/content/post/new/">Write a blog post</Link>{!mine && <Link className="ab1" href="/admin/content/page/new/">Add a page</Link>}</div></div>
    {!u.totp_on && can(u.role, "settings") && <p className="ntc">Protect this account: <Link className="lnk" href="/admin/account/">turn on two-step sign-in</Link>.</p>}
    <div className="dash">{stats.map((s) => <Link key={s.name} href={s.href} className={`stat ${"hot" in s && s.hot ? "hot" : ""}`}><b>{s.n}</b><span>{s.name}</span><small>{s.note}</small><Art k={s.art} eager /></Link>)}</div>
    {bars && <section className="card"><h2 className="h3">Messages in the last 30 days: {month}</h2><p className="hint">From your forms and the chat helper. Point at a bar to see its day.</p>
      {month ? <><ol className="trend">{bars.map((b) => <li key={b.d} tabIndex={b.n ? 0 : undefined}><i style={{ height: `${(b.n / top) * 88}%` }} /><span>{dayName(b.d)}: {b.n}</span></li>)}</ol><p className="trx" aria-hidden="true"><span>{dayName(bars[0].d)}</span><span>Busiest day: {top}</span><span>Today</span></p></> : <p className="empty">No messages in this time. New ones will show here.</p>}</section>}
    {can(u.role, "settings") && <section className="card"><h2 className="h3">Change your website</h2><div className="shorts">{go("/admin/content/page/", "blocks", "Edit pages")}{go("/admin/content/service/", "bot", "Edit services")}{go("/admin/content/work/", "code", "Edit work")}{go("/admin/design/", "bolt", "Colours and fonts")}{go("/admin/menus/", "braces", "Menus")}{go("/admin/forms/", "chat", "Form fields")}{go("/admin/settings/", "plug", "Contact details")}</div></section>}
    <div className="two">{leads && <section className="card"><h2 className="h3">New messages</h2>{fresh.length ? <ul className="rows">{fresh.slice(0, 6).map((l) => <li key={l.id}><Link href="/admin/leads/"><b>{l.name || l.email || "No name given"}</b><span>{l.kinds || "No type chosen"}</span><span>{when(l.created_at)}</span></Link></li>)}</ul> : <p className="empty">You have answered everything.</p>}</section>}
      <section className="card"><h2 className="h3">Recently edited</h2>{rows.length ? <ul className="rows">{rows.slice(0, 7).map((r) => <li key={r.id}><Link href={`/admin/content/${r.type}/${r.id}/`}><b>{r.title}</b><span>{TYPES[r.type].one}{r.status === "draft" && ", draft"}</span><span>{when(r.updated_at)}</span></Link></li>)}</ul> : <p className="empty">Nothing yet. Write your first post.</p>}</section>
      {improve.length > 0 && <section className="card"><h2 className="h3">Could rank better</h2><p className="hint">These pages miss a few search checks. Open one and choose the Search and AI tab.</p><ul className="rows">{improve.map(({ r, n }) => <li key={r.id}><Link href={`/admin/content/${r.type}/${r.id}/`}><b>{r.title}</b><span>{TYPES[r.type].one}</span><span>{n} to improve</span></Link></li>)}</ul></section>}</div></>;
}
