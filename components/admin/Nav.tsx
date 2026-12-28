"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
export function Nav({ groups }: { groups: { name: string; links: { href: string; label: string; n?: number }[] }[] }) {
  const p = usePathname(), [open, set] = useState(false); useEffect(() => set(false), [p]);
  return <><button type="button" className="ab1 mb nb" aria-expanded={open} onClick={() => set(!open)}>Menu</button><nav className={`an m ${open ? "op" : ""}`} aria-label="Admin">{groups.map((g) => <div key={g.name}><h2>{g.name}</h2>{g.links.map((l) => <Link key={l.href} href={l.href} className="o" aria-current={(l.href === "/admin/" ? p === l.href : p.startsWith(l.href)) ? "page" : undefined}>{l.label}{!!l.n && <span>{l.n}</span>}</Link>)}</div>)}</nav></>;
}
/** The strict admin policy blocks inline scripts, so the light or dark choice is applied here. */
export function ThemeBoot() { useEffect(() => { const d = document.documentElement; let s: string | null = null; try { s = localStorage.getItem("mg-theme"); } catch { /* private window */ } s ??= d.dataset.mode === "auto" ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : d.dataset.mode ?? "dark"; d.classList.remove("dark", "light"); d.classList.add(s === "light" ? "light" : "dark"); }, []); return null; }
