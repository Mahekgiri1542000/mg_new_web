"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteItem, duplicateItem, getRevision, saveItem } from "@/app/admin/actions";
import { BLOCKS, SEO_FIELDS, TYPES, emptyOf, type Block, type TypeKey } from "@/lib/schema";
import { seoChecks } from "@/lib/checks";
import { slugify } from "@/lib/clean-text";
import { Fields, Lists, Move, swap } from "./Fields";
import { Note, Sure, useAct, when } from "./ui";

type Item = { id?: number; slug: string; title: string; status: string; data: Record<string, any>; seo: Record<string, any>; published_at: number | null; updated_at?: number };
/** A new item gets its own address after the first save, which reopens the editor. This keeps the result message visible. */
let carried: { ok: boolean; note: string } | null = null;
const uid = () => Math.random().toString(36).slice(2, 10);
const local = (t: number | null) => { if (!t) return ""; const d = new Date(t); return new Date(t - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };

export function Editor({ type, item, site, titleEnd, canPublish, revisions, topics, forms }: { type: TypeKey; item: Item; site: string; titleEnd: string; canPublish: boolean; topics: { slug: string; name: string }[]; forms: { slug: string; name: string }[]; revisions: { id: number; user_name: string; created_at: number }[] }) {
  const T = TYPES[type], [x, setX] = useState(item), [tab, setTab] = useState<"content" | "seo" | "history">("content"), [dirty, setDirty] = useState(false), [open, setOpen] = useState(""), [adding, setAdding] = useState(false);
  const { busy, msg, act, setMsg } = useAct(), router = useRouter(), touched = useRef(!!item.id), home = type === "page" && item.slug === "home";
  const set = (p: Partial<Item>) => { setX((o) => ({ ...o, ...p })); setDirty(true); setMsg(null); };
  useEffect(() => { const h = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); }; window.addEventListener("beforeunload", h);
    // Links inside the admin do not reload the page, so the browser's own warning never appears for them.
    const c = (e: MouseEvent) => { const l = (e.target as HTMLElement).closest?.("a"); if (dirty && l && l.target !== "_blank" && !e.ctrlKey && !e.metaKey && !window.confirm("You have unsaved changes. Leave without saving?")) { e.preventDefault(); e.stopPropagation(); } };
    document.addEventListener("click", c, true);
    return () => { window.removeEventListener("beforeunload", h); document.removeEventListener("click", c, true); }; }, [dirty]);
  useEffect(() => { if (carried && item.id) { setMsg(carried); const t = setTimeout(() => { carried = null; }, 0); return () => clearTimeout(t); } }, [item.id, setMsg]);
  const lists = useMemo(() => ({ topics, forms }), [topics, forms]);
  const checks = useMemo(() => seoChecks({ type, title: x.title, data: x.data, seo: x.seo, titleEnd }), [type, x, titleEnd]), good = checks.filter((c) => c.ok).length;
  const save = (status: string) => act(() => saveItem({ id: x.id, type, slug: x.slug, title: x.title, status, publishAt: x.published_at, data: x.data, seo: x.seo, seen: x.updated_at }), (r) => { setDirty(false); setX((o) => ({ ...o, id: r.id, updated_at: r.at, status: r.status as string, slug: r.slug as string })); if (!x.id) carried = { ok: true, note: r.note }; if (!x.id) router.replace(`/admin/content/${type}/${r.id}/`); });
  useEffect(() => { const h = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key === "s") { e.preventDefault(); save(x.status); } }; window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h); });
  const blocks: Block[] = x.data.blocks ?? [], setBlocks = (b: Block[]) => set({ data: { ...x.data, blocks: b } });
  const path = home ? "/" : `/${T.prefix}${x.slug || "…"}/`, live = x.status === "published", groups = [...new Set(Object.values(BLOCKS).map((b) => b.group))];
  const shownTitle = x.seo.title || x.title + titleEnd, shownDesc = x.seo.description || x.data.excerpt || x.data.answer || x.data.what || "";

  return (
    <Lists.Provider value={lists}><div className="ed"><div className="bar2"><div><b>{live ? (x.published_at && x.published_at > Date.now() ? "Scheduled" : "Published") : "Draft"}</b>{dirty && <span> · Unsaved changes</span>}</div><Note m={msg} />
      <div className="acts">{x.id && <a className="ab1" href={`/admin/preview/${x.id}/`} target="_blank" title="Shows the last saved version">Preview</a>}{!home && (!live || canPublish) && <button type="button" className="ab1" disabled={busy} onClick={() => save("draft")}>{live ? "Unpublish" : "Save draft"}</button>}{canPublish && <button type="button" className="ab1 on" disabled={busy} onClick={() => save("published")}>{busy ? "Saving…" : live ? "Update" : "Publish"}</button>}</div></div>
      <div className="ttl2"><label className="lb" htmlFor="ttl">{type === "page" ? "Page name" : "Title"}</label><input id="ttl" className="in big2" value={x.title} placeholder={`Name this ${T.one}`} onChange={(e) => set({ title: e.target.value, ...(touched.current ? {} : { slug: slugify(e.target.value) }) })} />
        <div className="sl"><label htmlFor="slug" className="m">{site}/{home ? "" : T.prefix}</label>{!home && <input id="slug" className="in m" value={x.slug} onChange={(e) => { touched.current = true; set({ slug: e.target.value }); }} onBlur={() => set({ slug: slugify(x.slug, T.prefix === "") })} />}{live && x.id && <a className="m lnk" href={path} target="_blank">Open ↗</a>}</div>{item.id && live && x.slug !== item.slug && <small>The old address will redirect here automatically.</small>}</div>
      <div className="tabs" role="tablist">{([["content", "Content"], ["seo", `Search and AI (${good}/${checks.length})`], ["history", "History"]] as const).map(([k, n]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{n}</button>)}</div>

      {tab === "content" && <div role="tabpanel"><div className="card"><Fields fields={T.fields.filter((f) => !["lang", "group"].includes(f.key))} value={x.data} onChange={(data) => set({ data })} />{type === "page" && <p className="hint">Build the page from sections below. Add one, open it, edit the text.</p>}</div>
        {T.blocks && <><h2 className="h3">Sections</h2>{blocks.map((b, i) => { const B = BLOCKS[b.type], label = [b.title, b.text].flat().find((s) => typeof s === "string" && s) || ""; return <div className={`bk ${b.hidden ? "off" : ""}`} key={b.id}><div className="lh2"><button type="button" className="lt" aria-expanded={open === b.id} onClick={() => setOpen(open === b.id ? "" : b.id)}><b>{B.name}</b> <span>{b.hidden ? "Hidden" : label.slice(0, 60)}</span></button><Move i={i} n={blocks.length} what={B.name} go={(j) => setBlocks(swap(blocks, i, j))} /></div>
          {open === b.id && <div className="bb"><p className="hint">{B.note}</p><Fields fields={B.fields} value={b} onChange={(v) => setBlocks(blocks.map((y) => (y.id === b.id ? { ...v, id: b.id, type: b.type } as Block : y)))} /><div className="acts"><button type="button" className="ab1" onClick={() => setBlocks(blocks.map((y) => (y.id === b.id ? { ...y, hidden: !y.hidden } : y)))}>{b.hidden ? "Show" : "Hide"}</button><button type="button" className="ab1" onClick={() => setBlocks([...blocks.slice(0, i + 1), { ...structuredClone(b), id: uid() }, ...blocks.slice(i + 1)])}>Copy</button><Sure label="Remove" ask="Click again to remove" onYes={() => setBlocks(blocks.filter((y) => y.id !== b.id))} /></div></div>}</div>; })}
          {adding ? <div className="card pick"><div className="dh"><h2>Add a section</h2><button type="button" className="ic" aria-label="Close" onClick={() => setAdding(false)}>×</button></div>{groups.map((g) => <div key={g}><h3 className="m">{g}</h3><div className="pks">{Object.entries(BLOCKS).filter(([, b]) => b.group === g).map(([k, b]) => <button type="button" key={k} onClick={() => { const n = { ...emptyOf(b.fields), id: uid(), type: k } as Block; setBlocks([...blocks, n]); setOpen(n.id); setAdding(false); }}><b>{b.name}</b><span>{b.note}</span></button>)}</div></div>)}</div> : <button type="button" className="ab1 on addb" onClick={() => setAdding(true)}>+ Add a section</button>}</>}
      </div>}

      {tab === "seo" && <div role="tabpanel" className="two"><div className="card"><div className="serp"><small>{site}{path}</small><b>{shownTitle}</b><p>{shownDesc || "Add a description."}</p></div><Fields fields={SEO_FIELDS} value={x.seo} onChange={(seo) => set({ seo })} />{T.fields.some((f) => f.key === "lang") && <><h2 className="h3">Country version</h2><p className="hint">Set this only when the same page exists for several countries. Google then shows each visitor the right one.</p><Fields fields={T.fields.filter((f) => ["lang", "group"].includes(f.key))} value={x.data} onChange={(data) => set({ data })} /></>}{canPublish && <div className="fd"><label className="lb" htmlFor="pa">Publish date and time</label><small>Choose a future time to schedule it.</small><input id="pa" className="in" type="datetime-local" value={local(x.published_at)} onChange={(e) => set({ published_at: e.target.value ? new Date(e.target.value).getTime() : null })} /></div>}</div>
        <div className="card chk"><h2 className="h3">Checks</h2><ul>{checks.map((c) => <li key={c.text} data-ok={c.ok}><span aria-hidden="true">{c.ok ? "✓" : "!"}</span><span className="vh">{c.ok ? "Good: " : "To improve: "}</span>{c.text}</li>)}</ul></div></div>}

      {tab === "history" && <div role="tabpanel" className="card">{revisions.length ? <ul className="rv">{revisions.map((r) => <li key={r.id}><span>{when(r.created_at)}</span><span>{r.user_name}</span><button type="button" className="ab1" disabled={busy} onClick={() => act(() => getRevision(r.id), (v) => { setX((o) => ({ ...o, title: v.title as string, data: v.data as any, seo: v.seo as any })); setDirty(true); setTab("content"); })}>Load this version</button></li>)}</ul> : <p>No older versions yet. Each time you save, the previous version is kept here.</p>}</div>}
      {x.id && !home && <div className="acts end2"><button type="button" className="ab1" disabled={busy} onClick={() => act(() => duplicateItem(x.id!), (r) => router.push(`/admin/content/${type}/${r.id}/`))}>Make a copy</button><Sure label={`Delete ${T.one}`} ask="Click again to delete for good" busy={busy} onYes={() => act(() => deleteItem(x.id!), () => { setDirty(false); router.push(`/admin/content/${type}/`); })} /></div>}</div></Lists.Provider>
  );
}
