"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Art } from "@/components/site/A";
export function Nav({ groups }: { groups: { name: string; links: { href: string; label: string; art: string; n?: number; fresh?: boolean }[] }[] }) {
  const p = usePathname(), [open, set] = useState(false); useEffect(() => set(false), [p]);
  return <><button type="button" className="ab1 nb" aria-expanded={open} onClick={() => set(!open)}>Menu</button><nav className={`an ${open ? "op" : ""}`} aria-label="Admin">{groups.map((g) => <div key={g.name}><h2>{g.name}</h2>{g.links.map((l) => <Link key={l.href} href={l.href} aria-current={(l.href === "/admin/" ? p === l.href : p.startsWith(l.href)) ? "page" : undefined}><Art k={l.art} eager />{l.label}{!!l.n && <span data-new={l.fresh || undefined}>{l.n}{l.fresh && <span className="vh"> new</span>}</span>}</Link>)}</div>)}</nav></>;
}
/** The strict admin policy blocks inline scripts, so the light or dark choice is applied here. */
export function ThemeBoot() { useEffect(() => { const d = document.documentElement; let s: string | null = null; try { s = localStorage.getItem("mg-theme"); } catch { /* private window */ } s ??= d.dataset.mode === "auto" ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : d.dataset.mode ?? "dark"; d.classList.remove("dark", "light"); d.classList.add(s === "light" ? "light" : "dark"); }, []); return null; }
