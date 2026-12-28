import type { Item } from "@/lib/content";
import type { Block } from "@/lib/schema";
import type { Settings } from "@/lib/settings";
import { A, Arrow, Art, Down } from "./A";
import { HomeHero } from "./HomeHero";
import { Brief, PlainForm, Ticket } from "./Forms";
import { AskBox, BackupPicker, Clients, EditorDemo, Shelf, Versions, WorkTiles, Zones, type Site } from "./Live";
import { DRAW } from "./drawings";
import { BlogIndex, Cover, type Card } from "./BlogIndex";
import { topicPosts } from "@/lib/seo";
import { Places, type Place } from "./Places";

type Ctx = { every: Item[]; s: Settings };
export const PAD = { paddingTop: "clamp(50px, 3.8vw, 55px)" }, SIDE = { padding: "0 clamp(20px, 2.8vw, 40px)" };
const Html = ({ html, className = "rt" }: { html?: string; className?: string }) => (html ? <div className={className} dangerouslySetInnerHTML={{ __html: html }} /> : null);
const Head = ({ b, side }: { b: Block; side?: boolean }) => b.title || b.intro ? <div className="hd" style={side ? SIDE : undefined}>{b.title && <h2 className="h2 ttl">{b.title}</h2>}{b.intro && <p>{b.intro}</p>}</div> : null;
export const Buttons = ({ list }: { list?: { label: string; href: string }[] }) => list?.length ? <div className="cta">{list.map((x, i) => <A key={x.label + i} href={x.href} className={i ? "o b ln" : "f b"}>{x.label}</A>)}</div> : null;

export const siteOf = (x: Item): Site => ({ host: x.data.host || x.title, what: x.data.what, cat: x.data.cat, image: x.data.image, path: x.path, client: x.data.client, place: x.data.place, alt: x.data.alt || `Home page of ${x.data.host}` });
/** Shows "/in/name" from a full LinkedIn address, without the number LinkedIn adds. */
const handleOf = (u: string) => u.replace(/^https?:\/\/[^/]+/, "").replace(/\/$/, "").replace(/-[0-9a-f]{6,}$/i, "") || "LinkedIn";
const month = (v: string) => { const [y, m] = v.split("-").map(Number); return y * 12 + ((m || 1) - 1); };

export function Faq({ items, name }: { items: { q: string; a: string; art?: string }[]; name: string }) {
  return <div className="qa">{items.map((f, i) => <details key={f.q + i} name={name} open={i === 0}><summary className="o">{f.q}<Down /></summary><Art k={f.art} /><p>{f.a}</p></details>)}</div>;
}
const ZONE: Record<string, string> = { US: "America/New_York", GB: "Europe/London", IN: "Asia/Kolkata", CA: "America/Toronto", AU: "Australia/Sydney", AE: "Asia/Dubai", NZ: "Pacific/Auckland", SG: "Asia/Singapore", DE: "Europe/Berlin", FR: "Europe/Paris", NL: "Europe/Amsterdam", IE: "Europe/Dublin", SA: "Asia/Riyadh", QA: "Asia/Qatar", ZA: "Africa/Johannesburg" };
export const placeName = (v: string) => v.replace(/^the /, "").replace(/^./, (x) => x.toUpperCase());
/** Every service in every published country. A local page is used when one exists. */
export function placesOf(every: Item[]): Place[] {
  const loc = every.filter((x) => x.type === "location"), svcs = every.filter((x) => x.type === "service");
  const all = (slug: string) => svcs.map((x) => { const own = slug && loc.find((l) => l.data.level === "service" && l.data.service === x.slug && l.slug.startsWith(`${slug}/`)); return { name: x.data.name, tip: x.data.tip, art: x.data.art, path: own ? own.path : x.path, local: !!own }; });
  return [...loc.filter((x) => x.data.level === "country").map((c) => ({ key: c.data.country || c.slug, name: placeName(c.data.place), path: c.path, tz: ZONE[c.data.country] ?? "", line: `All ${svcs.length} services, from first brief to care after launch.`, cities: loc.filter((l) => l.data.level === "city" && l.slug.startsWith(`${c.slug}/`)).map((l) => ({ name: l.data.place, path: l.path })), services: all(c.slug) })),
    { key: "world", name: "Anywhere else", path: "", tz: "", line: "Not on the list? I work remotely with clients in any country, with the same services and the same process.", cities: [], services: all("") }];
}

/** Blog posts, newest first, in the shape the cards need. */
export function cardsOf(every: Item[]): Card[] {
  const topics = every.filter((x) => x.type === "topic");
  return every.filter((x) => x.type === "post").sort((a, b) => (b.published_at ?? 0) - (a.published_at ?? 0)).map((p) => ({ id: p.id, path: p.path, title: p.title, text: p.data.excerpt, topic: topics.find((t) => t.slug === p.data.topic)?.data.name ?? "", word: p.data.word || p.title.split(" ")[0], art: p.data.art }));
}
export const PostCards = ({ cards }: { cards: Card[] }) => <div className="rel">{cards.map((p, i) => <A key={p.id} className="o" href={p.path}><Cover word={p.word} art={p.art} white={i % 2 === 1} /><span className="tx"><span className="meta">{p.topic}</span><h3>{p.title}</h3></span></A>)}</div>;
export const day = (t: number) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

function One({ b, every, s }: { b: Block } & Ctx) {
  const inv = b.inv ? "inv " : "", id = b.anchor || undefined;
  const work = every.filter((x) => x.type === "work"), svcs = every.filter((x) => x.type === "service");
  switch (b.type) {
    case "pageHero": return <section id={id}><div className="ah"><h1 className="h1">{b.title}</h1></div>{(b.intro || b.buttons?.length > 0) && <div className="intro"><p>{b.intro}</p><Buttons list={b.buttons} /></div>}</section>;
    case "homeHero": return <HomeHero before={b.before} words={b.words} line2={b.line2} line3={b.line3} intro={b.intro} note={b.note} buttons={b.buttons} />;
    case "editorDemo": return <section id={id}><div className="ah"><h1 className="h1">{b.title.map((x: string) => <span key={x}>{x} </span>)}</h1></div><div className="intro"><p>{b.intro}</p><Buttons list={b.buttons} /></div><EditorDemo left={b.left} right={b.right} codeTitle={b.codeTitle} codeText={b.codeText} h={b.h} t={b.t} b={b.b} /></section>;
    case "brief": return <Brief title={b.title} intro={b.intro} status={b.status} def={s.forms.find((f) => f.id === "brief")!} name={s.business.person} email={s.business.email} place={`${s.business.city}, ${s.business.region}, India`} />;
    case "siteStrip": return <div className="strip" id={id}><div className="run">{[...work, ...work].map((x, i) => <A key={i} className="o" href={x.path} aria-hidden={i >= work.length} tabIndex={i >= work.length ? -1 : 0}>{x.data.host}</A>)}</div></div>;
    case "workTiles": return <section id={id || "work"} className={inv} style={PAD}><div style={SIDE}><div className="hd" style={{ marginBottom: 32 }}><h2 className="h2 ttl">{b.title}</h2>{b.button && !b.showAll && <A href="/work/" className="f b">{b.button}</A>}</div></div><WorkTiles sites={work.map(siteOf)} all={b.showAll} /></section>;
    case "clients": return <section id={id} className={inv} style={PAD}><Head b={b} side /><Clients sites={work.filter((x) => x.data.client).map(siteOf)} /><A href="/work/" className="more f"><span>View all {work.length} live sites</span></A></section>;
    case "servicesShelf": return <section id={id || "services"} style={PAD}><Head b={b} side /><Shelf items={svcs.map((x) => ({ name: x.data.name, code: x.data.code, text: x.data.text, art: x.data.art, kind: x.data.kind, slider: x.data.slider, path: x.path }))} /></section>;
    case "serviceGrid": return <section id={id} className={inv} style={b.title ? PAD : undefined}><Head b={b} side /><div className="mgs sgr">{svcs.map((x) => <A key={x.id} href={x.path} className="mi"><Art k={x.data.art} /><span style={{ minWidth: 0 }}><b>{x.data.name}</b><i>{x.data.tip}</i></span></A>)}</div></section>;
    case "locationLinks": return <section id={id} className={inv} style={PAD}><Head b={b} side /><Places places={placesOf(every)} opens={s.business.opens} closes={s.business.closes} /></section>;
    case "postList": { const cards = cardsOf(every), n = Number(b.limit); return <section id={id} className={inv} style={PAD}><Head b={b} side />{cards.length ? <PostCards cards={n ? cards.slice(0, n) : cards} /> : <p style={{ ...SIDE, paddingBottom: 50 }}>New guides are on the way.</p>}</section>; }
    case "blogIndex": return <BlogIndex title={b.title} intro={b.intro} hint={b.hint} posts={cardsOf(every)} topics={every.filter((x) => x.type === "topic").map((x) => x.data.name)} />;
    case "topicList": return <section id={id} className={inv} style={PAD}><Head b={b} side /><ul className="tl2">{every.filter((x) => x.type === "topic").map((x) => { const n = topicPosts(x.slug, every).length; return <li key={x.id}><A className="o" href={x.path}><Art k={x.data.art} /><b>{x.data.name}</b><span className="ds">{x.data.tip}</span><span>{n} {n === 1 ? "guide" : "guides"}</span></A></li>; })}</ul></section>;
    case "richText": return <section id={id} className={inv + "w"}>{b.title && <h2 className="h2 ttl" style={{ marginBottom: 28 }}>{b.title}</h2>}<Html html={b.html} /></section>;
    case "mediaText": return <section id={id} className={inv + "w mt " + (b.side === "left" ? "mtl" : "")}><div>{b.title && <h2 className="h2 ttl" style={{ marginBottom: 24 }}>{b.title}</h2>}<Html html={b.html} /><Buttons list={b.buttons} /></div>{b.image && <img src={b.image} alt={b.alt} loading="lazy" decoding="async" />}</section>;
    case "answer": return <section id={id} className={inv + "w who"}><div><h2 className="h2 ttl">{b.title}</h2><p className="ans quick">{b.answer}</p><Html html={b.html} className="rt sm" /></div>{b.facts?.length > 0 && <dl className="fx">{b.facts.map((f: any) => <div key={f.k}><dt>{f.k}</dt><dd>{f.href ? <A className="t" style={{ padding: 0 }} href={f.href}>{f.v}</A> : f.v}</dd></div>)}</dl>}</section>;
    case "bigText": return <section id={id} className={inv + "w also"}><h2 className="h2 ttl">{b.title}</h2><Html html={b.html} className="" /></section>;
    case "stats": return <section id={id} className={inv + "w"}><h2 className="big ttl">{b.title}</h2><p style={{ fontSize: "clamp(20px, 1.9vw, 26px)", lineHeight: 1.4, fontWeight: 500, maxWidth: "30em", margin: "clamp(28px, 3vw, 44px) 0 clamp(36px, 4vw, 56px)" }}>{b.intro}</p><div className="g4">{b.items.map((x: any) => <div className="o" key={x.n + x.k}><b>{x.n}</b><p className="m">{x.k}</p><p>{x.text}</p></div>)}</div></section>;
    case "steps": return <section id={id} className={inv + "w"}><Head b={b} /><ol className="steps" style={{ "--n": Math.min(5, b.items.length) } as any}>{b.items.map((x: any, i: number) => <li className="o" key={x.h} style={{ "--i": i % 5 } as any}><span>{i + 1}</span><h3>{x.h}</h3>{x.code && <code className="m">{x.code}</code>}<p>{x.text}</p></li>)}</ol></section>;
    case "features": return <section id={id} className={inv} style={b.title ? PAD : undefined}><Head b={b} side /><div className="plf" style={{ borderTop: "2px solid var(--fg)" }}>{b.items.map((x: any) => <div key={x.h}><h3>{x.h}</h3><p>{x.text}</p></div>)}</div></section>;
    case "stack": return <section id={id} className={inv + "w"}><h2 className="h2 ttl" style={{ marginBottom: "clamp(32px, 4vw, 56px)" }}>{b.title}</h2><div className="stw">{b.groups.map((g: any) => <div className="stk" key={g.h}><h3 className="m">{g.h}</h3><ul>{g.items.map((x: string) => <li className="o" key={x}>{x}</li>)}</ul></div>)}</div></section>;
    case "faq": return <section id={id} className={inv + "w"}><div className="ab" style={{ marginTop: 0 }}><div className="abh"><h2 className="ttl">{b.title}</h2><p>{b.intro}</p>{b.ask && <AskBox />}</div><Faq items={b.items} name={`f-${b.id}`} /></div></section>;
    case "plugin": return <section id={id || "plugin"}><div className="pl"><div className="pll"><h2 className="ttl">{b.title}</h2><p>{b.text}</p><Buttons list={b.buttons} />{b.image && <a className="bnr" href={b.buttons?.[0]?.href}><img src={b.image} alt={b.alt} loading="lazy" /></a>}</div><BackupPicker title={b.pickTitle} /></div><div className="plf">{b.items.map((x: any) => <div key={x.h}><h3>{x.h}</h3><p>{x.text}</p></div>)}</div></section>;
    case "career": {
      const ist = new Date(), end = ist.getFullYear() * 12 + ist.getMonth() + 1, jobs = b.jobs.filter((j: any) => /^\d{4}/.test(j.from));
      const y0 = Math.min(...jobs.map((j: any) => Math.floor(month(j.from) / 12)), ist.getFullYear()), y1 = ist.getFullYear() + 1, span = (y1 - y0) * 12, pos = (m: number) => ((m - y0 * 12) / span) * 100, years = Array.from({ length: y1 - y0 }, (_, i) => String(y0 + i));
      return <section id={id} className={inv + "w"}><Head b={b} /><div className="gl" style={{ "--yrs": years.length } as any}><div className="gr ax m" aria-hidden="true"><div className="tk" style={{ gridColumnStart: 2 }}>{years.map((y) => <span key={y}><i style={{ fontStyle: "normal" }}>{y.slice(0, 2)}</i>{y.slice(2)}</span>)}</div></div>
        {jobs.map((j: any, i: number) => { const a = pos(month(j.from)), z = pos(j.to ? month(j.to) + 1 : end), n = Math.max(1, Math.min(5, j.notes.length)); const bar = <div className="tk" aria-hidden="true"><span className={`br ${j.study ? "dg" : j.to ? "" : "now"}`} style={{ left: `${a.toFixed(1)}%`, width: `${(z - a).toFixed(1)}%` }}>{!j.study && Array.from({ length: n }, (_, k) => <i key={k} />)}</span></div>;
          return j.study ? <div className="o gr" key={j.h}><div className="nm"><h3>{j.h}</h3><p>{j.role}{j.when && `, ${j.when}`}</p></div>{bar}</div>
            : <details key={j.h} name={`c-${b.id}`} open={i === 0}><summary className="o gr"><div className="nm"><h3>{j.h}</h3><p>{j.role}</p></div>{bar}<Down /></summary><div className="gb"><div><span className="jy" aria-hidden="true">{j.short}</span><p>{j.when}</p></div><ul>{j.notes.map((x: string) => <li key={x}>{x}</li>)}</ul></div></details>; })}</div></section>;
    }
    case "versions": return <section id={id} className={inv + "w"}><div className="hd" style={{ marginBottom: 0 }}><h2 className="h2 ttl">{b.title}</h2><p>{b.intro}</p></div><Versions items={b.items} next={b.next} /></section>;
    case "habits": return <section id={id} className={inv} style={PAD}><Head b={b} side /><div className="hw">{b.items.map((x: any) => <div key={x.h}><div className="vz" aria-hidden="true" dangerouslySetInnerHTML={{ __html: DRAW[x.draw] ?? "" }} /><h3>{x.h}</h3><p>{x.text}</p></div>)}</div></section>;
    case "ticket": return <Ticket title={b.title} intro={b.intro} def={s.forms.find((f) => f.id === "ticket")!}><dl className="cr"><div className="o"><dt className="m">email</dt><dd><a href={`mailto:${s.business.email}`}>{s.business.email}</a></dd></div><div className="o"><dt className="m">phone</dt><dd><a href={`tel:${s.business.phone.replace(/\s/g, "")}`}>{s.business.phone}</a></dd></div><div className="o"><dt className="m">linkedin</dt><dd><a href={s.business.linkedin}>{handleOf(s.business.linkedin)}</a></dd></div><div><dt className="m">based</dt><dd>{s.business.city}, {s.business.region}, India (IST)</dd></div></dl></Ticket>;
    case "form": { const def = s.forms.find((f) => f.id === b.form); return def ? <PlainForm key={def.id} title={b.title} intro={b.intro} def={def} inv={b.inv} id={id} /> : null; }
    case "ways": { const w = [["whatsapp", "Message on WhatsApp", `https://wa.me/${s.business.whatsapp}`], ["email", s.business.email, `mailto:${s.business.email}`], ["phone", s.business.phone, `tel:${s.business.phone.replace(/\s/g, "")}`], ["linkedin", handleOf(s.business.linkedin), s.business.linkedin]]; return <section id={id} className="fst"><div><h2 className="h2 ttl">{b.title}</h2><p className="ans">{b.answer}</p><Html html={b.html} className="rt sm" /></div><div className="wy">{w.map(([k, v, h]) => <a key={k} className="o" href={h}><span><span className="m">{k}</span><b>{v}</b></span><Arrow s={34} /></a>)}</div></section>; }
    case "zones": return <section id={id} className={inv + "w"}><Zones title={b.title} intro={b.intro} opens={s.business.opens} closes={s.business.closes} /></section>;
    case "thread": return <section id={id} className={inv + "w"}><Head b={b} /><ol className="th"><li className="who2 y" style={{ padding: "0 0 12px", background: "none", color: "inherit", width: "100%" }} aria-hidden="true">You</li><li className="who2 i" style={{ padding: "0 0 12px", background: "none", boxShadow: "none", width: "100%", textAlign: "right" }} aria-hidden="true">Me</li>{b.items.map((x: any) => x.who === "bo" ? <li className="bo" key={x.h}><div><span className="m">{x.k}</span><h3>{x.h}</h3></div><p>{x.text}</p></li> : <li className={x.who} key={x.h}><span className="m">{x.k}</span><h3>{x.h}</h3><p>{x.text}</p></li>)}</ol></section>;
    case "cta": return <A id={id} href={b.href} className="more f" style={{ margin: 0, paddingTop: 38, paddingBottom: 38 }}><span>{b.text}</span><Arrow s={48} /></A>;
    default: return null;
  }
}

export const Blocks = ({ blocks, ...c }: { blocks?: Block[] } & Ctx) => <>{(blocks ?? []).filter((b) => !b.hidden).map((b) => <One key={b.id} b={b} {...c} />)}</>;
