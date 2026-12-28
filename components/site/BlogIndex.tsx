"use client";
import { useState } from "react";
import { A, Arrow, Art } from "./A";

export type Card = { id: number; path: string; title: string; text: string; topic: string; word: string; art: string };
export const Cover = ({ word, art, white, eager }: { word: string; art: string; white?: boolean; eager?: boolean }) => <span className={`cv2 ${white ? "cw" : "ck"}`} aria-hidden="true"><b style={word.length > 5 ? { fontSize: `${Math.max(12, Math.round(150 / word.length))}cqw` } : undefined}>{word}</b><Art k={art} eager={eager} /></span>;
const guides = (n: number) => `${n} ${n === 1 ? "guide" : "guides"}`;
/** Row widths from the design: a wide and a narrow card first, then rows of three. */
const span = (i: number, n: number) => { if (n === 1) return 12; const r = n % 3, head = r === 0 ? 0 : r === 1 ? 4 : 2; return i < head ? (i % 4 === 0 || i % 4 === 3 ? 7 : 5) : 4; };
const RATIO: Record<number, number> = { 12: 3.2, 7: 1.96, 5: 1.4, 4: 1.35 };

export function BlogIndex({ title, intro, hint, posts, topics }: { title: string; intro: string; hint: string; posts: Card[]; topics: string[] }) {
  const [q, setQ] = useState(""), [t, setT] = useState("All"), [more, setMore] = useState(false);
  const s = q.trim().toLowerCase(), start = !s && t === "All", hit = posts.filter((p) => (t === "All" || p.topic === t) && (!s || `${p.title} ${p.text} ${p.topic} ${p.word}`.toLowerCase().includes(s)));
  const pool = start ? hit.slice(1) : hit, list = more || !start ? pool : pool.slice(0, 5), first = posts[0];
  return (
    <><section><div className="bh"><h1 className="h1 hb">{title}</h1></div>
      <div className="bs"><p>{intro}</p><label>Search the blog<input className="in" type="search" placeholder={hint} value={q} onChange={(e) => setQ(e.target.value)} /></label></div>
      {start && first && <A className="fe inv o" href={first.path}><Cover word={first.word} art={first.art} eager /><span><span><span className="meta">{first.topic}</span><h2>{first.title}</h2><p>{first.text}</p></span><span className="go2">Read the guide<Arrow s={30} /></span></span></A>}</section>
      <section className="inv"><div className="fb2"><div className="tps big" role="group" aria-label="Filter by topic">{["All", ...topics].map((n) => <button key={n} type="button" className="o" aria-pressed={t === n} onClick={() => setT(n)}>{n}</button>)}</div><p role="status" style={{ fontWeight: 600 }}>{guides(hit.length)}</p></div>
        {list.length > 0 && <div className="gr2">{list.map((p, i) => { const w = span(i, list.length); return <A key={p.id} className="o" href={p.path} style={{ gridColumn: `span ${w}`, "--ar": RATIO[w] } as React.CSSProperties}><Cover word={p.word} art={p.art} white={posts.indexOf(p) % 2 === 1} /><span className="tx"><span className="meta">{p.topic}</span><h3>{p.title}</h3><p>{p.text}</p></span></A>; })}</div>}
        {!hit.length && <div className="none"><h3>No guide on that yet</h3><p>Try another word, or <A href="/contact/" style={{ textDecoration: "underline", fontWeight: 600 }}>ask me the question</A> and I&apos;ll answer it myself.</p></div>}
        {start && !more && pool.length > 5 && <button type="button" className="more f" style={{ width: "100%", textAlign: "left" }} onClick={() => setMore(true)}><span>Show {pool.length - 5} more {pool.length === 6 ? "guide" : "guides"}</span></button>}</section></>
  );
}
