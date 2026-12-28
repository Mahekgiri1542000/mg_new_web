import type { Metadata } from "next";
import { allLive, getSettings, type Item } from "@/lib/content";
import { abs, descOf, topicPosts } from "@/lib/seo";
import { A } from "@/components/site/A";
import { placeName } from "@/components/site/Blocks";

export const revalidate = 600;
export const metadata: Metadata = { title: { absolute: "Sitemap | Mahek Giri" }, description: "Every page on this website in one place: services, countries and cities, client work and blog guides, always up to date.", alternates: { canonical: abs("/sitemap/") } };

export default async function Page() {
  const every = (await allLive()).filter((i) => !i.seo.noindex), s = await getSettings(), of = (t: Item["type"]) => every.filter((x) => x.type === t);
  const loc = of("location"), name = (x: Item) => x.data.name || x.data.host || (x.data.level && x.data.level !== "service" ? placeName(x.data.place) : x.title);
  const L = ({ list }: { list: Item[] }) => <ul>{list.map((x) => <li key={x.id}><A className="t" href={x.path}>{name(x)}</A></li>)}</ul>;
  const group = (title: string, n: number, body: React.ReactNode) => <section className="smg"><h2>{title}</h2><p className="m mut">{n} {n === 1 ? "page" : "pages"}</p><div>{body}</div></section>;
  return <><div className="ah"><h1 className="h1">Every page, one list.</h1></div><div className="intro"><p>{every.length} pages, updated automatically whenever something is published. Looking for the version search engines read? It&apos;s at <a className="lnk" href="/sitemap.xml">sitemap.xml</a>.</p></div>
    <div className="sm inv">
      {group("Pages", of("page").length, <ul>{of("page").map((x) => <li key={x.id}><A className="t" href={x.path}>{x.title}</A><span>{descOf(x, s)}</span></li>)}</ul>)}
      {group("Services", of("service").length, <ul>{of("service").map((x) => <li key={x.id}><A className="t" href={x.path}>{name(x)}</A><span>{x.data.tip}</span></li>)}</ul>)}
      {group("Countries and cities", loc.length, loc.filter((x) => x.data.level === "country").map((c) => <div key={c.id}><h3><A className="t" href={c.path}>{name(c)}</A></h3><L list={loc.filter((x) => x.slug.startsWith(`${c.slug}/`))} /></div>))}
      {group("Blog", of("post").length + of("topic").length, <>{of("topic").map((t) => <div key={t.id}><h3><A className="t" href={t.path}>{name(t)}</A></h3><L list={topicPosts(t.slug, every)} /></div>)}<L list={of("post").filter((p) => !of("topic").some((t) => t.slug === p.data.topic))} /></>)}
      {group("Client work", of("work").length, <ul>{of("work").map((x) => <li key={x.id}><A className="t" href={x.path}>{name(x)}</A><span>{x.data.client || x.data.cat}</span></li>)}</ul>)}
    </div></>;
}
