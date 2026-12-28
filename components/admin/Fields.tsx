"use client";
import { createContext, useContext, useId, useState } from "react";
import dynamic from "next/dynamic";
import { emptyOf, type Field } from "@/lib/schema";
import { MediaPicker } from "./Media";
const Rich = dynamic(() => import("./Rich"), { ssr: false, loading: () => <div className="in rich">Loading editor…</div> });

type L = { slug: string; name: string }[];
/** Choices that depend on content: blog topics and forms. */
export const Lists = createContext<{ topics: L; forms: L }>({ topics: [], forms: [] });

type P = { fields: Field[]; value: Record<string, any>; onChange: (v: Record<string, any>) => void };
export function Fields({ fields, value, onChange }: P) {
  return <div className="fs">{fields.map((f) => <One key={f.key} f={f} v={value[f.key]} set={(v) => onChange({ ...value, [f.key]: v })} />)}</div>;
}
function One({ f, v, set }: { f: Field; v: any; set: (v: any) => void }) {
  const { topics, forms } = useContext(Lists);
  const id = useId(), help = f.help && <small id={`${id}h`}>{f.help}</small>, d = f.help ? `${id}h` : undefined;
  if (f.kind === "toggle") return <div className="fd"><label className="tgl"><input type="checkbox" checked={!!v} onChange={(e) => set(e.target.checked)} aria-describedby={d} />{f.label}</label>{help}</div>;
  if (f.kind === "list") return <List f={f} v={Array.isArray(v) ? v : []} set={set} />;
  if (f.kind === "rich") return <div className="fd wide"><span className="lb">{f.label}</span>{help}<Rich value={v || ""} onChange={set} label={f.label} /></div>;
  if (f.kind === "image") return <div className="fd"><span className="lb">{f.label}</span>{help}<MediaPicker value={v || ""} onChange={set} /></div>;
  const c = { id, className: "in", "aria-describedby": d };
  return <div className={`fd ${f.kind === "area" || f.kind === "lines" ? "wide" : ""}`}><label htmlFor={id} className="lb">{f.label}</label>{help}
    {f.kind === "topic" || f.kind === "form" ? <select {...c} value={v ?? ""} onChange={(e) => set(e.target.value)}><option value="">{f.kind === "form" ? "Choose a form" : "No topic"}</option>{(f.kind === "form" ? forms : topics).map((o) => <option key={o.slug} value={o.slug}>{o.name}</option>)}</select>
      : f.kind === "area" ? <textarea {...c} rows={3} value={v ?? ""} onChange={(e) => set(e.target.value)} />
      : f.kind === "lines" ? <textarea {...c} rows={Math.min(9, Math.max(3, (v?.length ?? 0) + 1))} value={(v ?? []).join("\n")} onChange={(e) => set(e.target.value.split("\n"))} />
      : f.kind === "select" ? <select {...c} value={v ?? ""} onChange={(e) => set(e.target.value)}>{f.options?.map((o) => { const [k, n] = typeof o === "string" ? [o, o] : o; return <option key={k} value={k}>{n}</option>; })}</select>
      : <input {...c} type="text" value={v ?? ""} placeholder={f.kind === "url" ? "/contact/ or https://" : undefined} onChange={(e) => set(e.target.value)} />}</div>;
}
export const swap = <T,>(l: T[], i: number, j: number) => { if (j < 0 || j >= l.length) return l; const c = [...l]; [c[i], c[j]] = [c[j], c[i]]; return c; };
export const Move = ({ i, n, go, what }: { i: number; n: number; go: (j: number) => void; what: string }) => <><button type="button" className="ic" disabled={i === 0} aria-label={`Move ${what} up`} onClick={() => go(i - 1)}>↑</button><button type="button" className="ic" disabled={i === n - 1} aria-label={`Move ${what} down`} onClick={() => go(i + 1)}>↓</button></>;

function List({ f, v, set }: { f: Field; v: any[]; set: (v: any[]) => void }) {
  const [open, setOpen] = useState(-1), name = (x: any) => { const t = (f.fields ?? []).map((k) => x[k.key]).find((s) => typeof s === "string" && s); return t ? t.slice(0, 70) : `New ${f.itemLabel?.toLowerCase()}`; };
  return <fieldset className="fd wide ls"><legend className="lb">{f.label}</legend>{f.help && <small>{f.help}</small>}
    {v.map((x, i) => <div className="li" key={i}><div className="lh2"><button type="button" className="lt" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>{name(x)}</button><Move i={i} n={v.length} what={name(x)} go={(j) => { set(swap(v, i, j)); setOpen(-1); }} /><button type="button" className="ic" aria-label={`Remove ${name(x)}`} onClick={() => { set(v.filter((_, k) => k !== i)); setOpen(-1); }}>×</button></div>
      {open === i && <Fields fields={f.fields ?? []} value={x} onChange={(n) => set(v.map((y, k) => (k === i ? n : y)))} />}</div>)}
    <button type="button" className="ab1" onClick={() => { set([...v, emptyOf(f.fields ?? [])]); setOpen(v.length); }}>+ Add {f.itemLabel?.toLowerCase()}</button></fieldset>;
}
