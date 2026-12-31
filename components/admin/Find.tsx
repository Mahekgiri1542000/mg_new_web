"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { findAll } from "@/app/admin/actions";
import { Icon } from "./Icon";
export type Hit = { t: string; k: string; icon: string; href: string };

/** Jump to any screen, page, post or service. Opens with Ctrl K. */
export function Find({ screens }: { screens: Hit[] }) {
  const box = useRef<HTMLDialogElement>(null), [q, setQ] = useState(""), [at, setAt] = useState(0), [items, setItems] = useState<Hit[]>([]), [bad, setBad] = useState(false);
  const open = () => { if (box.current?.open) return; setQ(""); setAt(0); box.current?.showModal(); findAll().then((r) => { setBad(!r.ok); setItems((r.items as Hit[]) ?? []); }).catch(() => setBad(true)); };
  useEffect(() => { const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); open(); } }; addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, []);
  const s = q.trim().toLowerCase(), hits = (s ? [...screens, ...items].filter((x) => `${x.t} ${x.k}`.toLowerCase().includes(s)).sort((a, b) => Number(b.t.toLowerCase().startsWith(s)) - Number(a.t.toLowerCase().startsWith(s))) : screens).slice(0, 30), on = Math.min(at, hits.length - 1);
  const move = (d: number) => { const n = (on + d + hits.length) % hits.length; setAt(n); document.getElementById(`fh${n}`)?.scrollIntoView({ block: "nearest" }); };
  return <><button type="button" className="fnd" onClick={open}><Icon k="find" />Find anything<kbd>Ctrl K</kbd></button>
    <dialog ref={box} className="fdl" aria-label="Find anything" onClick={(e) => e.target === box.current && box.current.close()}>
      <div className="fdi"><Icon k="find" /><input type="text" role="combobox" aria-expanded aria-controls="fhs" aria-activedescendant={hits.length ? `fh${on}` : undefined} aria-label="Find a page, post, service or screen" placeholder="Type a name" autoComplete="off" autoFocus value={q} onChange={(e) => { setQ(e.target.value); setAt(0); }} onKeyDown={(e) => { if (!hits.length) return; if (e.key === "ArrowDown") { e.preventDefault(); move(1); } else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); } else if (e.key === "Enter") { e.preventDefault(); document.getElementById(`fh${on}`)?.click(); } }} /><button type="button" className="ab1" onClick={() => box.current?.close()}>Close</button></div>
      <div id="fhs" role="listbox" aria-label="Results">{hits.map((x, i) => <Link key={x.href} id={`fh${i}`} role="option" aria-selected={i === on} tabIndex={-1} prefetch={false} href={x.href} onMouseMove={() => i !== at && setAt(i)} onClick={() => box.current?.close()}><Icon k={x.icon} /><b>{x.t}</b><span>{x.k}</span></Link>)}</div>
      <p role="status">{bad ? "Pages could not be loaded. You can still open any screen." : hits.length ? "" : `Nothing matches “${q}”.`}</p>
    </dialog></>;
}
