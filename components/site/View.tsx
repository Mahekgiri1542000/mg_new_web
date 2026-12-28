import { Fragment } from "react";
import type { Item } from "@/lib/content";
import type { Settings } from "@/lib/settings";
import { abs, crumbs, schemaFor, topicPosts } from "@/lib/seo";
import { A, Art } from "./A";
import { Blocks, Faq, PAD, PostCards, SIDE, cardsOf, day, placesOf } from "./Blocks";
import { Cover } from "./BlogIndex";
import { Body, sectionsOf } from "./Article";
import { ReadingBar, Share, Toc } from "./Post";

const Crumbs = ({ i, every, bare }: { i: Item; every: Item[]; bare?: boolean }) => { const c = crumbs(i, every), l = bare ? c.slice(0, -1) : c; return <nav className={`crumb ${bare || i.type === "topic" ? "" : "cpad"}`} aria-label="Breadcrumb">{l.map((x, n) => <Fragment key={x.path}>{n > 0 && <span aria-hidden="true">/</span>}{x.path !== i.path ? <A className="t" href={x.path}>{x.name}</A> : <span aria-current="page">{x.name}</span>}</Fragment>)}</nav>; };

/** Draws any piece of content. The public site and the admin preview both use it. */
export function View({ i, every, s }: { i: Item; every: Item[]; s: Settings }) {
  const d = i.data, c = { every, s };
  let body;
  if (i.type === "post") {
    const { intro, sections } = sectionsOf(d.html), mins = Math.max(1, Math.round(`${d.answer} ${d.html} ${(d.faq ?? []).map((f: any) => f.a).join(" ")}`.replace(/<[^>]+>/g, " ").split(/\s+/).length / 220));
    const items = [...(d.answer ? [{ id: "short", title: "The short answer" }] : []), ...sections.map((x) => ({ id: x.id, title: x.title })), ...(d.faq?.length ? [{ id: "faq", title: "Common questions" }] : [])];
    const others = every.filter((x) => x.type === "post" && x.id !== i.id), near = [...others.filter((x) => x.data.topic === d.topic), ...others.filter((x) => x.data.topic !== d.topic)].slice(0, 3), cards = cardsOf(every), pub = i.published_at ?? i.created_at;
    body = <><ReadingBar /><article><header className="sh1"><div><Crumbs i={i} every={every} bare /><div><h1>{i.title}</h1><p className="by"><span>By <b>{s.business.person}</b></span><time dateTime={new Date(pub).toISOString()}>{day(pub)}</time>{i.updated_at - pub > 864e5 && <span>Updated {day(i.updated_at)}</span>}<span>{mins} min read</span></p></div></div><Cover word={d.word || i.title.split(" ")[0]} art={d.art} eager /></header>
      <div className="lay inv" id="article"><Toc items={items} /><div className="art">{d.answer && <section><h2 id="short">The short answer</h2><div className="sa quick">{d.answer}</div>{intro.length > 0 && <div style={{ marginTop: 22 }}><Body nodes={intro} /></div>}</section>}
        {!d.answer && intro.length > 0 && <section><Body nodes={intro} /></section>}
        {sections.map((x) => <section key={x.id}><h2 id={x.id}>{x.title}</h2><Body nodes={x.nodes} /></section>)}
        {d.faq?.length > 0 && <section><h2 id="faq">Common questions</h2><div className="fq2">{d.faq.map((f: any) => <Fragment key={f.q}><h3>{f.q}</h3><p>{f.a}</p></Fragment>)}</div></section>}</div>
        <Share url={abs(i.path)} title={i.title} line={d.share || "Know someone who needs this?"} help={d.help || "Tell me where you are and I'll take a look."} /></div></article>
      <section className="w au"><svg viewBox="0 0 300 200" aria-hidden="true"><path fill="currentColor" d="M0 200V0L100 120L200 0V144H244V88H300V200H144V124L100 176L56 124V200Z" /><path fill="var(--hv)" d="M200 0H300V56H200Z" /></svg><div><h2>Written by {s.business.person}</h2><p>{s.look.authorNote}</p></div><A className="o b ln" href="/about/">More about me</A></section>
      {near.length > 0 && <section className="inv" style={PAD}><div className="hd" style={SIDE}><h2 className="h2 ttl">Read next</h2><A className="f b" href="/blog/">All guides</A></div><PostCards cards={near.map((x) => cards.find((c) => c.id === x.id)!)} /></section>}</>;
  } else if (i.type === "topic") {
    const posts = topicPosts(i.slug, every), topics = every.filter((x) => x.type === "topic"), n = posts.length;
    body = <><section className="kh"><div><Crumbs i={i} every={every} /><div><h1>{d.name}</h1><p className="quick">{d.answer}</p></div></div><div className="ko inv"><Art k={d.art} eager /><b>{n} {n === 1 ? "guide" : "guides"}</b></div></section>
      <nav className="kt" aria-label="Choose a topic">{topics.map((x) => <A key={x.id} className="o" href={x.path} aria-current={x.id === i.id ? "page" : undefined}>{x.data.name}</A>)}</nav>
      <section className="inv" style={PAD}><div className="hd" style={SIDE}><h2 className="h2 ttl">{n > 1 ? "Read them in this order" : "Start here"}</h2><p>{n > 1 ? "Start with number one. It makes the next ones easier to follow." : n ? "One guide on this topic so far." : "The first guide on this topic is on the way."}</p></div>
        <ol className="rd">{posts.map((p, k) => <li key={p.id}><A className="o" href={p.path}><span className="no2">{k + 1}</span><span className="tx"><h3>{p.title}</h3><p>{p.data.excerpt}</p><span className="go2">Read the guide</span></span><Cover word={p.data.word || p.title.split(" ")[0]} art={p.data.art} white={k % 2 === 1} /></A></li>)}</ol></section>
      {d.helpTitle && <section className="w sv2"><div><h2 className="h2 ttl">{d.helpTitle}</h2><p>{d.helpText}</p></div><div className="cta"><A className="f b" href="/contact/">Start a project</A><A className="o b ln" href="/services/">See my services</A></div></section>}
      {d.faq?.length > 0 && <section className="inv w"><div className="ab" style={{ marginTop: 0 }}><div className="abh"><h2 className="ttl">Quick answers</h2><p>{d.faq.length === 2 ? "Two questions" : "Questions"} people ask about {d.name === "WordPress" ? "WordPress sites" : d.name}.</p></div><Faq items={d.faq} name="topic" /></div></section>}</>;
  } else if (i.type === "work") {
    const sites = every.filter((x) => x.type === "work"), next = sites[(sites.findIndex((x) => x.id === i.id) + 1) % Math.max(1, sites.length)];
    const facts = [["client", d.clientName], ["industry", d.cat], ["place", d.place], ["role", d.role], ["stack", d.stack]].filter((x) => x[1]);
    body = <article><Crumbs i={i} every={every} /><div className="ah"><h1 className="h1 hp">{i.title}</h1></div>
      <div className="intro"><p className="quick">{d.what}</p>{d.url && <div className="cta"><a href={d.url} className="f b" rel="noopener">Visit {d.host} ↗</a></div>}</div>
      {d.image && <img className="pimg" src={d.image} alt={d.alt || `Home page of ${d.host}`} fetchPriority="high" />}
      {(d.problem?.length > 0 || facts.length > 0) && <section className="inv w who"><div><h2 className="h2 ttl">The problem</h2>{d.problem.map((x: string, n: number) => <p key={n} className={n ? undefined : "ans"} style={n ? { marginTop: 20 } : undefined}>{x}</p>)}</div>{facts.length > 0 && <dl className="fx">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}</section>}
      {d.steps?.length > 0 && <section className="w"><h2 className="h2 ttl" style={{ marginBottom: 36 }}>The approach</h2><ol className="apr">{d.steps.map((x: string, n: number) => <li key={n}><span aria-hidden="true">{n + 1}</span><p>{x}</p></li>)}</ol></section>}
      {next && next.id !== i.id && <A href={next.path} className="more f" style={{ margin: 0, paddingTop: 38, paddingBottom: 38 }}><span>Next: {next.data.host}</span></A>}</article>;
  } else if (i.type === "service" || i.type === "location") {
    const near = every.filter((x) => x.type === "location" && x.id !== i.id && (i.type === "service" ? x.data.service === i.slug : x.slug.split("/")[0] === i.slug.split("/")[0]));
    const base = i.type === "location" && d.service ? every.find((x) => x.type === "service" && x.slug === d.service) : null;
    body = <><Crumbs i={i} every={every} /><section className="sh"><div><h1 className="h1 hp">{i.title}</h1><p className="ans quick">{d.answer}</p><div className="cta"><A href="/contact/" className="f b">Start a project</A><A href="/work/" className="o b ln">See live sites</A></div></div><Art k={d.art || base?.data.art} eager className="bob" /></section>
      <Blocks blocks={d.blocks} {...c} />
      {i.type === "location" && d.level !== "service" && <section className="inv" style={PAD}><div className="hd" style={SIDE}><h2 className="h2 ttl">Every service in {d.place}</h2><p>One person for all of it. Pick a service to see what is included.</p></div><div className="mgs sgr">{(placesOf(every).find((x) => x.path === `/${i.slug.split("/")[0]}/`)?.services ?? []).map((x) => <A key={x.name} href={x.path} className="mi"><Art k={x.art} /><span style={{ minWidth: 0 }}><b>{x.name}</b><i>{x.tip}</i></span></A>)}</div></section>}
      {(near.length > 0 || base) && <nav className="w" aria-label="Related pages"><h2 className="h2 ttl" style={{ fontSize: "clamp(34px,4vw,56px)", marginBottom: 20 }}>{i.type === "service" ? "Local pages for this service" : "Related pages"}</h2><div className="flt" style={{ margin: 0 }}>{base && <A className="o rlk" href={base.path}>{base.data.name}</A>}{near.map((x) => <A className="o rlk" key={x.id} href={x.path}>{x.title}</A>)}</div></nav>}</>;
  } else body = <>{!["/"].includes(i.path) && i.path.split("/").filter(Boolean).length > 1 && <Crumbs i={i} every={every} />}<Blocks blocks={d.blocks} {...c} /></>;
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schemaFor(i, every, s) }} />{body}</>;
}
