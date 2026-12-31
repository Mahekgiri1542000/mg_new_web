import type { Settings } from "@/lib/settings";
import { A, Arr, Mark, Word } from "./A";
import { Header } from "./Header";
import { SKYLINE } from "./skyline";
import { Clock } from "./Theme";
import { Chat } from "./Chat";
import { Motion } from "./Motion";

export function Shell({ s, children }: { s: Settings; children: React.ReactNode }) {
  const b = s.business, l = s.look, cta = { label: l.ctaLabel, href: l.ctaHref || "/contact/" };
  return (
    <div id="top" className="pg"><a className="skip btn" href="#main">Skip to content</a>
      <Header links={s.header} services={s.menuServices} work={s.menuWork} text={s.menuText} word={l.wordmark} cta={cta} />
      <main id="main">{children}</main>
      <footer className="fx">
        <div className="fx-cta"><h2>{l.footerTitle}</h2><div><p>{l.footerNote}</p><A className="btn" href={cta.href}>{cta.label} <Arr /></A></div></div>
        <div className="fx-g"><div><A className="hx-logo" href="/" aria-label={`${l.wordmark}, home`}><Mark /><Word>{l.wordmark}</Word></A><p>{l.footerAbout}</p><Clock city={b.city} /></div>
          <nav aria-label="Services"><h3>Services</h3><ul>{s.footerServices.map((x) => <li key={x.label}><A href={x.href}>{x.label}</A></li>)}</ul></nav>
          <nav aria-label="Agency"><h3>Agency</h3><ul>{s.footerPages.map((x) => <li key={x.label}><A href={x.href}>{x.label}</A></li>)}</ul></nav>
          <div><h3>Talk to us</h3><ul><li><a href={`mailto:${b.email}`}>{b.email}</a></li>{b.whatsapp && <li><a href={`https://wa.me/${b.whatsapp}`}>WhatsApp</a></li>}{b.phone && <li><a href={`tel:${b.phone.replace(/\s/g, "")}`}>{b.phone}</a></li>}{b.linkedin && <li><a href={b.linkedin}>LinkedIn</a></li>}</ul></div></div>
        {l.skyline && <div className="sky" aria-hidden="true" dangerouslySetInnerHTML={{ __html: SKYLINE }} />}
        <div className="fx-wm" aria-hidden="true">{[...l.wordmark].map((c, i) => <span key={i}>{c}</span>)}</div>
        <div className="fx-e"><span>© {new Date().getFullYear()} {l.copyright}</span><span>{b.city}, {b.region}, India</span><A href="/privacy/">Privacy</A><A href="/sitemap/">Sitemap</A><a href="#top">Back to top</a></div>
      </footer>
      {s.theme.motion !== "calm" && <Motion />}
      {s.chat.on && <Chat title={s.chat.title} hello={s.chat.hello} quick={s.chat.quick} person={b.person} opens={b.opens} closes={b.closes} />}
    </div>
  );
}
