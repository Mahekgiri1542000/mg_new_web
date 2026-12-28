import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { all } from "@/lib/db";
import { getItem, getSettings } from "@/lib/content";
import { can } from "@/lib/roles";
import { SITE } from "@/lib/seo";
import { SEO_FIELDS, TYPES, emptyOf, isType } from "@/lib/schema";
import { Editor } from "@/components/admin/Editor";
export default async function Page({ params }: { params: Promise<{ type: string; id: string }> }) {
  const u = await requireUser("write"), { type, id } = await params; if (!isType(type)) notFound(); if (u.role === "author" && type !== "post") redirect("/admin/?denied=1");
  const T = TYPES[type], s = await getSettings(), blank = { slug: "", title: "", status: "draft", published_at: null, data: { ...emptyOf(T.fields), ...(T.blocks ? { blocks: [] } : {}) }, seo: emptyOf(SEO_FIELDS) };
  const row = id === "new" ? null : await getItem(Number(id) || 0); if (id !== "new" && (!row || row.type !== type)) notFound();
  if (row && u.role === "author" && (row.author_id !== u.id || row.status === "published")) redirect("/admin/content/post/");
  const item = row ? { id: row.id, slug: row.slug, title: row.title, status: row.status, published_at: row.published_at, updated_at: row.updated_at, data: { ...blank.data, ...row.data }, seo: { ...blank.seo, ...row.seo } } : blank;
  const revs = row ? await all<{ id: number; user_name: string; created_at: number }>("SELECT id,user_name,created_at FROM revisions WHERE content_id=? ORDER BY id DESC", [row.id]) : [];
  const topics = (await all<{ slug: string; data: string }>("SELECT slug,data FROM content WHERE type='topic' ORDER BY sort,id")).map((x) => ({ slug: x.slug, name: JSON.parse(x.data).name as string }));
  return <><p><Link className="lnk" href={`/admin/content/${type}/`}>← {T.name}</Link></p><h1 className="vh">{row ? `Edit ${row.title}` : `New ${T.one}`}</h1><Editor key={row?.id ?? "new"} type={type} item={item} site={SITE.replace(/^https?:\/\//, "")} titleEnd={s.seo.titleEnd} canPublish={can(u.role, "publish")} revisions={revs} topics={topics} forms={s.forms.filter((f) => f.id !== "ticket" && f.id !== "brief").map((f) => ({ slug: f.id, name: f.name }))} /></>;
}
