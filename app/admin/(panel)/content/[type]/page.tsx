import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { all } from "@/lib/db";
import { can } from "@/lib/roles";
import { TYPES, isType, pathOf } from "@/lib/schema";
import { when } from "@/lib/when";
import { Order } from "@/components/admin/Forms";
export default async function Page({ params, searchParams }: { params: Promise<{ type: string }>; searchParams: Promise<{ q?: string }> }) {
  const u = await requireUser("write"), { type } = await params, q = String((await searchParams).q ?? "").slice(0, 80); if (!isType(type)) notFound(); if (u.role === "author" && type !== "post") redirect("/admin/?denied=1");
  const T = TYPES[type], mine = u.role === "author", args: (string | number)[] = [type]; let w = "type=?"; if (mine) { w += " AND author_id=?"; args.push(u.id); } if (q) { w += " AND (title LIKE ? OR slug LIKE ?)"; args.push(`%${q}%`, `%${q}%`); }
  const rows = await all<{ id: number; slug: string; title: string; status: string; updated_at: number; published_at: number }>(`SELECT id,slug,title,status,updated_at,published_at FROM content WHERE ${w} ORDER BY ${type === "post" ? "COALESCE(published_at,updated_at) DESC" : "sort,id"}`, args), sortable = type !== "post" && type !== "page" && !q && can(u.role, "publish");
  return <><div className="ph2"><div><h1>{T.name}</h1><p>{T.note}</p></div><div className="acts"><form className="srch"><input className="in" type="search" name="q" defaultValue={q} placeholder={`Search ${T.name.toLowerCase()}`} aria-label={`Search ${T.name.toLowerCase()}`} /><button className="ab1">Search</button></form><Link className="ab1 on" href={`/admin/content/${type}/new/`}>+ New {T.one}</Link></div></div>
    {rows.length ? <div className="tw"><table className="tb"><thead><tr><th>Title</th><th>Status</th><th>Edited</th>{sortable && <th>Order</th>}<th><span className="vh">Actions</span></th></tr></thead><tbody>{rows.map((r, i) => <tr key={r.id}><td><Link className="lnk" href={`/admin/content/${type}/${r.id}/`}>{r.title}</Link><span className="m mut">{pathOf(type, r.slug)}</span></td><td data-l="Status"><span className={`st ${r.status === "published" && r.published_at > Date.now() ? "later" : r.status}`}>{r.status === "draft" ? "Draft" : r.published_at > Date.now() ? "Scheduled" : "Published"}</span></td><td data-l="Edited">{when(r.updated_at)}</td>{sortable && <td data-l="Order"><Order id={r.id} first={i === 0} last={i === rows.length - 1} title={r.title} /></td>}<td className="ra"><Link className="ab1" href={`/admin/content/${type}/${r.id}/`} aria-label={`Edit ${r.title}`}>Edit</Link>{r.status === "published" && (r.published_at ?? 0) <= Date.now() && <a className="ab1" href={pathOf(type, r.slug)} target="_blank" aria-label={`View ${r.title}`}>View ↗</a>}</td></tr>)}</tbody></table></div> : <p className="empty">{q ? `Nothing matches “${q}”.` : `No ${T.name.toLowerCase()} yet. Create the first one.`}</p>}</>;
}
