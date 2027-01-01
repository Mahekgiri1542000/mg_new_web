"use client";
import { big, pic, small } from "@/lib/pics";
import { useEffect, useMemo, useRef, useState } from "react";
import { A, Arr, Art, Buttons, Go, Tick, Ticks } from "./A";
import { useScene } from "./Scene";

type Btn = { label: string; href: string };
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "calm";
/** Counts up from 0 to `n`, one step at a time. Shows everything at once when less movement is wanted. */
function useSteps(n: number, ms: number) {
  const [k, set] = useState(n), t = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => () => clearInterval(t.current), []);
  const play = (from = 0) => { clearInterval(t.current); if (still()) return set(n); set(from); let i = from; t.current = setInterval(() => { i++; set(i); if (i >= n) clearInterval(t.current); }, ms); };
  return [k, play] as const;
}

type Toy = { word: string; label: string; art: string; href: string };
/** Home hero: the words roll, and each picture can be thrown and springs back. */
export function ToyHero({ before, after, intro, items, buttons }: { before: string; after: string; intro: string; items: Toy[]; buttons: Btn[] }) {
  const [idx, setIdx] = useState(0), [auto, setAuto] = useState(true), n = Math.max(1, items.length);
  const held = useRef(false), moved = useRef(false), wrap = useRef<HTMLDivElement>(null), grab = useRef<(i: number, e: React.PointerEvent<HTMLElement>) => void>(() => {});
  useEffect(() => { const t = setInterval(() => { if (auto && !held.current && !still()) setIdx((i) => (i + 1) % n); }, 2800); return () => clearInterval(t); }, [auto, n]);
  useEffect(() => {
    const sp = items.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, el: null as HTMLElement | null })); let dg: { i: number; k: number; sx: number; sy: number } | null = null, raf = 0, last = 0;
    const tick = (t: number) => {
      const dt = Math.min(0.032, last ? (t - last) / 1000 : 0.016); last = t; let busy = !!dg;
      sp.forEach((p, i) => {
        if (!p.el) return; const on = dg?.i === i, k = on ? 420 : 150, c = on ? 34 : 9;
        for (let q = 0; q < 4; q++) { const h = dt / 4; p.vx += ((p.tx - p.x) * k - p.vx * c) * h; p.vy += ((p.ty - p.y) * k - p.vy * c) * h; p.x += p.vx * h; p.y += p.vy * h; }
        if (Math.abs(p.x - p.tx) + Math.abs(p.y - p.ty) + Math.abs(p.vx) + Math.abs(p.vy) > 0.6) busy = true; else { p.x = p.tx; p.y = p.ty; p.vx = p.vy = 0; }
        p.el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${Math.max(-28, Math.min(28, p.vx * 0.025)).toFixed(2)}deg)`;
      });
      raf = busy ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
    grab.current = (i, e) => { if (e.button > 0) return; const a = e.currentTarget; sp[i].el = a.querySelector(".pc"); dg = { i, k: a.offsetWidth / Math.max(1, a.getBoundingClientRect().width), sx: e.clientX, sy: e.clientY }; moved.current = false; held.current = true; setIdx(i); wake(); };
    const drag = (e: PointerEvent) => { if (!dg) return; const p = sp[dg.i]; p.tx = (e.clientX - dg.sx) * dg.k; p.ty = (e.clientY - dg.sy) * dg.k; if (Math.hypot(p.tx, p.ty) > 6) moved.current = true; wake(); };
    const drop = () => { if (!dg) return; sp[dg.i].tx = sp[dg.i].ty = 0; dg = null; held.current = false; wake(); };
    window.addEventListener("pointermove", drag); window.addEventListener("pointerup", drop); window.addEventListener("pointercancel", drop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", drag); window.removeEventListener("pointerup", drop); window.removeEventListener("pointercancel", drop); };
  }, [items]);
  const words = items.map((x) => x.word);
  return <section className="toy"><h1><span className="l1"><span>{before}</span><span className="wd" aria-hidden="true"><span className="roll" style={{ transform: `translateY(${-1.3 * idx}em)` }}>{words.map((w, i) => <span key={i}>{w}</span>)}</span></span></span><span className="vh"> {words.length > 1 ? `${words.slice(0, -1).join(", ")} and ${words.at(-1)}` : words[0]}</span> {after}</h1>
    <div className="in1"><p className="lead quick">{intro}</p><div className="cta"><button type="button" className="pz0" aria-label={auto ? "Pause the headline" : "Play the headline"} onClick={() => setAuto(!auto)}><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" aria-hidden="true"><path d={auto ? "M6 4v12M14 4v12" : "M6 4l9 6-9 6z"} /></svg></button>{buttons.map((x, i) => <A key={i} className={i ? "btn ln" : "btn"} href={x.href}>{x.label}</A>)}</div></div>
    <div className="shf" ref={wrap} style={{ "--n": n } as React.CSSProperties}>{items.map((x, i) => <A key={i} href={x.href} draggable={false} data-on={i === idx} onDragStart={(e) => e.preventDefault()} onPointerEnter={(e) => { if (e.pointerType === "mouse") { held.current = true; setIdx(i); } }} onPointerLeave={() => { held.current = false; }} onFocus={() => setIdx(i)} onPointerDown={(e) => grab.current(i, e)} onClick={(e) => { if (moved.current) e.preventDefault(); }}><span className="pop" style={{ "--n": i } as React.CSSProperties}><span className="pc"><Art k={x.art} eager fetchPriority="low" draggable={false} /></span></span>{x.label}</A>)}</div></section>;
}

export type Job = { name: string; from: string; q: string; steps: string[]; label: string; draft: string; btn: string; ok: string };
export function AgentDemo({ jobs, note }: { jobs: Job[]; note: string }) {
  const [j, setJ] = useState(0), [k, play] = useSteps(9, 650), [ok, setOk] = useState(false), hi = useRef(0), job = jobs[j];
  const [root] = useScene("robot", { bot: () => ({ think: !!job && k <= job.steps.length, ok, hi: hi.current }) }); if (!job) return null;
  return <div><div className="agw" ref={root as React.RefObject<HTMLDivElement>}><button type="button" className="gl bt0" aria-label="Say hello to the robot" onClick={() => { hi.current = performance.now(); }}><Art k="bot" /></button><div className="ag inv"><div className="ag-t" role="group" aria-label="Choose an example job" style={{ gridTemplateColumns: `repeat(${jobs.length}, minmax(0, 1fr))` }}>{jobs.map((x, i) => <button key={i} type="button" aria-pressed={i === j} onClick={() => { setJ(i); setOk(false); play(); }}>{x.name}</button>)}</div>
    <div className="ag-b"><div className="ag-q"><small>{job.from}</small>{job.q}</div><ul className="ag-s">{job.steps.slice(0, k).map((x) => <li key={x}><Tick /><span>{x}</span></li>)}</ul>
      {k > job.steps.length && <div className="ag-d"><small>{job.label}</small><p>{job.draft}</p>{ok ? <p className="ag-ok" role="status" style={{ margin: 0 }}><Tick />{job.ok}</p> : <button type="button" className="btn" onClick={() => setOk(true)}>{job.btn}</button>}</div>}</div></div></div>{note && <p className="mut" style={{ fontSize: 16, marginTop: 14 }}>{note}</p>}</div>;
}

/** Give a job to the robot: it takes the card and prints the plan. */
export function JobPicker({ items, buttons }: { items: { n: string; h: string; text: string; connects: string; control: string }[]; buttons: Btn[] }) {
  const [i, set] = useState(0), box = useRef<HTMLDivElement>(null), mood = useRef({ think: false, ok: false, hi: 0 }), tm = useRef<ReturnType<typeof setTimeout>[]>([]), next = useRef(0);
  const [root] = useScene("robot", { bot: () => mood.current }), x = items[i];
  useEffect(() => {
    const el = box.current, ts = tm.current; if (!el) return;
    const io = new IntersectionObserver((es) => { if (es[es.length - 1].isIntersecting) { io.disconnect(); if (!el.dataset.print && !el.dataset.eat) el.dataset.print = "true"; } }, { threshold: 0.35 }); io.observe(el);
    return () => { io.disconnect(); ts.forEach(clearTimeout); };
  }, []);
  if (!x) return null;
  const give = (k: number, b: HTMLButtonElement) => {
    const el = box.current, to = el?.querySelector(".x-bt1"); if (next.current === k) return; next.current = k;
    if (!el || !to || still()) return set(k);
    tm.current.forEach(clearTimeout); tm.current.length = 0; el.querySelectorAll(".x-fly").forEach((o) => o.remove());
    const R = el.getBoundingClientRect(), r = b.getBoundingClientRect(), t = to.getBoundingClientRect(), c = b.cloneNode(true) as HTMLButtonElement;
    c.classList.add("x-fly"); c.removeAttribute("aria-pressed"); c.setAttribute("aria-hidden", "true"); c.tabIndex = -1; Object.assign(c.style, { left: `${r.left - R.left}px`, top: `${r.top - R.top}px`, width: `${r.width}px` }); b.parentNode!.appendChild(c);
    const dx = t.left + t.width / 2 - r.left - r.width / 2, dy = t.top + t.height * 0.72 - r.top - r.height / 2, css = getComputedStyle(el), look = { background: css.getPropertyValue("--hv"), color: css.getPropertyValue("--on") };
    delete el.dataset.print; el.dataset.eat = "true"; mood.current = { ...mood.current, think: true, ok: false };
    c.animate([{ transform: "none", ...look }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 90}px) rotate(-7deg) scale(.8)`, ...look, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(5deg) scale(.12)`, ...look }], { duration: 720, easing: "cubic-bezier(.45,0,.5,1)", fill: "forwards" }).onfinish = () => c.remove();
    tm.current.push(setTimeout(() => { set(k); delete el.dataset.eat; el.dataset.print = "true"; mood.current = { ...mood.current, think: false, ok: true }; tm.current.push(setTimeout(() => { mood.current = { ...mood.current, ok: false }; }, 1800)); }, 1450));
  };
  return <div ref={root as React.RefObject<HTMLDivElement>}><div className="x-jm" ref={box}><div className="x-jm-l" role="group" aria-label="Choose a job"><p>Hand over a job</p>{items.map((t, k) => <button key={k} type="button" aria-pressed={k === i} onClick={(e) => give(k, e.currentTarget)}>{t.n}<Arr /></button>)}</div>
    <div className="x-jm-r"><button type="button" className="gl x-bt1" aria-label="Say hello to the robot" onClick={() => { mood.current = { ...mood.current, hi: performance.now() }; }}><Art k="bot" /></button><div className="x-jm-p"><i /></div><div className="x-jm-c" aria-live="polite"><div className="x-rc"><h3>{x.h}</h3><p>{x.text}</p>{x.connects && <div className="x-rl"><b>Connects to</b><ul>{x.connects.split(", ").map((c) => <li key={c}>{c[0].toUpperCase() + c.slice(1)}</li>)}</ul></div>}{x.control && <div className="x-rl"><b>You stay in control</b><p>{x.control}</p></div>}<Buttons list={buttons} /></div></div></div></div></div>;
}

export function FlowDemo({ flows }: { flows: { name: string; text: string; ok: string; steps: { t: string; art: string }[] }[] }) {
  const [i, set] = useState(0), [k, play] = useSteps(5, 750), f = flows[i]; if (!f) return null; const done = k >= Math.min(5, f.steps.length);
  return <><div className="tabs" role="group" aria-label="Choose an example">{flows.map((x, n) => <button key={n} type="button" aria-pressed={n === i} onClick={() => { set(n); play(); }}>{x.name}</button>)}</div>
    <div className="fl"><div className="fl-t"><p className="lead">{f.text}</p><button type="button" className="btn" onClick={() => play()}>Run it <Arr /></button></div><ol className="fl-n">{f.steps.slice(0, 5).map((x, n) => <li key={n} data-on={n < k}><span className="nd"><Art k={x.art} /></span><span>{x.t}</span></li>)}</ol><p className="fl-o" role="status">{done && <><Tick />{f.ok}</>}</p></div></>;
}

const PARTS = [["bar", "Announcement bar"], ["sub", "Subscriptions"], ["bun", "Bundle offer"], ["siz", "Delivery date"], ["ai", "AI shopping helper"]] as const;
export function StoreDemo({ note }: { note: string }) {
  const [o, set] = useState<Record<string, boolean>>({ bar: true, bun: true, ai: true });
  return <div><div className="sb0 inv"><div className="sb-l" role="group" aria-labelledby="sbh"><h2 id="sbh">Add to the store</h2>{PARTS.map(([k, n]) => <label key={k}><input type="checkbox" checked={!!o[k]} onChange={() => set({ ...o, [k]: !o[k] })} />{n}</label>)}</div>
    <div className="sb-r">{o.bar && <div className="anb in0">Free shipping this week</div>}<div className="sb-h">Your store<span>Cart (1)</span></div><div className="pr0"><div className="pi"><Art k="blocks" className="i3" /></div><div><b>Stacking blocks</b><p>Three pieces, soft edges, made to be thrown.</p>{o.sub && <p className="in0" style={{ fontWeight: 600 }}>Subscribe and save 10%</p>}<span className="buy">Add to cart</span></div></div>
      {o.bun && <div className="bu in0"><Art k="bolt" className="i3" /><span>Buy with the bolt</span><b>Save 15%</b></div>}{o.siz && <p className="sg0 in0">Ordered by 14:00, sent today. Delivery date shown at checkout.</p>}{o.ai && <div className="as in0">Buying a gift? Tell me the age and your budget, and I&apos;ll suggest two.</div>}</div></div>{note && <p className="mut" style={{ fontSize: 16, marginTop: 14 }}>{note}</p>}</div>;
}

type Svc = { name: string; art: string; why: string; href: string };
export function Finder({ title, who, want, items, note, buttons }: { title: string; who: { label: string; add: string }[]; want: { label: string; picks: string[] }[]; items: Svc[]; note: string; buttons: Btn[] }) {
  const [w, setW] = useState(0), [g, setG] = useState(0);
  const recs = useMemo(() => { let p = [...(want[g]?.picks ?? [])]; const add = who[w]?.add; if (add && !p.includes(add)) p = [p[0], p[1], add]; return p.map((n) => items.find((x) => x.name === n)).filter(Boolean).slice(0, 3) as Svc[]; }, [w, g, who, want, items]);
  const top = Math.max(0, items.indexOf(recs[0])), [root] = useScene("follow", { icons: items.map((x) => x.art), at: () => top, fade: true });
  return <><section className="fdh" ref={root as any}><div><h1 className="h1">{title}</h1><p className="say">I run <select aria-label="What you run" value={w} onChange={(e) => setW(+e.target.value)}>{who.map((x, i) => <option key={i} value={i}>{x.label}</option>)}</select> and I want to <select aria-label="What you want" value={g} onChange={(e) => setG(+e.target.value)}>{want.map((x, i) => <option key={i} value={i}>{x.label}</option>)}</select>.</p></div><div className="gl vx" aria-hidden="true"><Art k={items[top]?.art} eager /></div></section>
    <div className="rs" role="status" aria-label="Services that fit">{recs.map((r) => <A key={r.name} href={r.href}><Art k={r.art} eager /><span><b>{r.name}</b><span>{r.why}</span></span></A>)}</div>
    <div className="fdc"><p>{note}</p>{buttons.map((x, i) => <A key={i} className={i ? "btn ln" : "btn"} href={x.href}>{x.label} <Arr /></A>)}</div></>;
}

const S = ({ c, children }: { c: string; children: React.ReactNode }) => <div className={`st ${c}`}><Tick />{children}</div>;
const N = ({ x, y, k, t }: { x: number; y: number; k: string; t: string }) => <div className="nd2" style={{ left: `${x}%`, top: `${y}%` }}><Art k={k} /><span>{t}</span></div>;
/** Small moving examples from the design. They are pictures for the eye only, so screen readers skip them. */
const DEMO: Record<string, React.ReactNode> = {
  chat: <><div className="q a1">Can I still change my delivery address?</div><S c="a2">Found order, not packed yet</S><S c="a3">Your rule: changes allowed before packing</S><div className="r a4">Yes, it has not been packed yet. Send me the new address and I will update it.</div><S c="a5">Order note added for the team</S></>,
  shop: <><div className="pd"><div className="pdi"><Art k="bag" /></div><div><b>Canvas bag</b><span>Fits a 14 inch laptop</span><div className="swx"><i /><i /><i /></div></div></div><div className="ro a1"><span>Add a second bag</span><b>Save 15%</b></div><div className="ro a2"><span>Free delivery reached</span><b>Friday</b></div><div className="bt a3">Pay now</div></>,
  flow: <><svg className="wr" viewBox="0 0 400 300" preserveAspectRatio="none"><path d="M60 70H200V150H340V230" /><path className="fw" pathLength={100} d="M60 70H200V150H340V230" /></svg><N x={15} y={23} k="chat" t="Form" /><N x={50} y={23} k="bot" t="AI sorts it" /><N x={50} y={73} k="cursor" t="You approve" /><N x={85} y={73} k="plug" t="CRM updated" /></>,
  crm: <div className="kb"><div><b>New</b><i /><i /></div><div><b>Talking</b><i /></div><div><b>Won</b><i /><i /></div><span className="mvc">Clinic website<small>Call summed up by AI</small></span></div>,
  saas: <div className="db"><div className="sd"><i /><i /><i /><i /></div><div className="mn"><div className="tl2"><div><span>Active users</span><b>128</b></div><div><span>Plans sold</span><b>34</b></div></div><div className="br">{[28, 40, 36, 52, 60, 72, 92].map((h, k) => <i key={k} style={{ "--h": `${h}%`, "--k": k } as React.CSSProperties} />)}</div></div></div>,
  wordpress: <div className="wp"><i className="a1">Header</i><i className="a2 h2x">Hero section</i><span><i className="a3">Service</i><i className="a3">Service</i><i className="a3">Service</i></span><i className="a4">Reviews</i><i className="a5">Contact form</i></div>,
  seo: <><div className="sq a1">Which physio near me opens on Saturday?</div><div className="an2 a2"><b>AI answer</b><p>Several clinics open at the weekend. <mark>Your clinic is open on Saturday from 9:00 to 14:00, with online booking.</mark></p></div><div className="ro a4"><span>Source</span><b>yourclinic.com</b></div></>,
  ads: <><div className="fn">{([["Opened the page", 100], ["Read the offer", 46], ["Asked for a quote", 16]] as const).map(([t, w], k) => <div key={t}><span>{t}</span><i style={{ "--w": `${w}%`, "--k": k } as React.CSSProperties} /><b>{w}</b></div>)}</div><div className="ro a5"><span>You see the cost of each request</span><b>Tracked</b></div></>,
  ghl: <ol className="tm">{[["10:02", "Lead comes from an ad"], ["10:02", "SMS goes out by itself"], ["10:05", "AI agent answers a question"], ["10:06", "Call booked for Thursday"], ["Wed", "Reminder is sent"]].map(([a, b], k) => <li key={b} className={`a${k + 1}`}><b>{a}</b><span>{b}</span></li>)}</ol>,
  care: <><div className="ld"><div><span>Before</span><i className="b4" /><b>3.8 s</b></div><div><span>After</span><i className="af" /><b>1.4 s</b></div></div><S c="a2">Update tested on a private copy</S><S c="a3">Backup saved outside the server</S><S c="a4">Restore tried once, and it works</S></>,
};
export function ServiceStack({ items }: { items: { h: string; key: string; text: string; points: string[]; link: string; href: string; demo: string }[] }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const cards = [...(root.current?.querySelectorAll<HTMLElement>(".sc") ?? [])]; let q = 0;
    const set = () => {
      q = 0; const vh = window.innerHeight, wide = window.innerWidth > 960 && !still(), at = cards.map((c) => c.getBoundingClientRect()); let on = -1; at.forEach((r, i) => { if (r.top < vh * 0.6 && r.bottom > vh * 0.25) on = i; });
      cards.forEach((c, i) => { c.dataset.on = String(i === on); const k = wide && cards[i + 1] ? Math.max(0, Math.min(1, 1 - (at[i + 1].top - 104) / (c.offsetHeight || 1))) : 0; c.style.scale = (1 - k * 0.07).toFixed(4); c.style.filter = k > 0.02 ? `brightness(${(1 - k * 0.35).toFixed(3)})` : ""; });
    };
    const on = () => { q ||= requestAnimationFrame(set); }; on(); window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on);
    return () => { cancelAnimationFrame(q); window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, [items]);
  return <div className="stk" ref={root}>{items.map((x, i) => [<div key={`a${i}`} className="sca" id={x.key || undefined} />, <article key={i} className={`sc ${i % 2 ? "gy" : "bk"}`}><div><h2>{x.h}</h2><p className="lead">{x.text}</p><Ticks list={x.points} /><Go label={x.link} href={x.href} /></div><div className="dm" aria-hidden="true">{DEMO[x.demo] ?? DEMO.chat}</div></article>])}</div>;
}

export type Site = { host: string; what: string; cat: string; image: string; path: string; url: string };
/** The wall fills the name, industry and link below it, so React leaves those three alone after the first draw. */
export function WorkWall({ sites }: { sites: Site[] }) {
  const pics = sites.filter((x) => x.image), first = pics[0], [root] = useScene("ring", { sites: pics.map((x) => ({ img: x.image, big: big(x.image), small: small(x.image), host: x.host, cat: x.cat, url: x.url || x.path })), go: (u) => { if (u.startsWith("/")) window.location.assign(u); else window.open(u, "_blank", "noopener"); } });
  if (!first) return null;
  return <section ref={root as any}><div className="gl ring" aria-hidden="true"><div>{pics.slice(0, 3).map((x) => <img key={x.path} {...pic(x.image!, "33vw")} alt="" />)}</div></div><div className="rg-b"><b className="rg-n">{first.host}</b><div><span className="rg-c">{first.cat}</span><a className="btn ln rg-u" href={first.url || first.path} rel="noopener">Open the site</a></div></div></section>;
}

export function WorkIndex({ title, sites, cats }: { title: string; sites: Site[]; cats: string[] }) {
  const [c, setC] = useState("All"), pv = useRef<HTMLDivElement>(null), show = useRef<(u: string) => void>(() => {});
  // Old links such as /work/?industry=Business still open the right filter.
  useEffect(() => { const q = new URLSearchParams(window.location.search).get("industry"); if (q && cats.includes(q)) setC(q); }, [cats]);
  useEffect(() => {
    const box = pv.current, im = box?.querySelector("img"); if (!box || !im) return; const s = { x: 0, y: 0, tx: 0, ty: 0, r: 0, on: false, raf: 0 };
    const step = () => { const dx = s.tx - s.x; s.x += dx * 0.16; s.y += (s.ty - s.y) * 0.16; s.r += (Math.max(-9, Math.min(9, dx * 0.05)) - s.r) * 0.14; box.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px) translate(-50%,-50%) rotate(${s.r.toFixed(2)}deg)`; s.raf = s.on || Math.abs(dx) > 0.5 ? requestAnimationFrame(step) : 0; };
    show.current = (u) => { s.on = !!u && !still(); box.dataset.on = String(s.on); if (u) im.src = u; if (s.on && !s.raf) { s.x = s.tx; s.y = s.ty; s.raf = requestAnimationFrame(step); } };
    const mv = (e: PointerEvent) => { const w = box.offsetWidth; s.tx = Math.max(window.innerWidth * 0.5 + w * 0.5, Math.min(e.clientX + w * 0.6, window.innerWidth - w * 0.5 - 24)); s.ty = e.clientY; }, hide = () => show.current("");
    window.addEventListener("pointermove", mv); window.addEventListener("scroll", hide, { passive: true });
    return () => { cancelAnimationFrame(s.raf); window.removeEventListener("pointermove", mv); window.removeEventListener("scroll", hide); };
  }, []);
  const list = sites.filter((x) => c === "All" || x.cat === c);
  return <><div className="ix-t"><h2 className="h2">{title}</h2><div className="tabs" role="group" aria-label="Filter by industry">{["All", ...cats].map((n) => <button key={n} type="button" aria-pressed={c === n} onClick={() => setC(n)}>{n}</button>)}</div></div>
    <ul className="ix" onMouseLeave={() => show.current("")}>{list.map((p) => <li key={p.path}><A href={p.path} onMouseEnter={() => show.current(small(p.image))}><b>{p.host}</b><span className="w0"><strong>{p.cat}</strong>{p.what}</span>{p.image && <span className="th0"><img src={small(p.image)} alt="" loading="lazy" decoding="async" /></span>}</A></li>)}</ul><div className="pv" ref={pv} aria-hidden="true"><img src={small(sites.find((x) => x.image)?.image)} alt="" loading="lazy" /><span>See the project</span></div></>;
}

export function WorkMap({ title, intro, places }: { title: string; intro: string; places: { n: string; s: string; la: string; lo: string }[] }) {
  const [on, set] = useState(-1), [root, ctl] = useScene("globe", { places: places.map((p) => ({ n: p.n, s: p.s, la: Number(p.la) || 0, lo: Number(p.lo) || 0 })) });
  const pick = (i: number) => { const v = i === on ? -1 : i; set(v); ctl.current?.pick(v); };
  return <div className="gbw" ref={root as any}><div><h2 className="h2">{title}</h2><p className="lead" style={{ marginTop: 18 }}>{intro}</p><div className="pls" role="group" aria-label="Client locations">{places.map((p, i) => <button key={i} type="button" aria-pressed={i === on} onClick={() => pick(i)}><b>{p.n}</b><span>{p.s.split(", ").map((x, k) => <span key={k} style={{ display: "block" }}>{x.replace(/\.(?=[a-z]{2,4}$)/, "\u200b.")}</span>)}</span></button>)}</div></div><div className="gl gb" role="img" aria-label={`3D globe with lines from Rajkot, India to ${places.map((p) => p.n).join(", ")}`}><img src="/scene/globe.webp" width={584} height={634} alt="" loading="lazy" /></div></div>;
}

const PLAN = [["Ready now", "Hot"], ["1 to 3 months", "Warm"], ["3 to 6 months", "Planning"], ["Just looking", "Long-term"]];
type Ev = { at: string; k: string; t: string; s: string; m?: string };
/** The follow-up rules of the GoHighLevel project, played out one event at a time. */
export function Simulator() {
  const [r, setR] = useState(0), [ti, setTi] = useState(0), [em, setEm] = useState(true), [tx, setTx] = useState(true), [act, setAct] = useState(""), [n, play] = useSteps(15, 620), log = useRef<HTMLDivElement>(null);
  const role = r ? "Seller" : "Buyer", T = PLAN[ti], ev: Ev[] = [], say = (at: string, k: string, t: string, s: string, m?: string) => ev.push({ at, k, t, s, m }), ch = em && tx ? "Email and text" : em ? "Email" : "Text";
  say("Now", "sys", "Form saved", "With the address, visit date and listing link."); say("Now", "sys", `${role} lead, ${T[1]} speed`, "A deal is created in the pipeline."); say("Now", "agent", "Agent gets a task", `With the plan: ${T[0].toLowerCase()}.`);
  if (!em && !tx) say("Now", "stop", "No message is sent", "No box was ticked, so only the agent task is made.");
  else {
    if (em) say("Now", "mail", "First email goes out", "Consent is checked first.", r ? "Thanks for visiting today. Curious what your own home could sell for? Here is how we work it out." : "Thanks for visiting today. Here is the listing again, with a link to book a call.");
    if (tx) say(ti ? "Later" : "15 min", "text", "First text goes out", "Only from 9 AM to 6 PM in your time zone.", r ? "Hi, thanks for coming by. Want a free value estimate for your home? Reply STOP to opt out." : "Hi, thanks for coming by. Would you like to see the house again? Reply STOP to opt out.");
    if (act === "reply") { say("Then", "me", "You reply", "", r ? "Yes please, can someone call me?" : "Can we see it again on Saturday?"); say("At once", "stop", "All automatic messages pause", "A person takes over from here."); say("At once", "agent", "Agent gets an alert and a reply task", "The deal moves to Engaged."); }
    if (act === "book") { const c = tx ? "text" : "mail"; say("Then", "me", "You book a call", "", "Booked: Thursday, 11:00"); say("At once", "stop", "Follow-up stops", "The deal moves to Consultation Booked."); say("At once", c, "Confirmation is sent", "", "You are booked for Thursday at 11:00."); say("24 h before", c, "Reminder", "", "See you tomorrow at 11:00. Need another time? Use this link."); say("1 h before", c, "Reminder", "", "We talk in one hour."); }
    if (act === "stop") { say("Then", "me", "You opt out", "", tx ? "STOP" : "Unsubscribe"); say("At once", "stop", "Everything stops", "The opt-out is kept, even if you fill in the form again."); }
    if (act === "quiet") { const k = em ? "mail" : "text"; ([["Day 1", r ? "Three things buyers notice first." : "Two similar homes near this one."], ["Day 3", r ? "What sold near you lately." : "How the buying steps work."], ["Day 7", "Still thinking? Pick a time that suits you."]] as const).forEach((d) => say(d[0], k, `${ch} follow-up`, "Consent and stop rules are checked again.", d[1])); say("After", "sys", "Follow-up goes on at your speed", "Until you reply, book or opt out."); }
  }
  const seen = ev.slice(0, Math.max(1, n)), msgs = seen.filter((x) => x.m).slice(-4), go = (f: () => void, from = 0) => { f(); if (!from) setAct(""); play(from); }, base = 3 + (em ? 1 : 0) + (tx ? 1 : 0);
  const Tabs = ({ list, on, pick }: { list: string[]; on: number; pick: (i: number) => void }) => <div className="tabs">{list.map((x, i) => <button key={x} type="button" aria-pressed={i === on} onClick={() => pick(i)}>{x}</button>)}</div>;
  const ACTS = [["reply", "I reply"], ["book", "I book a call"], ["quiet", "I say nothing"], ["stop", "I opt out"]];
  return <div className="sim" ref={log}><div className="sm-c"><h3>Open house form</h3><fieldset><legend>I am a</legend>{Tabs({ list: ["Buyer", "Seller"], on: r, pick: (i) => go(() => setR(i)) })}</fieldset><fieldset><legend>My plan</legend>{Tabs({ list: PLAN.map((x) => x[0]), on: ti, pick: (i) => go(() => setTi(i)) })}</fieldset>
    <fieldset><legend>You may contact me by</legend><label><input type="checkbox" checked={em} onChange={() => go(() => setEm(!em))} />Email</label><label><input type="checkbox" checked={tx} onChange={() => go(() => setTx(!tx))} />Text message</label><small className="dn">Ticked here for the demo. On the real form both start empty.</small></fieldset><button type="button" className="btn" onClick={() => go(() => {})}>Send the form <Arr /></button></div>
    <div className="ph3"><div role="group" aria-label="Your phone"><header>Your phone<small>{role}, {T[0].toLowerCase()}</small></header><div className="ms">{!msgs.length && <p className="nil">{!em && !tx ? "Nothing arrives. You did not say yes to email or texts." : "Your messages will show here."}</p>}{msgs.map((m, i) => <p key={m.at + m.m + i} data-k={m.k}><small>{m.at}</small>{m.m}</p>)}</div></div></div>
    <div className="lg"><h3>What the system does</h3><ol aria-live="polite">{seen.map((x, i) => <li key={x.t + i} data-k={x.k}><span>{x.at}</span><span><b>{x.t}</b>{x.s}</span></li>)}</ol>{(em || tx) && (act || n >= ev.length) && <div className="act"><p>What do you do now?</p>{Tabs({ list: ACTS.map((a) => a[1]), on: ACTS.findIndex((a) => a[0] === act), pick: (i) => go(() => setAct(ACTS[i][0]), base) })}</div>}</div></div>;
}

const CITIES = [["Rajkot", "Asia/Kolkata"], ["London", "Europe/London"], ["Dubai", "Asia/Dubai"], ["New York / Toronto", "America/New_York"], ["Sydney", "Australia/Sydney"]];
/** Minutes between India and each city today, so summer time is always right. */
export const cityOffsets = (d = new Date()) => { const at = (tz: string) => { const p: Record<string, number> = {}; new Intl.DateTimeFormat("en-GB", { timeZone: tz, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(d).forEach((x) => { p[x.type] = +x.value; }); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) / 6e4; }, ist = at("Asia/Kolkata"); return CITIES.map((c) => at(c[1]) - ist); };
export function Hours({ from, to }: { from: number; to: number }) {
  const [off, set] = useState<number[] | null>(null); useEffect(() => set(cityOffsets()), []);
  return <div style={{ minHeight: off ? undefined : 760 }}>{off && <HoursLive off={off} from={from} to={to} />}</div>;
}
function HoursLive({ off, from, to }: { off: number[]; from: number; to: number }) {
  const [root] = useScene("hours", { from, to }), pc = (m: number) => `${(m / 14.4).toFixed(2)}%`;
  return <div ref={root as any}><div className="hr0"><div className="hr-t"><p className="hr-r" aria-live="off"><b className="hr-c">--:--</b><span className="hr-s">in Rajkot, right now</span></p><div className="hr-b"><button type="button" className="btn ln hr-p">Play the day</button><button type="button" className="btn ln hr-n">Back to now</button></div></div>
    <div className="hr-k" aria-hidden="true"><div /><div className="hr-sky"><svg viewBox="0 0 1000 120" preserveAspectRatio="none"><path d="M0 118C160 118 250 8 500 8S840 118 1000 118" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 9" vectorEffect="non-scaling-stroke" /></svg><i className="hr-o" /></div></div>
    <div className="hr-l">{CITIES.map(([city], i) => { const a = i ? (((540 - off[i]) % 1440) + 1440) % 1440 : from, n = i ? 540 : to - from, over = Math.max(0, a + n - 1440); return <div key={city} className="hr-z" data-o={off[i]}><div className="hr-m"><b>{city}</b><span><em>--:--</em><small /></span></div><div className="hr-g" aria-hidden="true"><i className={i ? "" : "me"} style={{ left: pc(a), width: pc(n - over) }} /><i className={i ? "" : "me"} style={{ left: 0, width: pc(over) }} /></div></div>; })}<div className="hr-w" aria-hidden="true"><u /></div></div>
    <div className="hr-k"><label htmlFor="hrr">Move the time</label><input id="hrr" className="hr-i" type="range" min={0} max={1439} step={5} aria-label="Rajkot time of day" /></div>
    <p className="key"><span><i style={{ background: "var(--hv)" }} />We are online</span><span><i />A 09:00 to 18:00 day in your city</span></p></div></div>;
}
