"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { A, Art, Chevron, Logo } from "./A";
import { ThemeButton } from "./Theme";
import type { Link } from "@/lib/settings";

type Props = {
  links: Link[]; email: string; title: string; text: string; handle: string;
  services: { name: string; tip: string; art: string; path: string }[];
  cats: { name: string; n: number }[];
  sites: { host: string; cat: string; image: string; path: string }[];
  total: number;
};

export function Header(p: Props) {
  const path = usePathname();
  const [mega, setMega] = useState(""), [menu, setMenu] = useState(false), [sub, setSub] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined), root = useRef<HTMLElement>(null);
  const show = (k: string) => { clearTimeout(timer.current); setMega(k); };
  const press = (k: string, e: React.MouseEvent) => { const mouse = e.detail > 0 && window.matchMedia("(hover: hover)").matches; show(!mouse && mega === k ? "" : k); };
  useEffect(() => { setMega(""); setMenu(false); setSub(""); }, [path]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const here = (h: string) => (h === "/" ? path === "/" : path.startsWith(h)) ? ("page" as const) : undefined;
  const q = (c: string) => `/work/?industry=${encodeURIComponent(c)}`;

  return (
    <header className="top" ref={root} onClick={(e) => { if ((e.target as HTMLElement).closest("a")) { show(""); setMenu(false); setSub(""); } }} onMouseEnter={() => clearTimeout(timer.current)} onMouseLeave={() => { timer.current = setTimeout(() => setMega(""), 220); }}
      onKeyDown={(e) => { if (e.key === "Escape" && mega) { root.current?.querySelector<HTMLElement>('.bar [aria-expanded="true"]')?.focus(); show(""); } }}
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) show(""); }}>
      <div className="bar">
        <A href="/" className="logo o m" onMouseEnter={() => show("")}><Logo />{p.handle}</A>
        <nav className="dk m" aria-label="Main">
          {p.links.map((l) => l.menu ? (
            <div className="sp" key={l.label} data-open={mega === l.menu} onMouseEnter={() => show(l.menu!)}>
              <A href={l.href} className="o nv" aria-current={here(l.href)}>{l.label}</A>
              <button type="button" className="o chv" aria-label={`Show ${l.menu} menu`} aria-expanded={mega === l.menu} onClick={(e) => press(l.menu!, e)}><Chevron /></button>
            </div>
          ) : <A key={l.label} href={l.href} className="o nv" aria-current={here(l.href)} onMouseEnter={() => show("")}>{l.label}</A>)}
        </nav>
        <div>
          <ThemeButton />
          <A href="/contact/" className="nv f m dk hire">hire me</A>
          <button type="button" className="sq f mb" aria-label="Menu" aria-expanded={menu} onClick={() => { setMenu(!menu); setSub(""); }}>
            <svg width="24" height="24" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden="true"><path d="M2 6h16M2 14h16" /></svg>
          </button>
        </div>
      </div>

      {menu && (
        <nav className="m mnu" aria-label="Menu" style={{ borderTop: "1px solid var(--line)" }}>
          {p.links.map((l) => (
            <div key={l.label}>
              <div className="sp">
                <A href={l.href} className="o nv" style={{ height: 58 }} aria-current={here(l.href)}>{l.label}</A>
                {l.menu && <button type="button" className="o chv" style={{ width: 64 }} aria-label={`Show ${l.menu} menu`} aria-expanded={sub === l.menu} onClick={() => setSub(sub === l.menu ? "" : l.menu!)}><Chevron s={16} /></button>}
              </div>
              {l.menu && sub === l.menu && <div className="sub">
                {l.menu === "services" ? p.services.map((s) => <A key={s.path} href={s.path} className="mi"><Art k={s.art} /><b>{s.name}</b></A>)
                  : p.cats.map((c) => <a key={c.name} href={q(c.name)} className="c o"><span>{c.name}</span><span>{c.n}</span></a>)}
              </div>}
            </div>
          ))}
          <A href="/contact/" className="f b" style={{ display: "flex" }}>Start a project</A>
        </nav>
      )}

      {mega === "services" && (
        <div className="mg dk"><div className="mgs">
          {p.services.map((s) => <A key={s.path} href={s.path} className="mi"><Art k={s.art} /><span style={{ minWidth: 0 }}><b>{s.name}</b><i>{s.tip}</i></span></A>)}
        </div><div className="mga inv"><h3>{p.title}</h3><p>{p.text}</p><a className="t" style={{ fontWeight: 700 }} href={`mailto:${p.email}`}>{p.email}</a><A href="/contact/" className="f b">Start a project</A></div></div>
      )}
      {mega === "work" && (
        <div className="mg mw dk"><div className="mc">
          {p.cats.map((c) => <a key={c.name} href={q(c.name)} className="c o"><span>{c.name}</span><span className="m">{c.n}</span></a>)}
          <A href="/work/" className="f b">View all {p.total} live sites</A>
        </div><div className="mgs" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
          {p.sites.map((s) => <A key={s.path} href={s.path} className="tile o"><span className="ph">{s.image && <img src={s.image} alt="" />}</span><span className="cap"><span style={{ minWidth: 0 }}><b>{s.host}</b><i>{s.cat}</i></span></span></A>)}
        </div></div>
      )}
    </header>
  );
}
