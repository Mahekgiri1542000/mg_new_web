import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { all } from "@/lib/db";
import { can, ROLES } from "@/lib/roles";
import { TYPES, type TypeKey } from "@/lib/schema";
import { when } from "@/lib/when";
export default async function Page({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const u = await requireUser(), denied = (await searchParams).denied, mine = u.role === "author";
  const recent = await all<{ id: number; type: TypeKey; title: string; status: string; updated_at: number }>(`SELECT id,type,title,status,updated_at FROM content ${mine ? "WHERE author_id=?" : ""} ORDER BY updated_at DESC LIMIT 8`, mine ? [u.id] : []);
  const leads = can(u.role, "leads") ? await all<{ id: number; name: string; kinds: string; created_at: number }>("SELECT id,name,kinds,created_at FROM leads WHERE status='new' ORDER BY id DESC LIMIT 6") : null;
  return <>{denied && <p className="nt bad" role="alert">Your role ({ROLES[u.role].name}) can&apos;t open that page.</p>}<h1>Hello, {u.name.split(" ")[0]}</h1>
    {!u.totp_on && can(u.role, "settings") && <p className="nt tip">Protect this account: <Link className="lnk" href="/admin/account/">turn on two-step sign-in</Link>.</p>}
    <div className="quick2"><Link className="f b" href="/admin/content/post/new/">Write a blog post</Link>{!mine && <><Link className="o b ln" href="/admin/content/page/new/">Add a page</Link><Link className="o b ln" href="/admin/content/location/new/">Add a location</Link></>}</div>
    <div className="two">{leads && <section><h2 className="h3">New leads</h2>{leads.length ? <ul className="rows">{leads.map((l) => <li key={l.id}><Link className="o" href="/admin/leads/"><b>{l.name}</b><span>{l.kinds || "No type chosen"}</span><span>{when(l.created_at)}</span></Link></li>)}</ul> : <p className="empty">No new leads. Messages from your forms appear here.</p>}</section>}
      <section><h2 className="h3">Recently edited</h2>{recent.length ? <ul className="rows">{recent.map((r) => <li key={r.id}><Link className="o" href={`/admin/content/${r.type}/${r.id}/`}><b>{r.title}</b><span>{TYPES[r.type].one}{r.status === "draft" && ", draft"}</span><span>{when(r.updated_at)}</span></Link></li>)}</ul> : <p className="empty">Nothing yet. Write your first post.</p>}</section></div></>;
}
