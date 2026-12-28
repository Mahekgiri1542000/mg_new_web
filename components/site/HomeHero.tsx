"use client";
import { useEffect, useRef, useState } from "react";
import { A } from "./A";
import { defs, world } from "./physics";
import { orGo, reduced, say } from "./bus";

const CHIP_SERVICE = [0, 5, 6, 8, 3, 4, 7];
type P = { before: string; words: string[]; line2: string; line3: string; intro: string; note: string; buttons: { label: string; href: string }[] };

export function HomeHero(p: P) {
  const words = p.words.slice(0, 7), count = Math.max(1, words.length);
  const [idx, setIdx] = useState(0), [auto, setAuto] = useState(true), [width, setWidth] = useState<number>();
  const box = useRef<HTMLDivElement>(null), roll = useRef<HTMLSpanElement>(null), held = useRef(false), autoRef = useRef(true), hop = useRef<(n: number) => void>(() => {});
  const go = (n: number) => { setIdx(n); hop.current(n); };
  autoRef.current = auto;

  // The word box follows the real width of each word, so edited words always fit.
  useEffect(() => {
    const fit = () => { const w = roll.current?.children[idx]?.firstElementChild as HTMLElement | undefined; if (w) setWidth(w.offsetWidth); };
    fit(); document.fonts?.ready.then(fit); window.addEventListener("resize", fit); return () => window.removeEventListener("resize", fit);
  }, [idx]);

  useEffect(() => {
    const t = setInterval(() => { if (autoRef.current && !held.current && !reduced()) setIdx((i) => { const n = (i + 1) % count; hop.current(n); return n; }); }, 3600);
    return () => clearInterval(t);
  }, [count]);

  useEffect(() => {
    const el = box.current; if (!el) return;
    const els = [...el.querySelectorAll<HTMLElement>(".bd")];
    let W = 0, H = 0, sz = 1, map: number[] = [], wd: any, raf = 0, on = false, last = 0, acc = 0, grabbed: any = null, start = [0, 0], moved = false;
    const paint = () => wd.bs.forEach((b: any, j: number) => { const i = map[j], d: any = defs[i]; els[i].style.transform = `translate(${(b.x - d.w / 2).toFixed(1)}px,${(b.y - d.h / 2).toFixed(1)}px) rotate(${b.a.toFixed(4)}rad) scale(${sz.toFixed(3)})`; });
    const tick = (t: number) => { acc = Math.min(0.05, acc + (last ? (t - last) / 1000 : 1 / 60)); last = t; while (acc >= 1 / 120) { wd.step(1 / 120); acc -= 1 / 120; } paint(); if (wd.still > 40) { on = false; return; } raf = requestAnimationFrame(tick); };
    const wake = () => { wd.still = 0; if (on) return; on = true; last = 0; acc = 0; raf = requestAnimationFrame(tick); };
    const lay = () => {
      W = el.offsetWidth; H = el.offsetHeight; const small = W < 960; sz = small ? 0.58 : Math.max(0.7, Math.min(1.2, W / 1440));
      map = defs.map((_: any, i: number) => i).filter((i: number) => !(small && ["braces", "cursor", "code"].includes((defs[i] as any).k)));
      els.forEach((x, i) => { x.style.visibility = map.includes(i) ? "visible" : "hidden"; });
      wd = world(map.map((i) => defs[i]), W, H, sz);
      if (reduced()) { for (let i = 0; i < 1500 && wd.still < 40; i++) wd.step(1 / 120); paint(); } else wake();
    };
    const spot = (e: PointerEvent) => { const r = el.getBoundingClientRect(), k = W / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
    const down = (e: PointerEvent) => { const t = (e.target as HTMLElement).closest<HTMLElement>(".bd"); if (!t || e.button > 0) return; const b = wd.bs[map.indexOf(+t.dataset.i!)]; if (!b) return; if (e.pointerType === "mouse") e.preventDefault(); const q = spot(e), dx = q[0] - b.x, dy = q[1] - b.y, c = Math.cos(b.a), n = Math.sin(b.a); b.g = { lx: dx * c + dy * n, ly: dy * c - dx * n, x: q[0], y: q[1] }; grabbed = b; start = q; moved = false; held.current = true; wake(); };
    const move = (e: PointerEvent) => { if (!grabbed) return; const q = spot(e); grabbed.g.x = q[0]; grabbed.g.y = q[1]; if (Math.hypot(q[0] - start[0], q[1] - start[1]) > 6) moved = true; wake(); };
    const up = () => { if (!grabbed) return; grabbed.g = null; grabbed = null; held.current = false; wake(); };
    const click = (e: MouseEvent) => { if (moved) { e.preventDefault(); e.stopPropagation(); } };
    const drag = (e: Event) => e.preventDefault();
    hop.current = (n) => { if (!wd || reduced() || el.getBoundingClientRect().bottom < 0) return; wd.bs.forEach((b: any, j: number) => { const d: any = defs[map[j]]; if (d.s === n) { b.vy -= (d.t ? 760 : 560) * sz; b.w += (j % 2 ? 1 : -1) * 1.6; } }); wake(); };
    lay();
    const ro = new ResizeObserver(() => { if (Math.abs(el.offsetWidth - W) > 2 || Math.abs(el.offsetHeight - H) > 2) lay(); }); ro.observe(el);
    el.addEventListener("pointerdown", down); el.addEventListener("dragstart", drag); el.addEventListener("click", click, true);
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); el.removeEventListener("pointerdown", down); el.removeEventListener("dragstart", drag); el.removeEventListener("click", click, true); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); };
  }, []);

  const over = (s: number | null) => { held.current = true; if (s !== null && s < count) setIdx(s); };
  const off = () => { held.current = false; };
  return (
    <section>
      <div className="toy">
        <Lens>
          <h1>{p.before} <br className="brk" /><span className="wd" style={{ width: width ? width + 1 : undefined }}><span className="roll" ref={roll} aria-hidden="true" style={{ transform: `translateY(${-1.44 * idx}em)` }}>{words.map((w) => <span key={w}><span style={{ display: "inline-block", margin: 0, padding: "0 .1em", whiteSpace: "nowrap" }}>{w}</span></span>)}</span><span className="vh">{words.join(", ")}</span></span> <br />{p.line2} <br className="brk" />{p.line3}</h1>
        </Lens>
        <div className="intro"><div><p>{p.intro}</p>{p.note && <p className="mut" style={{ fontSize: 18, marginTop: 14, maxWidth: "none" }}>{p.note}</p>}</div>
          <div className="cta">{p.buttons.map((b, i) => <A key={b.label} href={b.href} className={i ? "o b ln" : "f b"}>{b.label}</A>)}</div></div>
        <div className="bx" ref={box}>
          {defs.map((d: any, i: number) => d.t
            ? <a key={i} className="bd ch" href="#services" draggable={false} data-i={i} data-on={d.s === idx} onClick={(e) => { say({ svc: CHIP_SERVICE[d.s] }); orGo(e, "services", "/services/"); }} onMouseEnter={() => over(d.s)} onMouseLeave={off} style={{ width: d.w, height: d.h }}>{d.t}</a>
            : <span key={i} className="bd" data-i={i} data-on={d.s === idx} aria-hidden="true" onMouseEnter={() => over(d.s)} onMouseLeave={off} style={{ width: d.w, height: d.h }}><img src={`/art/${d.k}.webp`} alt="" draggable={false} /></span>)}
        </div>
        <button type="button" className="pz o" aria-label={auto ? "Pause" : "Play"} onClick={() => setAuto(!auto)}><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden="true"><path d={auto ? "M6 4v12M14 4v12" : "M6 4l9 6-9 6z"} /></svg></button>
      </div>
    </section>
  );
}

export function Lens({ children }: { children: React.ReactNode }) {
  return (
    <div className="hero" onMouseMove={(e) => { if (reduced()) return; const el = e.currentTarget, r = el.getBoundingClientRect(); el.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3)); el.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3)); }}>
      {children}<span className="lens" aria-hidden="true" />
    </div>
  );
}
