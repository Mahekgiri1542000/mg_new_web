import { Fragment } from "react";
import { pic } from "@/lib/pics";
import type { Item } from "@/lib/content";
import type { Settings } from "@/lib/settings";
import { hasHero } from "@/lib/schema";
import { abs, crumbs, guidesFor, pairsOf, schemaFor, similarWork, sitesOf, topicPosts } from "@/lib/seo";
import { A, Arr, Art, Mark } from "./A";
import { Blocks, Head, IconHead, cardsOf, day, placesOf } from "./Blocks";
import { Cover, PostCards } from "./BlogIndex";
import { Body, sectionsOf } from "./Article";
import { ReadingBar, Share, Toc } from "./Post";
import { ChatFaq, Device, GuideCards, MoreSites, Needs, NextProject, PairLinks, PlaceLinks, ServiceHead, SiteMap } from "./Live";
import { Scene } from "./Scene";

const Crumbs = ({ i, every, bare }: { i: Item; every: Item[]; bare?: boolean }) => { const c = crumbs(i, every), l = bare ? c.slice(0, -1) : c; return <nav className="crumb" aria-label="Breadcrumb">{l.map((x, n) => <Fragment key={x.path}>{n > 0 && <span aria-hidden="true">/</span>}{x.path !== i.path ? <A href={x.path}>{x.name}</A> : <span aria-current="page">{x.name}</span>}</Fragment>)}</nav>; };

/** Draws any piece of content. The public site and the admin preview both use it. */
export function View({ i, every, s }: { i: Item; every: Item[]; s: Settings }) {
  const d = i.data, c = { every, s }, ask = [{ label: s.look.ctaLabel, href: s.look.ctaHref || "/contact/" }];
  let body;
  if (i.type === "post") {
    const { intro, sections } = sectionsOf(d.html), mins = Math.max(1, Math.round(`${d.answer} ${d.html} ${(d.faq ?? []).map((f: any) => f.a).join(" ")}`.replace(/<[^>]+>/g, " ").split(/\s+/).length / 220));
    const items = [...(d.answer ? [{ id: "short", title: "The short answer" }] : []), ...sections.map((x) => ({ id: x.id, title: x.title })), ...(d.faq?.length ? [{ id: "faq", title: "Common questions" }] : [])];
    const others = every.filter((x) => x.type === "post" && x.id !== i.id), near = [...others.filter((x) => x.data.topic === d.topic), ...others.filter((x) => x.data.topic !== d.topic)].slice(0, 3), cards = cardsOf(every), pub = i.published_at ?? i.created_at;
    body = <><ReadingBar /><article><header className="ph0"><Crumbs i={i} every={every} bare /><div><div><h1 className="h1">{i.title}</h1><p className="by"><span>By <b>{s.business.person}</b></span><time dateTime={new Date(pub).toISOString()}>{day(pub)}</time>{i.updated_at - pub > 864e5 && <span>Updated {day(i.updated_at)}</span>}<span>{mins} min read</span></p></div><Cover word={d.word || i.title.split(" ")[0]} art={d.art} eager /></div></header>
      <div className="lay inv" id="article"><Toc items={items} /><div className="art">{d.answer && <section><h2 id="short">The short answer</h2><div className="sa quick">{d.answer}</div>{intro.length > 0 && <div style={{ marginTop: 22 }}><Body nodes={intro} /></div>}</section>}
        {!d.answer && intro.length > 0 && <section><Body nodes={intro} /></section>}
        {sections.map((x) => <section key={x.id}><h2 id={x.id}>{x.title}</h2><Body nodes={x.nodes} /></section>)}
        {d.faq?.length > 0 && <section><h2 id="faq">Common questions</h2><div className="fq2">{d.faq.map((f: any) => <Fragment key={f.q}><h3>{f.q}</h3><p>{f.a}</p></Fragment>)}</div></section>}</div>
        <Share url={abs(i.path)} title={i.title} line={d.share || "Know someone who needs this?"} help={d.help || "Tell us where you are and we'll take a look."} /></div></article>
      <section className="s au0"><Mark /><div><h2 className="h2" style={{ fontSize: "clamp(28px, 2.7vw, 38px)" }}>Written by {s.business.person}</h2><p className="lead">{s.look.authorNote}</p></div><A className="btn ln" href="/about/">About the agency</A></section>
      {near.length > 0 && <section className="inv s"><div className="hd"><h2 className="h2">Read next</h2><p className="lead">More answers from the blog. <A href="/blog/" className="lnk">See all guides</A></p></div><PostCards cards={near.map((x) => cards.find((k) => k.id === x.id)!)} /></section>}</>;
  } else if (i.type === "topic") {
    const posts = topicPosts(i.slug, every), topics = every.filter((x) => x.type === "topic"), n = posts.length;
    body = <><section className="k0"><Crumbs i={i} every={every} /><Scene kind="icons" icons={[d.art || "bolt"]} className="kh0"><div><h1 className="h1">{d.name} guides</h1><p className="lead quick">{d.answer}</p></div><div className="gl vx" aria-hidden="true"><Art k={d.art} eager /></div></Scene>
      <nav className="tabs" aria-label="Choose a topic">{topics.map((x) => <A key={x.id} href={x.path} aria-current={x.id === i.id ? "page" : undefined}>{x.data.name}</A>)}</nav></section>
      <section className="inv s"><Head title={n > 1 ? "Read them in this order" : "Start here"} intro={n > 1 ? "Start with number one. It makes the next ones easier to follow." : n ? "One guide on this topic so far." : "The first guide on this topic is on the way."} />
        <ol className="rd0">{posts.map((p, k) => <li key={p.id}><A href={p.path}><b>{k + 1}</b><span><h3>{p.title}</h3><p>{p.data.excerpt}</p><span className="go">Read the guide <Arr /></span></span><Cover word={p.data.word || p.title.split(" ")[0]} art={p.data.art} /></A></li>)}</ol></section>
      {d.helpTitle && <section className="s sv9"><div><h2 className="h2">{d.helpTitle}</h2><p className="lead" style={{ marginTop: 16, maxWidth: "36em" }}>{d.helpText}</p></div><div className="cta"><A className="btn" href={ask[0].href}>{ask[0].label} <Arr /></A><A className="btn ln" href="/services/">See our services</A></div></section>}
      {d.faq?.length > 0 && <section className="inv s"><Head title="Quick answers" intro={`${d.faq.length === 2 ? "Two questions" : "Questions"} people ask about ${d.name === "WordPress" ? "WordPress sites" : d.name}.`} /><ChatFaq items={d.faq} name="topic" art={d.art} /></section>}</>;
  } else if (i.type === "work" && !hasHero(d.blocks)) {
    const name = (x: Item) => (x.data.story ? x.data.host : x.title.split(":")[0]), card = (x: Item) => ({ name: name(x), path: x.path, image: x.data.image, alt: x.data.alt });
    const line = [...sitesOf(every), ...every.filter((x) => x.type === "work" && x.data.story && !hasHero(x.data.blocks))], next = line[(line.findIndex((x) => x.id === i.id) + 1) % Math.max(1, line.length)];
    const like = d.story ? [] : similarWork(i, every), craft = every.find((x) => x.type === "service" && x.slug === (/elementor/i.test(`${i.title} ${d.stack} ${d.what}`) ? "elementor-divi" : "wordpress-development"));
    const facts = [["Client", d.clientName], ["Industry", d.cat], ["Place", d.place], ["Role", d.role], ["Built with", d.stack]].filter((x) => x[1]), met = d.needs?.length > 0 && d.parts?.length > 0, rest = (d.blocks ?? []).filter((b: any) => !b.hidden);
    body = <article><section className="y-wp-h"><div className="y-wp-t"><div><Crumbs i={i} every={every} /><h1 className="h1">{i.title}</h1></div><div><p className="lead quick">{d.what}</p><div className="cta">{d.url ? <a href={d.url} className="btn" rel="noopener">Visit the website <Arr /></a> : <A href={ask[0].href} className="btn">Plan something like this <Arr /></A>}</div></div></div><Device image={d.image} alt={d.alt || `Home page of ${d.host}`} name={name(i)} /></section>
      {(d.problem?.length > 0 || facts.length > 0) && <section className="inv s"><div className="y-wp-p"><div>{d.problem?.length > 0 && <><h2 className="h2">The problem</h2>{d.problem.map((x: string, n: number) => <p key={n} className="lead">{x}</p>)}</>}</div>{facts.length > 0 && <dl className="y-wp-d">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}</div></section>}
      {met ? <section className="s"><Head title="What people needed, and what answers it" intro="Press a need. The parts of the site that solve it light up." /><Needs needs={d.needs} parts={d.parts} /></section> : d.steps?.length > 0 && <section className="s"><Head title="The approach" /><ol className="apr">{d.steps.map((x: string, n: number) => <li key={n}><b aria-hidden="true">{n + 1}</b><p>{x}</p></li>)}</ol></section>}
      {d.map?.length > 1 && <section className="inv s"><Head title="How the site is put together" intro="The main parts a visitor can reach from the home page." /><SiteMap list={d.map} /></section>}
      <Blocks blocks={d.blocks} {...c} />
      {like.length > 0 && <section className="s"><div className="hd"><h2 className="h2">See also</h2><p className="lead">More websites by our founder.{craft && <> Want one like this? <A href={craft.path} className="lnk">{craft.title}</A></>}</p></div><MoreSites list={like.map(card)} /></section>}
      {next && next.id !== i.id && <section className={like.length || !rest.at(-1)?.inv ? "inv" : ""}><NextProject x={card(next)} /></section>}</article>;
  } else if (i.type === "service" || i.type === "location") {
    const near = every.filter((x) => x.type === "location" && x.id !== i.id && (i.type === "service" ? x.data.service === i.slug : x.slug.split("/")[0] === i.slug.split("/")[0]));
    const base = i.type === "location" && d.service ? every.find((x) => x.type === "service" && x.slug === d.service) : null, own = hasHero(d.blocks);
    const key = i.type === "service" ? i.slug : d.level === "service" ? d.service : "", guides = key ? guidesFor(key, every) : [], pairs = i.type === "service" ? pairsOf(key, every) : [], cards = guides.length ? cardsOf(every) : [], dark = (d.blocks ?? []).filter((b: any) => !b.hidden).at(-1)?.inv;
    body = <>{!own && d.toy ? <ServiceHead title={i.title} intro={d.answer} toy={d.toy} crumb={<Crumbs i={i} every={every} />} buttons={[...ask, { label: "See our work", href: "/work/" }]} /> : !own && <IconHead title={i.title} intro={d.answer} icons={[d.art || base?.data.art || "blocks"]} crumb={<Crumbs i={i} every={every} />} buttons={[...ask, { label: "See our work", href: "/work/" }]} />}
      <Blocks blocks={d.blocks} {...c} art={d.art || base?.data.art} />
      {i.type === "location" && d.level !== "service" && <section className={(d.blocks ?? []).filter((b: any) => !b.hidden).length % 2 ? "s" : "inv s"}><Head title={`Every service in ${d.place}`} intro="One team for all of it. Pick a service to see what is included." /><div className="cg">{(placesOf(every).find((x) => x.path === `/${i.slug.split("/")[0]}/`)?.services ?? []).map((x) => <A key={x.name} href={x.path} className="card"><Art k={x.art} className="i3" /><h3 className="h3">{x.name}</h3><p>{x.tip}</p></A>)}</div></section>}
      {(guides.length > 0 || pairs.length > 0 || near.length > 0 || base) && <section className={dark ? "s" : "inv s"}>{guides.length > 0 && <><div className="hd"><h2 className="h2">Guides on this</h2><p className="lead">Short answers to read before you decide. <A href="/blog/" className="lnk">See all guides</A></p></div><GuideCards cards={guides.map((x) => cards.find((k) => k.id === x.id)!)} /></>}
        {pairs.length > 0 && <PairLinks list={pairs.map((x) => ({ path: x.path, title: x.title, art: x.data.art }))} />}
        {(near.length > 0 || base) && <PlaceLinks title={i.type === "service" ? "Local pages" : "Related pages"} list={[...(base ? [{ path: base.path, title: base.data.name }] : []), ...near.map((x) => ({ path: x.path, title: x.title }))]} />}</section>}</>;
  } else body = <Blocks blocks={d.blocks} {...c} crumb={i.path.split("/").filter(Boolean).length > 1 ? <Crumbs i={i} every={every} /> : undefined} />;
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schemaFor(i, every, s) }} />{body}</>;
}
