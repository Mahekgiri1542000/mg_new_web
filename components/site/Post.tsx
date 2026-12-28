"use client";
import { useEffect, useRef, useState } from "react";
import { A, Art } from "./A";

/** Orange reading bar and the contents list that follows along. */
export function ReadingBar() {
  const [p, set] = useState(0);
  useEffect(() => {
    let raf = 0;
    const run = () => { raf = 0; const a = document.getElementById("article"); if (!a) return; const r = a.getBoundingClientRect(); set(Math.round(Math.max(0, Math.min(1, (120 - r.top) / Math.max(1, r.height - innerHeight + 120))) * 200) / 200); };
    const on = () => { raf ||= requestAnimationFrame(run); };
    run(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", on); removeEventListener("resize", on); };
  }, []);
  return <div className="prg" aria-hidden="true"><i style={{ "--p": p } as React.CSSProperties} /></div>;
}
export function Toc({ items }: { items: { id: string; title: string }[] }) {
  const [on, set] = useState(items[0]?.id);
  useEffect(() => {
    const f = () => { let c = items[0]?.id; for (const x of items) { const e = document.getElementById(x.id); if (e && e.getBoundingClientRect().top < 240) c = x.id; } set(c); };
    f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f);
  }, [items]);
  return <nav className="rl toc" aria-label="On this page"><h2>On this page</h2>{items.map((x) => <a key={x.id} className="t" href={`#${x.id}`} data-on={on === x.id} aria-current={on === x.id ? "location" : undefined}>{x.title}</a>)}</nav>;
}
export function Checklist({ items }: { items: string[] }) {
  const [on, set] = useState<number[]>([]);
  return <div className="ck2">{items.map((t, i) => <label key={i}><input type="checkbox" checked={on.includes(i)} onChange={() => set(on.includes(i) ? on.filter((x) => x !== i) : [...on, i])} />{t}</label>)}<p role="status">{on.length === items.length ? "All set." : `${on.length} of ${items.length} ready`}</p></div>;
}
function useCopy() {
  const [s, set] = useState<"" | "ok" | "no">(""), t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  const copy = (v: string) => { const end = (x: "ok" | "no") => { set(x); clearTimeout(t.current); t.current = setTimeout(() => set(""), 2000); }; navigator.clipboard ? navigator.clipboard.writeText(v).then(() => end("ok"), () => end("no")) : end("no"); };
  return [s, copy] as const;
}
export function CodeBox({ title, code }: { title: string; code: string }) {
  const [s, copy] = useCopy();
  return <div className="cdb"><div><span>{title}</span><button type="button" onClick={() => copy(code.trim())}>{s === "ok" ? "Copied" : s === "no" ? "Select and copy" : "Copy"}</button></div><pre className="m" tabIndex={0} aria-label={title}><code className="m">{code.trim()}</code></pre></div>;
}
const I = ({ children }: { children: React.ReactNode }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" aria-hidden="true">{children}</svg>;
export function Share({ url, title, line, help }: { url: string; title: string; line: string; help: string }) {
  const [s, copy] = useCopy(), u = encodeURIComponent(url);
  return (
    <aside className="rl r2" aria-label="Share and help"><div className="shc"><Art k="mega" className="art3" /><h2>Pass it on</h2><p>{line}</p><div className="sic">
      <button type="button" data-on={s === "ok"} onClick={() => copy(url)}><I>{s === "ok" ? <path d="M4 12.5l5.5 5.5L20 6.5" /> : <><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.6" /><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4L12 18.4" /></>}</I><span role="status">{s === "ok" ? "Copied" : s === "no" ? "Copy blocked" : "Copy link"}</span></button>
      <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`} rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h18v18H3z" fill="none" stroke="currentColor" strokeWidth="2.4" /><path d="M7 10.500h2.400V17.500H7zM7 6.800h2.400v2.200H7zM11.200 10.500h2.300v1c.5-.75 1.300-1.200 2.300-1.200 1.900 0 2.700 1.200 2.700 3.100v4.100h-2.400v-3.700c0-1-.4-1.500-1.200-1.500-.9 0-1.300.6-1.300 1.600v3.600h-2.400z" fill="currentColor" /></svg>LinkedIn</a>
      <a href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`} rel="noopener"><I><path d="M3 4h18v13H11l-5 4v-4H3z" /><path d="M7.500 9h9M7.500 12.500h5.500" /></I>WhatsApp</a>
      <a href={`mailto:?subject=${encodeURIComponent(title)}&body=${u}`}><I><path d="M3 5h18v14H3z" /><path d="M3.500 6l8.500 7 8.500-7" /></I>Email</a></div></div>
      <div className="shc hlp"><Art k="plug" className="art3" /><h2>Stuck on a step?</h2><p>{help}</p><A href="/contact/">Ask for help<I><path d="M5 19L19 5M8 5h11v11" /></I></A></div></aside>
  );
}
