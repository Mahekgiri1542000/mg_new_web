import { DomUtils, parseDocument } from "htmlparser2";
import { Art } from "./A";
import { Checklist, CodeBox } from "./Post";

type N = any;
const html = (n: N) => DomUtils.getOuterHTML(n), inner = (n: N) => DomUtils.getInnerHTML(n), text = (n: N) => DomUtils.textContent(n).trim();
const kids = (n: N): N[] => (n.children ?? []).filter((c: N) => c.type === "tag");
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "part";
/** True for a paragraph that holds nothing except one element of the given tag. */
const only = (n: N, tag: string) => n?.name === "p" && kids(n).length === 1 && kids(n)[0].name === tag && text(n) === text(kids(n)[0]);

export type Section = { id: string; title: string; nodes: N[] };
/** Splits an article at its headings, so the contents list and the page always agree. */
export function sectionsOf(source: string): { intro: N[]; sections: Section[] } {
  const intro: N[] = [], sections: Section[] = [], used = new Set(["short", "faq"]);
  for (const n of kids(parseDocument(source || ""))) {
    if (n.name === "h2") { let id = slug(text(n)); while (used.has(id)) id += "-2"; used.add(id); sections.push({ id, title: text(n), nodes: [] }); }
    else (sections.at(-1)?.nodes ?? intro).push(n);
  }
  return { intro, sections };
}

/** Draws editor content in the article style: steps, checklists, notes, code, tables and pictures. */
export function Body({ nodes }: { nodes: N[] }) {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i], next = nodes[i + 1], key = i;
    if (n.name === "ul" && n.attribs["data-type"] === "taskList") out.push(<Checklist key={key} items={kids(n).map(text)} />);
    else if (only(n, "strong") && next?.name === "pre") { out.push(<CodeBox key={key} title={text(n)} code={DomUtils.textContent(next)} />); i++; }
    else if (n.name === "pre") out.push(<CodeBox key={key} title="Code" code={DomUtils.textContent(n)} />);
    else if (n.name === "ol" && kids(n).every((li) => { const f = kids(li)[0]; return (f?.name === "p" ? kids(f)[0] : f)?.name === "strong"; }))
      out.push(<ol key={key} className="stl">{kids(n).map((li, k) => <li key={k} dangerouslySetInnerHTML={{ __html: inner(li).replace(/<\/?p>/g, "").replace(/<strong>/, "<b>").replace(/<\/strong>\s*/, "</b>") }} />)}</ol>);
    else if (n.name === "ul") out.push(<ul key={key} className="bl2" dangerouslySetInnerHTML={{ __html: inner(n) }} />);
    else if (n.name === "blockquote") out.push(<div key={key} className="nte"><Art k="bolt" /><div dangerouslySetInnerHTML={{ __html: inner(n) }} /></div>);
    else if (n.name === "table") out.push(<div key={key} className="tbw" tabIndex={0} role="region" aria-label="Table" dangerouslySetInnerHTML={{ __html: html(n).replace(/<th>/g, '<th scope="col">') }} />);
    else if (n.name === "img" || only(n, "img")) {
      const img = n.name === "img" ? n : kids(n)[0], cap = only(next, "em") ? text(next) : "";
      out.push(<figure key={key} className="fig"><img src={img.attribs.src} alt={img.attribs.alt ?? ""} loading="lazy" decoding="async" />{cap && <figcaption>{cap}</figcaption>}</figure>); if (cap) i++;
    } else out.push(<div key={key} className="tb1" dangerouslySetInnerHTML={{ __html: html(n) }} />);
  }
  return <>{out}</>;
}
