"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
export function Nav({ groups }: { groups: { name: string; links: { href: string; label: string; n?: number }[] }[] }) {
  const p = usePathname(), [open, set] = useState(false); useEffect(() => set(false), [p]);
  return <><button type="button" className="ab1 mb nb" aria-expanded={open} onClick={() => set(!open)}>Menu</button><nav className={`an m ${open ? "op" : ""}`} aria-label="Admin">{groups.map((g) => <div key={g.name}><h2>{g.name}</h2>{g.links.map((l) => <Link key={l.href} href={l.href} className="o" aria-current={(l.href === "/admin/" ? p === l.href : p.startsWith(l.href)) ? "page" : undefined}>{l.label}{!!l.n && <span>{l.n}</span>}</Link>)}</div>)}</nav></>;
}
export function ThemeBoot() { useEffect(() => { try { if (localStorage.getItem("mg-theme") === "light") { const c = document.documentElement.classList; c.remove("dark"); c.add("light"); } } catch { /* private window */ } }, []); return null; }
