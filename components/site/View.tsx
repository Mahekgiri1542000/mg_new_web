import type { Item } from "@/lib/content";
import type { Settings } from "@/lib/settings";
import { crumbs, schemaFor } from "@/lib/seo";
import { A, Art } from "./A";
import { Blocks, Faq, PostCards, day } from "./Blocks";

const Crumbs = ({ i, every }: { i: Item; every: Item[] }) => { const c = crumbs(i, every); return <nav className="bc m" aria-label="Breadcrumb"><ol>{c.map((x, n) => <li key={x.path}>{n < c.length - 1 ? <A className="t" href={x.path}>{x.name}</A> : <span aria-current="page">{x.name}</span>}</li>)}</ol></nav>; };

function toc(html: string) {
  const heads: { id: string; text: string }[] = [];
  const out = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, inner) => { const text = inner.replace(/<[^>]+>/g, ""), id = text.toLowerCase().replace(/&[^;]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `part-${heads.length + 1}`; heads.push({ id, text }); return `<h2 id="${id}">${inner}</h2>`; });
  return { heads, out };
}

/** Draws any piece of content. The public site and the admin preview both use it. */
export function View({ i, every, s }: { i: Item; every: Item[]; s: Settings }) {
  const d = i.data, c = { every, s };
  let body;
  if (i.type === "post") {
    const { heads, out } = toc(d.html || ""), more = every.filter((x) => x.type === "post" && x.id !== i.id).slice(0, 3), mins = Math.max(1, Math.round((d.html || "").replace(/<[^>]+>/g, " ").split(/\s+/).length / 220));
    body = <article><Crumbs i={i} every={every} /><div className="ah"><h1 className="h1 hp">{i.title}</h1></div>
      <p className="by m"><span>By <A href="/about/" className="t">{s.business.person}</A></span><time dateTime={new Date(i.published_at ?? i.created_at).toISOString()}>{day(i.published_at ?? i.created_at)}</time>{i.updated_at - (i.published_at ?? i.created_at) > 864e5 && <span>Updated {day(i.updated_at)}</span>}<span>{mins} min read</span></p>
      {d.image && <img className="pimg" src={d.image} alt={d.alt} fetchPriority="high" />}
      {d.answer && <div className="inv w qk"><h2>Quick answer</h2><p className="ans quick">{d.answer}</p></div>}
      <div className="w art">{heads.length > 1 && <nav className="toc" aria-label="On this page"><h2>On this page</h2><ol>{heads.map((h) => <li key={h.id}><a className="t" href={`#${h.id}`} dangerouslySetInnerHTML={{ __html: h.text }} /></li>)}</ol></nav>}<div className="rt" dangerouslySetInnerHTML={{ __html: out }} /></div>
      {d.faq?.length > 0 && <section className="inv w"><div className="ab" style={{ marginTop: 0 }}><div className="abh"><h2 className="ttl">Questions people ask</h2></div><Faq items={d.faq} name="post" /></div></section>}
      <section className="w who"><div><h2 className="h2 ttl">About the author</h2><p className="ans">{s.business.about}</p><p><A className="t" style={{ textDecoration: "underline", fontWeight: 700 }} href="/about/">More about {s.business.person}</A></p></div></section>
      {more.length > 0 && <section className="inv" style={{ paddingTop: 50 }}><div className="hd" style={{ padding: "0 clamp(20px,2.8vw,40px)" }}><h2 className="h2 ttl">Keep reading</h2></div><PostCards posts={more} /></section>}
      <A href="/contact/" className="more f" style={{ margin: 0, paddingTop: 38, paddingBottom: 38 }}><span>Have a build in mind?</span></A></article>;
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
      {(near.length > 0 || base) && <nav className="w" aria-label="Related pages"><h2 className="h2 ttl" style={{ fontSize: "clamp(34px,4vw,56px)", marginBottom: 20 }}>{i.type === "service" ? "Local pages for this service" : "Related pages"}</h2><div className="flt" style={{ margin: 0 }}>{base && <A className="o rl" href={base.path}>{base.data.name}</A>}{near.map((x) => <A className="o rl" key={x.id} href={x.path}>{x.title}</A>)}</div></nav>}</>;
  } else body = <>{!["/"].includes(i.path) && i.path.split("/").filter(Boolean).length > 1 && <Crumbs i={i} every={every} />}<Blocks blocks={d.blocks} {...c} /></>;
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schemaFor(i, every, s) }} />{body}</>;
}
