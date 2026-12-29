import type { Item } from "@/lib/content";
import type { Settings } from "@/lib/settings";
import { CATS } from "@/lib/schema";
import { A, Art } from "./A";
import { Header } from "./Header";
import { SKYLINE } from "./skyline";
import { Clock } from "./Theme";
import { Chat } from "./Chat";
import { Motion } from "./Motion";

export function Shell({ s, every, children }: { s: Settings; every: Item[]; children: React.ReactNode }) {
  const work = every.filter((x) => x.type === "work"), svcs = every.filter((x) => x.type === "service"), b = s.business, l = s.look;
  return (
    <div id="top" className="pg"><a className="skip f b" href="#main">Skip to content</a>
      <Header links={s.header} email={b.email} title={l.megaTitle} text={l.megaText} handle={`~/${l.wordmark}`} total={work.length}
        services={svcs.map((x) => ({ name: x.data.name, tip: x.data.tip, art: x.data.art, path: x.path }))}
        cats={CATS.map((name) => ({ name, n: work.filter((x) => x.data.cat === name).length })).filter((c) => c.n)}
        sites={work.slice(0, 3).map((x) => ({ host: x.data.host, cat: x.data.cat, image: x.data.image, path: x.path }))} />
      <main id="main">{children}</main>
      <footer className="ft"><h2 className="ttl"><span className="fi">{l.footerTitle1} <Art k="blocks" className="bob" style={{ animationDelay: "-1s" }} /><Art k="bolt" className="bob" style={{ animationDelay: "-3s" }} /><Art k="ai" className="bob dk" style={{ animationDelay: "-5s" }} /></span><span>{l.footerTitle2}</span></h2>
        <a href={`mailto:${b.email}`} className="more f fm"><span>{b.email}</span><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden="true"><path d="M4 16L16 4M6 4h10v10" /></svg></a>
        <div className="fg"><div><A href="/" className="t m" style={{ fontSize: 20, fontWeight: 600 }}>~/{l.wordmark}</A><p className="mut" style={{ maxWidth: "24em", marginTop: 6 }}>{l.footerText}</p><Clock city={b.city} opens={b.opens} closes={b.closes} /></div>
          <nav aria-label="Pages"><h3>/pages</h3><ul>{s.footerPages.map((x) => <li key={x.label}><A className="t" href={x.href}>{x.label}</A></li>)}</ul></nav>
          <nav aria-label="Services"><h3>/services</h3><ul>{svcs.map((x) => <li key={x.id}><A className="t" href={x.path}>{x.data.name}</A></li>)}</ul></nav>
          <nav aria-label="Connect"><h3>/connect</h3><ul><li><a className="t" href={b.linkedin}>LinkedIn ↗</a></li><li><a className="t" href={`mailto:${b.email}`}>Email</a></li><li><a className="t" href={`https://wa.me/${b.whatsapp}`}>WhatsApp</a></li><li><a className="t" href={`tel:${b.phone.replace(/\s/g, "")}`}>{b.phone}</a></li></ul></nav></div>
        <div className="end"><span>© {new Date().getFullYear()} {l.copyright}</span><A className="t" href="/privacy/">privacy</A><A className="t" href="/sitemap/">sitemap</A><a className="t" href="#top">↑ back to top</a></div>
        {l.skyline && <div className="sky" aria-hidden="true" dangerouslySetInnerHTML={{ __html: SKYLINE }} />}
        <div className="wm" aria-hidden="true">{[...l.wordmark].map((c, i) => <span key={i}>{c}</span>)}</div></footer>
      {s.theme.motion !== "calm" && <Motion />}
      {s.chat.on && <Chat title={s.chat.title} hello={s.chat.hello} quick={s.chat.quick} person={b.person} opens={b.opens} closes={b.closes} />}
    </div>
  );
}
