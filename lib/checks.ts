import { plain } from "./clean-text";
import { HEROES } from "./schema";
export type Check = { ok: boolean; text: string };
/** Quick checks shown beside the editor. They are guidance, not a ranking score. */
export function seoChecks(x: { type: string; title: string; data: any; seo: any; titleEnd: string }): Check[] {
  const { data: d, seo } = x, blocks = (d.blocks ?? []).filter((b: any) => !b.hidden), title = seo.title || x.title + x.titleEnd, desc = seo.description || d.excerpt || d.answer || "";
  const hero = blocks.find((b: any) => HEROES.includes(b.type)), h1 = x.type === "page" ? (hero ? [hero.title, hero.before, ...(hero.type === "toyHero" ? hero.items.map((i: any) => i.word) : []), hero.after].filter(Boolean).join(" ") : "") : x.title;
  const raw = JSON.stringify([d, blocks]), text = plain([d.html, d.answer, d.what, ...(d.problem ?? []), ...(d.steps ?? []), ...(d.parts ?? []).flatMap((p: any) => [p.h, p.text]), ...blocks.flatMap((b: any) => [b.title, b.intro, b.answer, b.html, b.text, ...(b.points ?? []), ...(b.leftList ?? []), ...(b.rightList ?? []), ...[...(b.items ?? []), ...(b.type === "story" ? b.steps : []), ...(b.flows ?? []), ...(b.jobs ?? [])].flatMap((i: any) => [i.q, i.a, i.h, i.text, i.why, i.connects, i.control, i.draft, ...(i.points ?? [])])])].flat().filter(Boolean).join(" "));
  const words = text.split(" ").filter(Boolean).length, key = (seo.keyword || "").toLowerCase().trim(), has = (s: string) => key && key.split(/\s+/).filter((w: string) => w.length > 2).every((w: string) => s.toLowerCase().includes(w));
  const faq = (d.faq?.length ?? 0) > 0 || blocks.some((b: any) => b.type === "faq" && b.items?.length), answer = d.answer || blocks.find((b: any) => b.type === "answer")?.answer || hero?.intro || "", aw = answer ? answer.split(/\s+/).length : 0;
  const pics = [d.image && !d.alt, ...blocks.map((b: any) => b.image && !b.alt)].filter(Boolean).length + (raw.match(/<img(?![^>]*alt=\\"[^\\"])/g) ?? []).length;
  return [
    { ok: title.length >= 30 && title.length <= 62, text: `Search title is ${title.length} characters (aim for 30 to 60)` },
    { ok: desc.length >= 110 && desc.length <= 165, text: `Search description is ${desc.length} characters (aim for 120 to 160)` },
    { ok: !!h1, text: h1 ? "The page has one main heading" : "Add a ‘Start of page’ section so the page has a main heading" },
    ...(key ? [{ ok: !!has(title), text: "Main phrase is in the search title" }, { ok: !!has(h1 + " " + text.slice(0, 600)), text: "Main phrase appears near the top" }] : [{ ok: false, text: "Add a main search phrase to check against" }]),
    ...(x.type === "work" ? [] : [{ ok: aw >= 30 && aw <= 70, text: aw ? `Direct answer is ${aw} words (aim for 40 to 60)` : "Add a direct answer for AI and featured snippets" }, { ok: faq, text: faq ? "Has questions and answers" : "Add a few real customer questions" }]),
    { ok: words >= 250, text: `${words} words on the page${words < 250 ? ", which may be thin" : ""}` },
    ...(x.type === "work" ? [] : [/href(=\\"|":")\/(?!\/)/.test(raw) ? { ok: true, text: "Links to another page on the site" } : { ok: false, text: "Add a link to another page on the site" }]),
    { ok: !pics, text: pics ? `${pics} picture${pics > 1 ? "s need" : " needs"} a description` : "Pictures have descriptions" },
    ...(seo.noindex ? [{ ok: false, text: "This page is hidden from search engines" }] : []),
  ];
}
