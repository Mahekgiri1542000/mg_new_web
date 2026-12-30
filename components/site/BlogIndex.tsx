"use client";
import { useState } from "react";
import { A, Arr, Art } from "./A";
import { Scene } from "./Scene";

export type Card = { id: number; path: string; title: string; text: string; topic: string; word: string; art: string };
export const Cover = ({ word, art, eager }: { word: string; art: string; eager?: boolean }) => <span className="cv2" aria-hidden="true"><b style={word.length > 8 ? { fontSize: `${Math.max(9, Math.round(140 / word.length))}cqw` } : undefined}>{word}</b><Art k={art} eager={eager} /></span>;
export const PostCards = ({ cards }: { cards: Card[] }) => <div className="pgr">{cards.map((p) => <A key={p.id} href={p.path}><Cover word={p.word} art={p.art} /><span className="meta">{p.topic}</span><h3>{p.title}</h3><p>{p.text}</p></A>)}</div>;

export function BlogIndex({ title, intro, hint, icons, posts, topics }: { title: string; intro: string; hint: string; icons: string[]; posts: Card[]; topics: string[] }) {
  const [q, setQ] = useState(""), [t, setT] = useState("All"), [more, setMore] = useState(false);
  const s = q.trim().toLowerCase(), start = !s && t === "All", hit = posts.filter((p) => (t === "All" || p.topic === t) && (!s || `${p.title} ${p.text} ${p.topic} ${p.word}`.toLowerCase().includes(s)));
  const pool = start ? hit.slice(1) : hit, list = more || !start ? pool : pool.slice(0, 6), first = posts[0], left = pool.length - 6;
  return (
    <><Scene as="section" kind="icons" icons={icons} className="vxh"><div><h1 className="h1">{title}</h1><p className="lead">{intro}</p></div><div className="gl vx" aria-hidden="true"><Art k={icons[0]} eager /></div></Scene>
      {start && first && <A className="fe0" href={first.path}><Cover word={first.word} art={first.art} eager /><span><span className="meta">{first.topic}</span><h2>{first.title}</h2><p className="lead">{first.text}</p><span className="go">Read the guide <Arr /></span></span></A>}
      <section className="inv s"><h2 className="vh">All guides</h2><div className="fb0"><div className="tabs" role="group" aria-label="Filter by topic">{["All", ...topics].map((n) => <button key={n} type="button" aria-pressed={t === n} onClick={() => setT(n)}>{n}</button>)}</div><label>Search the blog<input className="in" type="search" placeholder={hint} value={q} onChange={(e) => setQ(e.target.value)} /></label></div>
        <p className="vh" role="status">{hit.length} {hit.length === 1 ? "guide" : "guides"}</p><PostCards cards={list} />
        {!hit.length && <div className="none"><h3 className="h3">No guide on that yet</h3><p>Try another word, or <A href="/contact/">ask us the question</A> and we&apos;ll answer it.</p></div>}
        {start && !more && left > 0 && <div className="ct0"><button type="button" className="btn ln" onClick={() => setMore(true)}>Show {left} more {left === 1 ? "guide" : "guides"}</button></div>}</section></>
  );
}
