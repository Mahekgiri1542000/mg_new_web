"use client";
/** Interactive sections. */
import { useEffect, useRef, useState } from "react";
import { A, Arrow, Art } from "./A";
import { hear, orGo, say } from "./bus";
import { LAYOUT_PLAN } from "./drawings";

type Svc = { name: string; code: string; text: string; art: string; kind: string; slider: boolean; path: string };
export function Shelf({ items }: { items: Svc[] }) {
  const [on, set] = useState(0), [split, setSplit] = useState(48), t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => hear((m) => { if (m.svc !== undefined && m.svc < items.length) set(m.svc); }), [items.length]);
  return (
    <div className="shelf">
      {items.map((s, i) => (
        <div key={s.path} className={`pn ${i === on ? "inv" : ""}`}>
          <button type="button" className="tab" aria-expanded={i === on} onClick={() => set(i)} onMouseLeave={() => clearTimeout(t.current)}
            onMouseEnter={() => { clearTimeout(t.current); if (window.matchMedia("(min-width: 1241px) and (hover: hover)").matches) t.current = setTimeout(() => set(i), 130); }}>
            <Art k={s.art} /><b>{s.name}</b>
          </button>
          <div className="pb" style={i === on ? undefined : { display: "none" }}>
            <code className="m">return {s.code};</code><p>{s.text} <A href={s.path} className="lnk">More about {s.name}</A></p>
            <div className="pf"><div className="pa">
              {!s.slider ? <Art k={s.art} className="swap" /> : (
                <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 16 }}>
                  <div style={{ position: "relative", aspectRatio: "1050 / 531", overflow: "hidden", background: "#FFFFFF" }}>
                    <img src="/work/focus-north-academy.jpg" loading="lazy" alt="focusnorthacademy.com, live in WordPress" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
                    <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - split}% 0 0)` }} dangerouslySetInnerHTML={{ __html: LAYOUT_PLAN }} />
                    <div aria-hidden="true" style={{ position: "absolute", top: 0, bottom: 0, left: `${split}%`, width: 4, marginLeft: -2, background: "#000000" }}><span style={{ position: "absolute", top: "50%", left: "50%", width: 52, height: 52, margin: "-26px 0 0 -26px", borderRadius: 99, background: "#000000", color: "#FFFFFF", display: "grid", placeItems: "center" }}><svg width="28" height="18" viewBox="0 0 34 20" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10 3l-7 7 7 7M24 3l7 7-7 7" /></svg></span></div>
                    <input className="rng" type="range" min="2" max="98" value={split} onChange={(e) => setSplit(+e.target.value)} aria-label="Compare the design with the live site" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", margin: 0, opacity: 0, cursor: "ew-resize", touchAction: "pan-y" }} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "center", gap: 8 }}><button type="button" className="f b" onClick={() => setSplit(98)}>Figma</button><button type="button" className="f b" onClick={() => setSplit(2)}>WordPress</button></div>
                </div>
              )}
            </div><a href="#contact" className="f b" onClick={(e) => { say({ ticket: { type: s.kind } }); orGo(e, "contact", "/contact/"); }}>Start with this</a></div>
          </div>
        </div>
      ))}
    </div>
  );
}

export type Site = { host: string; what: string; cat: string; image: string; path: string; client: string; place: string; alt: string };
const PAT: Record<number, number[]> = { 1: [12], 2: [7, 5], 3: [4, 4, 4], 4: [7, 5, 5, 7], 5: [7, 5, 4, 4, 4] };
const HS: Record<number, number> = { 12: 600, 7: 300, 5: 300, 4: 170 };
const spans = (n: number): number[] => PAT[n] ?? (n % 3 === 0 ? Array(n).fill(4) : [...(n % 3 === 1 ? PAT[4] : PAT[2]), ...Array(n - (n % 3 === 1 ? 4 : 2)).fill(4)]);

export function WorkTiles({ sites, all }: { sites: Site[]; all: boolean }) {
  const [cat, set] = useState("All");
  const cats = ["All", ...new Set(sites.map((s) => s.cat))];
  useEffect(() => { const c = new URLSearchParams(location.search).get("industry"); if (c && sites.some((s) => s.cat === c)) set(c); }, [sites]);
  const list = cat === "All" ? (all ? sites : sites.slice(0, 5)) : sites.filter((s) => s.cat === cat), sp = spans(list.length), more = sites.length - 5;
  return (
    <>
      <div style={{ padding: "0 clamp(20px, 2.8vw, 40px)" }}><div className="flt" role="group" aria-label="Filter by industry">
        {cats.map((c) => <button key={c} type="button" className="o" aria-pressed={c === cat} onClick={() => set(c)}>{c} ({c === "All" ? sites.length : sites.filter((s) => s.cat === c).length})</button>)}
      </div></div>
      <div className="mos">{list.map((s, i) => (
        <A key={s.path} href={s.path} className="tile o" style={{ gridColumn: `span ${sp[i]}` }}>
          <span className="ph" style={{ height: HS[sp[i]] }}><span>{s.image ? "" : s.host.split(".")[0]}</span>{s.image && <img src={s.image} alt={s.alt} loading="lazy" decoding="async" />}</span>
          <span className="cap"><span style={{ minWidth: 0 }}><b>{s.host}</b><i>{s.what}</i></span><span className="go" aria-hidden="true"><Arrow /></span></span>
        </A>
      ))}</div>
      {!all && cat === "All" && more > 0 && <A href="/work/" className="more f"><span>+{more} more live sites</span><span className="m" style={{ letterSpacing: 0, fontWeight: 500 }}>$ ls ./work | wc -l</span></A>}
    </>
  );
}

export function Clients({ sites }: { sites: Site[] }) {
  const [n, set] = useState(0), c = sites[n];
  if (!c) return null;
  return (
    <div className="cl"><ul>{sites.map((s, i) => <li key={s.path}><A className="o" href={s.path} data-on={i === n} onMouseEnter={() => set(i)} onFocus={() => set(i)}><b>{s.client}</b><span>{s.place}</span></A></li>)}</ul>
      <A className="cp o" href={c.path}><span className="im">{c.image && <img src={c.image} alt={`Home page of ${c.host}`} loading="lazy" />}</span><span className="cap"><span><b>{c.host}</b><i>{c.client}, {c.place}</i></span></span></A></div>
  );
}

const PARTS = ["Database", "Plugins", "Themes", "Media", "Other files"], DEST = ["Google Drive", "Dropbox", "OneDrive", "Amazon S3", "FTP / FTPS"];
const flip = (l: string[], x: string) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);
export function BackupPicker({ title }: { title: string }) {
  const [parts, setParts] = useState(PARTS.slice(0, 4)), [lock, setLock] = useState(true), [dest, setDest] = useState(["Google Drive"]);
  return (
    <div className="plr inv w"><h3>{title}</h3><div className="plg">
      <div className="prt" role="group" aria-label="Parts to back up">{PARTS.map((k) => <button key={k} type="button" className="o" aria-pressed={parts.includes(k)} onClick={() => setParts(flip(parts, k))}><i />{k}</button>)}<button type="button" className="o" aria-pressed={lock} onClick={() => setLock(!lock)}><i />AES-256 password</button></div>
      <div className="asb" aria-live="polite"><b>.asb</b>{lock && parts.length > 0 && <div className="lk">Password locked</div>}{!parts.length && <p>Nothing picked yet. Choose a part to start.</p>}{[...parts].reverse().map((k) => <div key={k}>{k}</div>)}</div>
    </div><div role="group" aria-labelledby="bk-to"><span id="bk-to" style={{ fontWeight: 700 }}>Send a copy to</span><div className="tps">{DEST.map((k) => <button key={k} type="button" className="o" aria-pressed={dest.includes(k)} onClick={() => setDest(flip(dest, k))}>{k}</button>)}</div></div></div>
  );
}

export function AskBox() {
  const [v, set] = useState("");
  return <div className="ask"><label>Your own question<textarea className="in" rows={2} placeholder="Can you…" value={v} onChange={(e) => { set(e.target.value); say({ ticket: { message: e.target.value } }); }} /></label><a href="#contact" className="f b" onClick={(e) => orGo(e, "contact", "/contact/")}>Add it to my ticket</a></div>;
}

type V = { v: string; when: string; role: string; org: string; span: string; art: string; notes: string[] };
export function Versions({ items, next }: { items: V[]; next: string }) {
  const [n, set] = useState(items.length - 1), c = items[n];
  if (!c) return null;
  return (
    <><div className="vs" style={{ gridTemplateColumns: undefined }}>{items.map((v, i) => <button key={v.v} type="button" className={`o ${i === n ? "now" : ""}`} style={{ "--i": i } as any} aria-pressed={i === n} onClick={() => set(i)}><b>{v.v}</b><span>{v.when}</span>{i === n && <Art k={v.art} />}</button>)}<A className="f nx" style={{ "--i": items.length } as any} href="/contact/"><b>{next}</b></A></div>
      <div className="vn" aria-live="polite"><div><h3>{c.role}</h3><p>{c.org}</p><p className="m mut">{c.span}</p></div><ul>{c.notes.map((x) => <li key={x}>{x}</li>)}</ul></div></>
  );
}

const PICS: [string, string][] = [["blocks", "Blocks"], ["seo", "Magnifier"], ["mega", "Megaphone"], ["ai", "AI star"], ["cursor", "Cursor"], ["bolt", "Bolt"]];
export function EditorDemo(p: { left: string; right: string; codeTitle: string; codeText: string; h: string; t: string; b: string }) {
  const [e, set] = useState({ h: p.h, t: p.t, b: p.b, p: "mega", bg: "black" }), [fx, setFx] = useState("h");
  const ch = (k: string, v: string) => { setFx(k); set({ ...e, [k]: v }); };
  const line = (k: string, s: string) => <span data-on={fx === k}>{s}</span>;
  const dark = e.bg === "black";
  return (
    <div className="ed3"><div className="edf inv"><h2>{p.left}</h2>
      <label>Heading<input className="in" type="text" maxLength={60} value={e.h} onChange={(x) => ch("h", x.target.value)} onFocus={() => setFx("h")} /></label>
      <label>Text<textarea className="in" rows={2} maxLength={160} value={e.t} onChange={(x) => ch("t", x.target.value)} onFocus={() => setFx("t")} /></label>
      <label>Button<input className="in" type="text" maxLength={28} value={e.b} onChange={(x) => ch("b", x.target.value)} onFocus={() => setFx("b")} /></label>
      <div role="group" aria-labelledby="pk1"><span id="pk1" style={{ fontWeight: 700 }}>Picture</span><div className="pk">{PICS.map(([k, n]) => <button key={k} type="button" aria-label={n} aria-pressed={e.p === k} onClick={() => ch("p", k)}><Art k={k} eager /></button>)}</div></div>
      <div role="group" aria-labelledby="pk2"><span id="pk2" style={{ fontWeight: 700 }}>Background</span><div className="pk"><button type="button" className="tx" aria-pressed={dark} onClick={() => ch("bg", "black")}>Black</button><button type="button" className="tx" aria-pressed={!dark} onClick={() => ch("bg", "white")}>White</button></div></div></div>
      <div className="edv"><h2>{p.right}</h2><div className="pv" style={{ "--pb": dark ? "#000000" : "#FFFFFF", "--pf": dark ? "#FFFFFF" : "#000000" } as any}><div><b>{e.h}</b><p>{e.t}</p><span className="pbt">{e.b}</span></div><Art k={e.p} eager /></div></div>
      <div className="edc"><div><h2>{p.codeTitle}</h2><p>{p.codeText}</p></div><pre className="cd m" tabIndex={0} aria-label="PHP code"><code className="m"><span className="mut">{"<?php while ( have_rows( 'sections' ) ) : the_row(); ?>"}</span>{line("bg", `<section class="hero is-<?php the_sub_field( 'background' ); ?>">`)}{line("h", "  <h2><?php the_sub_field( 'heading' ); ?></h2>")}{line("t", "  <p><?php the_sub_field( 'text' ); ?></p>")}{line("b", `  <a class="btn"><?php the_sub_field( 'button' ); ?></a>`)}{line("p", "  <?php echo wp_get_attachment_image( get_sub_field( 'picture' ), 'large' ); ?>")}<span>{"</section>"}</span><span className="mut">{"<?php endwhile; ?>"}</span></code></pre></div></div>
  );
}

const CITIES: [string, string][] = [["Rajkot", "Asia/Kolkata"], ["London", "Europe/London"], ["Dubai", "Asia/Dubai"], ["New York / Toronto", "America/New_York"], ["Sydney", "Australia/Sydney"]];
const mod = (m: number) => ((m % 1440) + 1440) % 1440, hm = (m: number) => `${String(Math.floor(mod(m) / 60)).padStart(2, "0")}:${String(mod(m) % 60).padStart(2, "0")}`, pc = (m: number) => `${(m / 14.4).toFixed(2)}%`;
function mins(d: Date, tz: string) {
  const p: Record<string, number> = {};
  new Intl.DateTimeFormat("en-GB", { timeZone: tz, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(d).forEach((x) => { p[x.type] = +x.value; });
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) / 60000;
}
const clock = (v: string, or: number) => { const m = /^(\d{1,2}):(\d{2})$/.exec(v); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : or; };
export function Zones({ title, intro, opens, closes }: { title: string; intro: string; opens: string; closes: string }) {
  const o = clock(opens, 600), c1 = Math.max(o + 60, clock(closes, 1140)), mine = `${hm(o)} to ${hm(c1)}`;
  const [now, set] = useState<Date | null>(null);
  useEffect(() => { set(new Date()); const i = setInterval(() => set(new Date()), 15000); return () => clearInterval(i); }, []);
  const d = now ?? new Date(Date.UTC(2026, 0, 5, 6, 0)), ist = mins(d, "Asia/Kolkata"), today = mod(ist), day = new Date(ist * 60000).getUTCDay(), open = day > 0 && day < 6 && today >= o && today < c1;
  return (
    <><div className="hd"><h2 className="h2 ttl">{title}</h2><p style={{ maxWidth: "34em" }}>{intro} {now && `It's ${hm(today)} in Rajkot now, ${open ? "inside" : "outside"} my working hours.`}</p></div>
      <div className="tzb"><div className="tz ax2" aria-hidden="true"><div className="tn"><span className="m">Rajkot time</span></div><div className="tl m">{["00:00", "03:00", "06:00", "09:00", "12:00", "15:00", "18:00", "21:00"].map((x) => <span key={x}>{x}</span>)}</div></div>
        {CITIES.map(([city, tz], i) => { const off = mins(d, tz) - ist, at = i ? mod(540 - off) : o, len = i ? 540 : c1 - o, over = Math.max(0, at + len - 1440), c = i ? "" : "me"; return (
          <div className="tz" key={city}><div className="tn"><b>{city} {now ? hm(today + off) : ""}</b><span>{i ? (now ? `My day is ${hm(o + off)} to ${hm(c1 + off)} there` : "") : `Monday to Friday, ${mine}`}</span></div>
            <div className="tl" aria-hidden="true"><span className="zn" style={{ left: pc(o), width: pc(c1 - o) }} /><i className={c} style={{ left: pc(at), width: pc(len - over) }} /><i className={c} style={{ left: 0, width: pc(over) }} />{now && <u style={{ left: pc(today) }} />}</div></div>); })}</div>
      <p className="key"><span><i style={{ background: "var(--hv)" }} />My hours, {mine} IST</span><span><i />A 09:00 to 18:00 day in your city</span><span><i style={{ background: "var(--ht)", width: 4 }} />Right now</span></p></>
  );
}
