"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Find } from "./Find";
import { Icon } from "./Icon";
export type NavLink = { href: string; label: string; icon: string; n?: number; fresh?: boolean; tag?: string; out?: boolean };
export function Nav({ groups, children }: { groups: { name: string; links: NavLink[] }[]; children?: React.ReactNode }) {
  const p = usePathname(), [open, set] = useState(false), nav = useRef<HTMLElement>(null);
  useEffect(() => { set(false); const n = nav.current, a = n?.querySelector<HTMLElement>("[aria-current]"); if (n && a && (a.offsetTop < n.scrollTop || a.offsetTop + a.offsetHeight > n.scrollTop + n.clientHeight)) n.scrollTop = a.offsetTop - n.clientHeight / 2; }, [p]);
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => { if (e.key === "Escape" && !document.querySelector("dialog[open]")) { set(false); document.querySelector<HTMLElement>(".nb")?.focus(); } }; addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [open]);
  const inside = (l: NavLink) => <><Icon k={l.icon} />{l.label}{l.tag ? <span data-new>{l.tag}</span> : !!l.n && <span data-new={l.fresh || undefined}>{l.n}{l.fresh && <span className="vh"> new</span>}</span>}</>;
  return <><button type="button" className="ab1 nb" aria-expanded={open} onClick={() => set(!open)}>{open ? "Close" : "Menu"}</button><div className={`an ${open ? "op" : ""}`}><Find screens={groups.flatMap((g) => g.links.filter((l) => !l.out).map((l) => ({ t: l.label, k: "Screen", icon: l.icon, href: l.href })))} />
    <nav aria-label="Admin" ref={nav}>{groups.map((g, i) => <div key={i}>{g.name && <h2>{g.name}</h2>}{g.links.map((l) => l.out ? <a key={l.href} href={l.href} target="_blank">{inside(l)}</a> : <Link key={l.href} href={l.href} aria-current={(l.href === "/admin/" ? p === l.href : p.startsWith(l.href)) ? "page" : undefined}>{inside(l)}</Link>)}</div>)}</nav>{children}</div></>;
}
/** The strict admin policy blocks inline scripts, so the light or dark choice is applied here. */
export function ThemeBoot() { useEffect(() => { const d = document.documentElement; let s: string | null = null; try { s = localStorage.getItem("mg-theme"); } catch { /* private window */ } s ??= d.dataset.mode === "auto" ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : d.dataset.mode ?? "dark"; d.classList.remove("dark", "light"); d.classList.add(s === "light" ? "light" : "dark"); }, []); return null; }
