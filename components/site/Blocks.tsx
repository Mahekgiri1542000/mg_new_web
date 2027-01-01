import type { Item } from "@/lib/content";
import { pic } from "@/lib/pics";
import type { Block } from "@/lib/schema";
import type { Settings } from "@/lib/settings";
import { CATS } from "@/lib/schema";
import { sitesOf } from "@/lib/seo";
import { A, Arr, Art, Buttons, Go, Ticks, artKey, Mark } from "./A";
import { Brief, PlainForm } from "./Forms";
import { BlogIndex, PostCards, type Card } from "./BlogIndex";
import { Places, type Place } from "./Places";
import { Climb } from "./Climb";
import { Gates, MovingCards, Ready, Scale, Showcase, ToolBoard, toolJobs } from "./Moves";
import { ChatFaq, CounterDemo, LitRows, LiveNumbers, RoleDemo, StatusLine, ZoomPicture } from "./Live";
import { Scene } from "./Scene";
import { AgentDemo, Finder, FlowDemo, Hours, JobPicker, ServiceStack, Simulator, StoreDemo, ToyHero, WorkIndex, WorkMap, WorkWall, type Site } from "./Toys";

type Ctx = { every: Item[]; s: Settings; crumb?: React.ReactNode; art?: string };
const Html = ({ html, className = "rt" }: { html?: string; className?: string }) => (html ? <div className={className} dangerouslySetInnerHTML={{ __html: html }} /> : null);
export const Head = ({ title, intro }: { title?: string; intro?: string }) => title || intro ? <div className={intro ? "hd" : "hd hd1"}>{title && <h2 className="h2">{title}</h2>}{intro && <p className="lead">{intro}</p>}</div> : null;
/** Page heading with the picture that breaks into 3D blocks. */
export function IconHead({ title, intro, buttons, icons, large, crumb, children }: { title: string; intro?: string; buttons?: { label: string; href: string }[]; icons: string[]; large?: boolean; crumb?: React.ReactNode; children?: React.ReactNode }) {
  const list = (icons.length ? icons : ["blocks"]).map(artKey);
  return <Scene as="section" kind="icons" icons={list} className={large ? "ph1" : "vxh"}><div>{crumb}<h1 className="h1">{title}</h1>{intro && <p className={`lead ${children ? "" : "quick"}`}>{intro}</p>}{children}<Buttons list={buttons} /></div><div className="gl vx" aria-hidden="true"><Art k={list[0]} eager /></div></Scene>;
}
const siteOf = (x: Item): Site => ({ host: x.data.host || x.title, what: x.data.what, cat: x.data.cat, image: x.data.image, path: x.path, url: x.data.url });
const iconsOf = (b: Block): string[] => (b.icons ?? []).map((x: any) => x.art);
const mins = (v: string, or: number) => { const m = /^(\d{1,2}):(\d{2})$/.exec(v); return m ? +m[1] * 60 + +m[2] : or; };

const ZONE: Record<string, string> = { US: "America/New_York", GB: "Europe/London", IN: "Asia/Kolkata", CA: "America/Toronto", AU: "Australia/Sydney", AE: "Asia/Dubai", NZ: "Pacific/Auckland", SG: "Asia/Singapore", DE: "Europe/Berlin", FR: "Europe/Paris", NL: "Europe/Amsterdam", IE: "Europe/Dublin", SA: "Asia/Riyadh", QA: "Asia/Qatar", ZA: "Africa/Johannesburg" };
export const placeName = (v: string) => v.replace(/^the /, "").replace(/^./, (x) => x.toUpperCase());
/** Every service in every published country. A local page is used when one exists. */
export function placesOf(every: Item[]): Place[] {
  const loc = every.filter((x) => x.type === "location"), svcs = every.filter((x) => x.type === "service");
  const all = (slug: string) => svcs.map((x) => { const own = slug && loc.find((l) => l.data.level === "service" && l.data.service === x.slug && l.slug.startsWith(`${slug}/`)); return { name: x.data.name, tip: x.data.tip, art: x.data.art, path: own ? own.path : x.path, local: !!own }; });
  return [...loc.filter((x) => x.data.level === "country").map((c) => ({ key: c.data.country || c.slug, name: placeName(c.data.place), path: c.path, tz: ZONE[c.data.country] ?? "", line: `All ${svcs.length} services, from first brief to care after launch.`, cities: loc.filter((l) => l.data.level === "city" && l.slug.startsWith(`${c.slug}/`)).map((l) => ({ name: l.data.place, path: l.path })), services: all(c.slug) })),
    { key: "world", name: "Anywhere else", path: "", tz: "", line: "Not on the list? We work remotely with clients in any country, with the same services and the same process.", cities: [], services: all("") }];
}
/** Blog posts, newest first, in the shape the cards need. */
export function cardsOf(every: Item[]): Card[] {
  const topics = every.filter((x) => x.type === "topic");
  return every.filter((x) => x.type === "post").sort((a, b) => (b.published_at ?? 0) - (a.published_at ?? 0)).map((p) => ({ id: p.id, path: p.path, title: p.title, text: p.data.excerpt, topic: topics.find((t) => t.slug === p.data.topic)?.data.name ?? "", word: p.data.word || p.title.split(" ")[0], art: p.data.art }));
}
export const day = (t: number) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
const STORY: Record<string, { cls: string; img: string; w: number; h: number }> = { flow: { cls: "", img: "/art/bot.webp", w: 720, h: 720 }, shop: { cls: " pth pst", img: "/scene/shop.webp", w: 794, h: 566 }, town: { cls: " pth", img: "/scene/town.webp", w: 1008, h: 523 }, board: { cls: " pth pmp", img: "/scene/board.webp", w: 1600, h: 923 } };

function One({ b, every, s, crumb, art }: { b: Block } & Ctx) {
  const id = b.anchor || undefined, cls = b.inv ? "inv s" : "s", items: any[] = b.items ?? [], sites = sitesOf(every);
  const svcs = every.filter((x) => x.type === "service"), biz = s.business, head = <Head title={b.title} intro={b.intro} />;
  switch (b.type) {
    case "blockHero": { const parts: any[] = b.steps ?? []; return <Scene as="section" kind="blocks" id={id} className="sty" label="What we build" n={parts.length + 1} shapes={[b.shape || "mountain", ...parts.map((x) => x.shape || "mountain")]}><div className="sty-s"><div className="gl sty-c" role="img" aria-label={b.label || "3D animation"}><span className="sty-f"><Mark /></span></div>
      <div className="sty-t">{crumb}<h1>{b.title}</h1><p className="lead quick">{b.intro}</p><Buttons list={b.buttons} /></div>{parts.map((x, i) => <div key={i} className="sty-t"><h2>{x.h}</h2><p className="lead">{x.text}</p>{x.link && x.href && <A href={x.href} className="go">{x.link} <Arr /></A>}{i === parts.length - 1 && <Buttons list={b.endButtons} />}</div>)}
      <div className="sty-n" role="group" aria-label="Chapters"><button type="button" aria-current="true"><i />{b.nav || "Start"}</button>{parts.map((x, i) => <button key={i} type="button" aria-current="false"><i />{x.nav || x.h}</button>)}</div></div></Scene>; }
    case "toyHero": return <ToyHero before={b.before} after={b.after} intro={b.intro} items={b.items} buttons={b.buttons} />;
    case "iconHero": return <IconHead title={b.title} intro={b.intro} buttons={b.buttons} icons={iconsOf(b)} large={b.size === "large"} crumb={crumb} />;
    case "pageHero": return <section className="phs" id={id}><div>{crumb}<h1 className="h1">{b.title}</h1></div><div>{b.intro && <p className="lead">{b.intro}</p>}<Buttons list={b.buttons} /></div></section>;
    case "storeHero": return <section className="ph1 sh1"><div>{crumb}<h1 className="h1">{b.title}</h1><p className="lead">{b.intro}</p><Buttons list={b.buttons} /></div><StoreDemo note={b.note} /></section>;
    case "finder": return <Finder title={b.title} who={b.who} want={b.want} items={b.items} note={b.note} buttons={b.buttons} />;
    case "blogIndex": return <BlogIndex title={b.title} intro={b.intro} hint={b.hint} icons={iconsOf(b).length ? iconsOf(b) : ["seo"]} posts={cardsOf(every)} topics={every.filter((x) => x.type === "topic").map((x) => x.data.name)} />;

    case "serviceCards": return b.look === "moving" ? <section id={id} className={cls}>{head}<MovingCards items={items} /></section> : <section id={id} className={cls}>{head}<div className="sg">{items.map((x, i) => { const go = x.link && <span className="go">{x.link} <Arr /></span>, El = x.href ? A : "div", pic = <Art k={x.art} className="i3" />;
      return x.size === "wide" ? <El key={i} className="card bigc ink" href={x.href}><span><h3>{x.h}</h3><p style={{ marginTop: 14 }}>{x.text}</p>{go}</span>{pic}</El> : x.size === "tall" ? <El key={i} className="card bigc r" href={x.href}><span>{pic}<h3>{x.h}</h3><p style={{ marginTop: 14 }}>{x.text}</p>{go}</span></El> : <El key={i} className="card" href={x.href}>{pic}<h3 className="h3">{x.h}</h3><p>{x.text}</p>{go}</El>; })}</div></section>;
    case "serviceStack": return <section id={id} className={cls}>{head}<ServiceStack items={b.items} /></section>;
    case "serviceGrid": return <section id={id} className={cls}>{head}<div className="cg">{svcs.map((x) => <A key={x.id} href={x.path} className="card"><Art k={x.data.art} className="i3" /><h3 className="h3">{x.data.name}</h3><p>{x.data.tip}</p></A>)}</div></section>;
    case "locationLinks": return <section id={id} className={cls}>{head}<Places places={placesOf(every)} opens={biz.opens} closes={biz.closes} /></section>;

    case "agentDemo": return <section id={id} className={`${cls} sp2`} style={{ alignItems: "center" }}><div><h2 className="h2">{b.title}</h2><p className="lead" style={{ margin: "18px 0 26px", maxWidth: "30em" }}>{b.intro}</p><Ticks list={b.points} /><Go label={b.link} href={b.href} /></div><AgentDemo jobs={b.jobs} note={b.note} /></section>;
    case "jobPicker": return <section id={id} className={cls}>{head}<JobPicker items={b.items} buttons={b.buttons} /></section>;
    case "flowDemo": return <section id={id} className={cls}>{head}<FlowDemo flows={b.flows} /><Html html={b.more} className="rt lead fl-m" /></section>;
    case "story": { const S = STORY[b.scene] ?? STORY.flow, n = b.steps.length; return <Scene as="section" kind={b.scene} id={id} className={cls + S.cls}>{head}<div className="scr"><ol className="scr-s">{b.steps.map((x: any, i: number) => <li key={i}>{x.year && <span className="yr">{x.year}</span>}<h3>{x.h}</h3><p>{x.text}</p>{i === n - 1 && <Buttons list={b.buttons} />}</li>)}</ol><div className="gl scr-c" role="img" aria-label={b.label || b.title}><img src={S.img} width={S.w} height={S.h} alt="" loading="lazy" /></div></div></Scene>; }

    case "workWall": return <><section className="wkh"><h1 className="h1">{b.title}</h1><p className="lead">{b.intro}</p></section><WorkWall sites={sites.map(siteOf)} /></>;
    case "workIndex": return <section id={id} className={cls}><WorkIndex title={b.title} sites={sites.map(siteOf)} cats={CATS.filter((c) => sites.some((x) => x.data.cat === c))} /></section>;
    case "workPicks": { const list = items.map((x) => ({ line: x.line, name: x.name, w: sites.find((w) => w.data.host === x.site) })).filter((x) => x.w?.data.image); if (b.look === "slides" && list.length > 1) return <section id={id} className={cls}>{head}<Showcase buttons={b.buttons} sites={list.map(({ w, line, name }) => ({ name: name || w!.data.host, line, image: w!.data.image, alt: w!.data.alt || `Home page of ${w!.data.host}`, href: w!.path }))} /></section>; return <section id={id} className={cls}>{head}<div className="wk">{list.map(({ w, line }) => <A key={w!.id} href={w!.path}><span className="im"><img {...pic(w!.data.image, "(max-width: 860px) 100vw, 50vw")} alt={w!.data.alt || `Home page of ${w!.data.host}`} loading="lazy" decoding="async" /></span><span className="cp"><b>{w!.data.host}</b><span>{line}</span></span></A>)}</div><Buttons list={b.buttons} style={{ marginTop: 48 }} /></section>; }
    case "workMap": return <section id={id} className={cls}><WorkMap title={b.title} intro={b.intro} places={b.places} /></section>;
    case "caseCard": return <section id={id} className={`${cls} cs0`}><div className="csf"><div>{b.meta && <p className="meta0">{b.meta}</p>}<h2 className="h2">{b.title}</h2><p className="lead" style={{ margin: "18px 0 0", maxWidth: "31em" }}>{b.text}</p><Buttons list={b.buttons} /></div>{b.image && <A className="csi" href={b.buttons?.[0]?.href} aria-label={b.alt || b.title}><img {...pic(b.image, "(max-width: 860px) 100vw, 50vw")} alt="" loading="lazy" decoding="async" /></A>}</div></section>;
    case "simulator": return <section id={id} className={cls}>{head}<Simulator /></section>;
    case "progress": return <section id={id} className={cls}>{head}{b.look === "line" ? <StatusLine items={b.items ?? []} /> : <ol className="stt" style={{ "--n": Math.min(6, items.length) } as any}>{items.map((x, i) => <li key={i} data-d={x.done ? 1 : 0}>{x.h}<span className="vh">{x.done ? ", done" : ", still open"}</span></li>)}</ol>}<Buttons list={b.buttons} style={{ marginTop: 44 }} /></section>;

    case "cards": return b.look === "moving" ? <section id={id} className={cls}>{head}<MovingCards items={items} /></section> : <section id={id} className={cls}>{head}{b.look === "side" ? <div className="vl">{items.map((x, i) => <div key={i} className="card"><Art k={x.art} className="i3" /><div><h3 className="h3">{x.h}</h3><p>{x.text}</p></div></div>)}</div> : <div className={b.look === "plain" ? "wy3" : "cg"}>{items.map((x, i) => <div key={i} className="card">{b.look !== "plain" && <Art k={x.art} className="i3" />}<h3 className="h3">{x.h}</h3><p>{x.text}</p></div>)}</div>}</section>;
    case "rows": return b.look === "moving" ? <section id={id} className={cls}>{head}<MovingCards items={items} /></section> : <section id={id} className={cls}>{head}<ul className="rw">{items.map((x, i) => <li key={i}><Art k={x.art} className="i3" /><h3>{x.h}</h3><p>{x.text}</p></li>)}</ul></section>;
    case "toolRows": { const jobs = toolJobs(items, b.jobs ?? []); return <section id={id} className={cls}>{head}{jobs.length ? <ToolBoard items={items} jobs={jobs} models={b.models ?? []} /> : <ul className="tbx">{items.map((x, i) => <li key={i}><h3>{x.h}</h3><p>{x.text}</p></li>)}</ul>}{b.note && <p className="tbn">{b.note}</p>}<Buttons list={b.buttons} /></section>; }
    case "features": return <section id={id} className={cls}>{head}{b.look === "gates" && items.length === 4 ? <Gates items={items} /> : <ul className="sf">{items.map((x, i) => <li key={i}><h3 className="h3">{x.h}</h3><p>{x.text}</p></li>)}</ul>}</section>;
    case "columns": return b.look === "moving" ? <section id={id} className={cls}>{head}<MovingCards items={items} /></section> : <section id={id} className={cls}>{head}<ul className="ch3">{items.map((x, i) => <li key={i}><h3 className="h3">{x.h}</h3><p>{x.text}</p><Go label={x.link} href={x.href} /></li>)}</ul></section>;
    case "pairs": return <section id={id} className={cls}>{head}{b.look === "lit" ? <LitRows items={items} /> : <ul className="bgl">{items.map((x, i) => <li key={i}><h3>{x.h}</h3><p>{x.text}</p></li>)}</ul>}</section>;
    case "compare": if (b.look === "scale" && b.leftList?.length <= 5 && b.rightList?.length <= 5) return <section id={id} className={cls}>{head}<Scale left={b.left} right={b.right} leftList={b.leftList} rightList={b.rightList} stop={b.stop} msgs={b.msgs} /></section>;
      return <section id={id} className={cls}><h2 className="h2" style={{ marginBottom: "clamp(36px, 4vw, 56px)" }}>{b.title}</h2><div className="ntx"><div><h3 className="h3">{b.left}</h3><Ticks list={b.leftList} /></div><div><h3 className="h3">{b.right}</h3><Ticks list={b.rightList} no /></div></div></section>;
    case "split": return <section id={id} className={`${cls} ac`}><div><h2 className="h2">{b.title}</h2>{b.intro && <p className="lead" style={{ marginTop: 20 }}>{b.intro}</p>}</div><div>{b.text && <p className="lead">{b.text}</p>}{b.look === "chat" && b.points?.length === 4 ? <Ready points={b.points} /> : <Ticks list={b.points} />}<Buttons list={b.buttons} /></div></section>;
    case "steps": return <section id={id} className={cls}>{head}{b.look === "climb" && items.length === 4 ? <Climb items={items} pics={b.pics} /> : <ol className="st4">{items.map((x, i) => <li key={i}><h3 className="h3">{x.h}</h3><p>{x.text}</p></li>)}</ol>}</section>;
    case "stats": if (b.look === "live") return <section id={id} className={cls}>{b.title ? head : <h2 className="vh">In numbers</h2>}<LiveNumbers items={items as any} /></section>;
      return b.title ? <section id={id} className={cls}>{head}<div className="nm">{items.map((x, i) => <div key={i}><b>{x.n}</b><p>{x.text}</p></div>)}</div></section> : <div id={id} className="cfx">{items.map((x, i) => <div key={i}><b>{x.n}</b><p>{x.text}</p></div>)}</div>;
    case "faq": return <section id={id} className={cls}>{head}<ChatFaq items={b.items} name={`f-${b.id}`} art={b.art || art} ask={b.buttons?.[0]?.href} /></section>;
    case "answer": return <section id={id} className={`${cls} fdx`}><div><h2 className="h2" style={{ marginBottom: 24 }}>{b.title}</h2><p className="lead quick">{b.answer}</p><Html html={b.html} className="rt lead" /><Buttons list={b.buttons} /></div>{b.facts?.length > 0 && <dl className="fx0">{b.facts.map((f: any, i: number) => <div key={i}><dt>{f.k}</dt><dd>{f.href ? <A href={f.href}>{f.v}</A> : f.v}</dd></div>)}</dl>}</section>;
    case "richText": return <section id={id} className={cls}>{b.title && <h2 className="h2" style={{ marginBottom: 28 }}>{b.title}</h2>}<Html html={b.html} /></section>;
    case "mediaText": return <section id={id} className={`${cls} mt ${b.side === "left" ? "mtl" : ""}`}><div>{b.title && <h2 className="h2" style={{ marginBottom: 24 }}>{b.title}</h2>}<Html html={b.html} /><Buttons list={b.buttons} /></div>{b.image && <img {...pic(b.image, "(max-width: 860px) 100vw, 50vw")} alt={b.alt} loading="lazy" decoding="async" />}</section>;
    case "zoomPicture": return <section id={id} className={cls}><ZoomPicture b={b} /></section>;
    case "roleDemo": return <section id={id} className={cls}><RoleDemo b={b} /></section>;
    case "counterDemo": return <section id={id} className={cls}><CounterDemo b={b} /></section>;
    case "stack": return <section id={id} className={cls}>{head}<ul className="bgl">{b.groups.map((g: any, i: number) => <li key={i}><h3>{g.h}</h3><p>{g.items.join(", ")}</p></li>)}</ul></section>;
    case "plugin": return <section id={id} className={`${cls} pfs`}><div className="pf">{b.image ? <A className="bn" href={b.buttons?.[0]?.href}><img src={b.image} alt={b.alt || b.title} width={1389} height={448} loading="lazy" decoding="async" /></A> : <span />}<div><h2 className="h2">{b.title}</h2><p className="lead" style={{ marginTop: 18 }}>{b.text}</p><Buttons list={b.buttons} from={1} /></div></div></section>;
    case "topicList": return <section id={id} className={cls}>{head}<div className="tp0">{every.filter((x) => x.type === "topic").map((x) => <A key={x.id} className="card" href={x.path}><Art k={x.data.art} className="i3" /><h3 className="h3">{x.data.name}</h3><p>{x.data.tip}</p></A>)}{b.askTitle && <A className="card ink" href="/contact/"><Art k="chat" className="i3" /><h3 className="h3">{b.askTitle}</h3><p>{b.askText}</p></A>}</div></section>;
    case "postList": { const cards = cardsOf(every), n = Number(b.limit); return <section id={id} className={cls}>{head}{cards.length ? <PostCards cards={n ? cards.slice(0, n) : cards} /> : <p className="lead">New guides are on the way.</p>}</section>; }

    case "brief": return <Brief def={s.forms.find((f) => f.id === "brief")!} greeting={b.greeting || `Hi ${biz.name} team,`} name={biz.name} email={biz.email} place={`${biz.city}, ${biz.region}, India`} />;
    case "form": { const def = s.forms.find((f) => f.id === b.form); return def ? <PlainForm key={def.id} title={b.title} intro={b.intro} def={def} inv={b.inv} id={id} /> : null; }
    case "ways": { const w = ([["chat", "WhatsApp", "Send a message", biz.whatsapp && `https://wa.me/${biz.whatsapp}`], ["code", "Email", biz.email, `mailto:${biz.email}`], ["mega", "Phone", biz.phone, biz.phone && `tel:${biz.phone.replace(/\s/g, "")}`], ["cursor", "LinkedIn", biz.person, biz.linkedin]] as const).filter((x) => x[3]); return <section id={id} className={cls}>{head}<div className="cw">{w.map(([k, t, v, h]) => <a key={t} href={h}><Art k={k} className="i3" /><span><span>{t}</span><b>{v}</b></span><Arr /></a>)}</div></section>; }
    case "zones": return <section id={id} className={cls}>{head}<Hours from={mins(biz.opens, 600)} to={mins(biz.closes, 1140)} /></section>;
    case "cta": return <section id={id} className={`${cls} sv9`}><h2 className="h2">{b.text}</h2><div className="cta"><A className="btn" href={b.href || "/contact/"}>{b.label || s.look.ctaLabel} <Arr /></A></div></section>;
    default: return null;
  }
}
export function Blocks({ blocks, ...c }: { blocks?: Block[] } & Ctx) {
  let first = true;
  return <>{(blocks ?? []).filter((b) => !b.hidden).map((b) => { const crumb = first ? c.crumb : undefined; first = false; return <One key={b.id} b={b} every={c.every} s={c.s} crumb={crumb} art={c.art} />; })}</>;
}
