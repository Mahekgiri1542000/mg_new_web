"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
const I: Record<string, string> = {
  home: "M3 11l9-8 9 8v10h-6v-6H9v6H3z", inbox: "M3 4h18v16H3zM3 13h5l2 3h4l2-3h5", bell: "M6 17V10a6 6 0 0112 0v7l2 2H4zM10 22h4", page: "M5 3h9l5 5v13H5zM14 3v5h5", post: "M4 20l1-5L16 4l4 4L9 19zM13 7l4 4", topic: "M3 6h7l2 3h9v11H3z", service: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", location: "M12 21s7-6.5 7-12a7 7 0 00-14 0c0 5.500 7 12 7 12zM12 11.500a2.500 2.500 0 100-5 2.500 2.500 0 000 5z", work: "M3 7h18v13H3zM8 7V4h8v3M3 13h18", media: "M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M16 9h.01",
  design: "M12 3a9 9 0 100 18c2 0 2-1.500 1.500-2.500S13.500 16 15 16h3a3 3 0 003-3c0-5.500-4-10-9-10zM7.500 11h.01M11 7.500h.01M16 9h.01", menu: "M4 6h16M4 12h16M4 18h10", form: "M4 3h16v18H4zM8 8h8M8 12h8M8 16h4", redirect: "M4 18v-5a4 4 0 014-4h12M15 4l5 5-5 5", settings: "M4 7h10M18 7h2M4 17h2M10 17h10M16 4.500v5M8 14.500v5", people: "M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M16 3.500a4 4 0 010 7M18 14.500a7 7 0 014 6.500", activity: "M3 12h4l3-8 4 16 3-8h4", account: "M12 12a4.500 4.500 0 100-9 4.500 4.500 0 000 9zM4 21a8 8 0 0116 0",
};
export const Icon = ({ k }: { k: string }) => <svg className="ni" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={I[k] ?? I.page} /></svg>;
export type NavLink = { href: string; label: string; icon: string; n?: number; fresh?: boolean; tag?: string };
export function Nav({ groups, children }: { groups: { name: string; links: NavLink[] }[]; children?: React.ReactNode }) {
  const p = usePathname(), [open, set] = useState(false); useEffect(() => set(false), [p]);
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => { if (e.key === "Escape") { set(false); document.querySelector<HTMLElement>(".nb")?.focus(); } }; addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [open]);
  return <><button type="button" className="ab1 nb" aria-expanded={open} onClick={() => set(!open)}>{open ? "Close" : "Menu"}</button><div className={`an ${open ? "op" : ""}`}><nav aria-label="Admin">{groups.map((g, i) => <div key={i}>{g.name && <h2>{g.name}</h2>}{g.links.map((l) => <Link key={l.href} href={l.href} aria-current={(l.href === "/admin/" ? p === l.href : p.startsWith(l.href)) ? "page" : undefined}><Icon k={l.icon} />{l.label}{l.tag ? <span data-new>{l.tag}</span> : !!l.n && <span data-new={l.fresh || undefined}>{l.n}{l.fresh && <span className="vh"> new</span>}</span>}</Link>)}</div>)}</nav>{children}</div></>;
}
/** The strict admin policy blocks inline scripts, so the light or dark choice is applied here. */
export function ThemeBoot() { useEffect(() => { const d = document.documentElement; let s: string | null = null; try { s = localStorage.getItem("mg-theme"); } catch { /* private window */ } s ??= d.dataset.mode === "auto" ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : d.dataset.mode ?? "dark"; d.classList.remove("dark", "light"); d.classList.add(s === "light" ? "light" : "dark"); }, []); return null; }
