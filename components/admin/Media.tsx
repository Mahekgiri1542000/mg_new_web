"use client";
import { useEffect, useRef, useState } from "react";
import { deleteMedia, listMedia, saveAlt, uploadMedia } from "@/app/admin/actions";
import { Note, Sure, useAct } from "./ui";

type M = { id: number; src: string; name: string; alt: string; w: number; h: number; size: number };
export function Upload({ onDone }: { onDone: (src: string) => void }) {
  const { busy, msg, act } = useAct(), ref = useRef<HTMLInputElement>(null);
  return <div className="up"><label className="ab1 on">{busy ? "Uploading…" : "Upload a picture"}<input ref={ref} className="vh" type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const d = new FormData(); d.set("file", f); act(() => uploadMedia(d), (r) => onDone(r.src!)); e.target.value = ""; }} /></label><small>JPG, PNG, WebP, AVIF or GIF, up to 10 MB. Resized and converted for you.</small><Note m={msg} /></div>;
}
export function MediaDialog({ onPick, onClose }: { onPick: (m: M) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), [l, set] = useState<M[] | null>(null), load = () => listMedia().then(set, () => set([]));
  useEffect(() => { ref.current?.showModal(); load(); }, []);
  return <dialog ref={ref} className="dlg" onClose={onClose} aria-label="Choose a picture"><div className="dh"><h2>Choose a picture</h2><button type="button" className="ic" aria-label="Close" onClick={onClose}>×</button></div><Upload onDone={load} />
    {!l ? <p>Loading…</p> : l.length ? <div className="mgr">{l.map((m) => <button type="button" key={m.id} onClick={() => onPick(m)}><img src={m.src} alt={m.alt || m.name} loading="lazy" /></button>)}</div> : <p>No pictures yet. Upload the first one.</p>}</dialog>;
}
export function MediaPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, set] = useState(false);
  return <div className="mp">{value && <img src={value} alt="" />}<div><button type="button" className="ab1" onClick={() => set(true)}>{value ? "Change picture" : "Choose picture"}</button>{value && <button type="button" className="ab1" onClick={() => onChange("")}>Remove</button>}</div>{open && <MediaDialog onClose={() => set(false)} onPick={(m) => { onChange(m.src); set(false); }} />}</div>;
}
export function MediaGrid({ items, canDelete }: { items: M[]; canDelete: boolean }) {
  const { busy, msg, act } = useAct();
  return <><Upload onDone={() => {}} /><Note m={msg} />{items.length ? <div className="mgl">{items.map((m) => <figure key={m.id}><img src={m.src} alt={m.alt} loading="lazy" /><figcaption><b>{m.name}</b><small>{m.w} × {m.h}, {Math.round(m.size / 1024)} KB</small><input className="in" aria-label={`Description of ${m.name}`} placeholder="Describe the picture" defaultValue={m.alt} onBlur={(e) => { if (e.target.value !== m.alt) act(() => saveAlt(m.id, e.target.value)); }} />{canDelete && <Sure label="Delete" ask="Click again to delete" busy={busy} onYes={() => act(() => deleteMedia(m.id))} />}</figcaption></figure>)}</div> : <p className="empty">No pictures yet. Upload one, or add pictures while you write.</p>}</>;
}
