"use client";
import { small } from "@/lib/pics";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { A, Arr, Art, Chev, Mark, Word } from "./A";
import { ThemeButton } from "./Theme";
import type { Link, MenuItem, MenuSite, MenuText } from "@/lib/settings";

type Panels = { services: MenuItem[]; work: MenuSite[]; text: MenuText };
/** Services in three columns, with a preview of the one the visitor points at. */
function ServicesPanel({ services, text, all }: Pick<Panels, "services" | "text"> & { all: string }) {
  const [at, set] = useState(0), now = services[at] ?? services[0], groups = [...new Set(services.map((x) => x.group))];
  return <div className="mg"><div className="mg-g">{groups.map((g) => <div key={g}>{g && <h3>{g}</h3>}<ul>{services.map((x, i) => x.group === g && <li key={i}><A href={x.href} onPointerEnter={() => set(i)} onFocus={() => set(i)}><Art k={x.art} eager /><span><b>{x.label}</b>{x.note && <small>{x.note}</small>}</span></A></li>)}</ul></div>)}</div>
    {now && <A className="mg-v" href={now.href} tabIndex={-1} aria-hidden="true"><Art k={now.art} eager /><b>{now.label}</b><ul>{now.points?.map((p) => <li key={p}>{p}</li>)}</ul><span className="mg-go">Take a look <Arr /></span></A>}
    <div className="mg-b"><span>{text.note}</span>{text.helpLabel && <A href={text.helpHref}>{text.helpLabel} <Arr /></A>}<A href={all}>See all services <Arr /></A></div></div>;
}
function WorkPanel({ work, text, all }: Pick<Panels, "work" | "text"> & { all: string }) {
  return <div className={`mg ${text.caseTitle ? "mg-w" : "mg-w1"}`}>{text.caseTitle && <A className="mg-cs" href={text.caseHref}>{text.caseImage && <img src={small(text.caseImage)} alt="" decoding="async" />}<span><small>{text.caseMeta}</small><b>{text.caseTitle}</b><span className="mg-go">{text.caseLink} <Arr /></span></span></A>}
    <div className="mg-s"><h3>{text.workTitle}</h3><ul>{work.map((x, i) => <li key={i}><A href={x.href}><span className="mg-t">{x.image && <img src={small(x.image)} alt="" decoding="async" />}</span><b>{x.label}</b><small>{x.note}</small></A></li>)}</ul></div>
    <div className="mg-b"><span>{text.workNote}</span><A href={all}>See all work <Arr /></A></div></div>;
}

export function Header({ links, services, work, text, word, cta }: { links: Link[]; word: string; cta: Link } & Panels) {
  const path = usePathname(), [dd, setDd] = useState(-1), [open, setOpen] = useState(false), root = useRef<HTMLElement>(null), timer = useRef<ReturnType<typeof setTimeout>>(undefined), hovered = useRef(false);
  const close = () => { clearTimeout(timer.current); setDd(-1); setOpen(false); };
  useEffect(() => { setDd(-1); setOpen(false); }, [path]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const here = (h: string) => (h === "/" ? path === "/" : path === h || (path.startsWith(h) && !links.some((l) => l.href !== h && l.href.startsWith(h) && path.startsWith(l.href)))) ? ("page" as const) : undefined;
  // A short wait before opening and closing, so crossing the menu by accident does nothing.
  const enter = (i: number) => { clearTimeout(timer.current); if (dd === i) return; const go = () => { hovered.current = true; setDd(i); }; if (dd >= 0) go(); else timer.current = setTimeout(go, 90); };
  const leave = () => { clearTimeout(timer.current); timer.current = setTimeout(() => { hovered.current = false; setDd(-1); }, 220); };
  // The mouse already opened the panel, so its click must not close it again.
  const flip = (i: number, byKey: boolean) => { clearTimeout(timer.current); if (dd === i && hovered.current && !byKey) return; hovered.current = false; setDd(dd === i ? -1 : i); };
  const has = (l: Link) => (l.menu === "services" && services.length > 0) || (l.menu === "work" && (work.length > 0 || !!text.caseTitle));
  return (
    <header className="hx" ref={root} onClick={(e) => { if ((e.target as HTMLElement).closest("a")) close(); }}
      onKeyDown={(e) => { if (e.key === "Escape" && (dd >= 0 || open)) { root.current?.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus(); close(); } }}
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) close(); }}>
      <div className="hx-in"><A className="hx-logo" href="/" aria-label={`${word}, home`}><Mark /><Word>{word}</Word></A>
        <nav className="hx-nav" aria-label="Main">{links.map((l, i) => has(l) ? (
          <div className="hx-dd" key={l.label} onPointerEnter={(e) => { if (e.pointerType === "mouse") enter(i); }} onPointerLeave={(e) => { if (e.pointerType === "mouse") leave(); }}>
            <A className="hx-a" href={l.href} aria-current={here(l.href)}>{l.label}</A><button type="button" className="hx-a hx-ch" aria-label={`${l.label} menu`} aria-expanded={dd === i} aria-controls={dd === i ? `mg-${i}` : undefined} onClick={(e) => flip(i, e.detail === 0)}><Chev /></button>
            {dd === i && <div id={`mg-${i}`} className="hx-p">{l.menu === "work" ? <WorkPanel work={work} text={text} all={l.href} /> : <ServicesPanel services={services} text={text} all={l.href} />}</div>}
          </div>) : <A key={l.label} className="hx-a" href={l.href} aria-current={here(l.href)}>{l.label}</A>)}</nav>
        <div className="hx-r"><ThemeButton /><A className="hx-cta" href={cta.href}>{cta.label}</A><button type="button" className="hx-ic hx-mb" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><svg width="26" height="26" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d={open ? "M4 4l12 12M16 4L4 16" : "M2 7h16M2 13h16"} /></svg></button></div></div>
      {dd >= 0 && <div className="hx-sc" onClick={close} />}
      {open && <nav className="hx-m" aria-label="Menu">{links.some((l) => l.href === "/") ? null : <A href="/" aria-current={path === "/" ? "page" : undefined}>Home</A>}
        {links.map((l) => has(l) ? <details key={l.label} name="mob"><summary>{l.label}<Chev /></summary><ul>
          {l.menu === "work" ? <>{text.caseTitle && <li><A href={text.caseHref}>{text.caseMeta || text.caseTitle}</A></li>}{work.map((x, i) => <li key={i}><A href={x.href}>{x.label}</A></li>)}<li><A href={l.href}>See all work</A></li></>
            : <>{services.map((x, i) => <li key={i}><A href={x.href}><Art k={x.art} />{x.label}</A></li>)}<li><A href={l.href}>See all services</A></li></>}
        </ul></details> : <A key={l.label} href={l.href} aria-current={here(l.href)}>{l.label}</A>)}
        {links.some((l) => l.href === "/contact/") ? null : <A href="/contact/" aria-current={here("/contact/")}>Contact</A>}<A className="hx-cta" href={cta.href}>{cta.label}</A></nav>}
    </header>
  );
}
