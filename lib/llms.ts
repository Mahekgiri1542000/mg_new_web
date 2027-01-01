import { allLive, getSettings, type Item } from "./content";
import { abs, descOf, faqsOf } from "./seo";
import { plain } from "./clean";

const GROUPS: [string, string][] = [["service", "Services"], ["location", "Locations"], ["page", "Pages"], ["work", "Client work"], ["topic", "Blog topics"], ["post", "Articles"]];
/** Plain-text guide to the site for AI tools (llmstxt.org format). */
export async function llms(full: boolean) {
  const [s, every] = [await getSettings(), (await allLive()).filter((i) => !i.seo.noindex)], b = s.business;
  const body = (i: Item) => [i.data.answer, i.data.what, i.data.html && plain(i.data.html), ...(i.data.problem ?? []), ...(i.data.steps ?? []), ...(i.data.parts ?? []).map((p: any) => `- ${p.h}: ${p.text}`), ...(i.data.blocks ?? []).filter((x) => !x.hidden).flatMap((x) => [x.title && !Array.isArray(x.title) ? `### ${x.title}` : "", x.intro, x.answer, x.text, ...(x.points ?? []).map((p: string) => `- ${p}`), ...(x.type === "story" ? x.steps : x.flows ?? []).map((f: any) => `- ${[f.year, f.h ?? f.name, f.text].filter(Boolean).join(": ")}`), x.html && plain(x.html), ...(x.facts ?? []).map((f: any) => `- ${f.k}: ${f.v}`), ...(x.type === "faq" ? [] : x.items ?? []).map((f: any) => `- ${[f.n, f.h ?? f.word ?? f.name, f.text ?? f.why, f.connects, f.control].filter(Boolean).join(": ")}`)]), ...faqsOf(i).map((f) => `Q: ${f.q}\nA: ${f.a}`)].filter(Boolean).join("\n\n");
  return [`# ${b.name}`, `> ${b.about}`, s.seo.llmsIntro, `- Person: ${b.person}, ${b.role}\n- Based in: ${b.city}, ${b.region}, India (UTC+5:30)\n- Serves: ${b.areas.join(", ")}\n- Hours: Monday to Friday, ${b.opens} to ${b.closes} IST\n- Email: ${b.email}\n- Phone and WhatsApp: ${b.phone}`,
    ...GROUPS.map(([t, name]) => { const l = every.filter((i) => i.type === t); return l.length ? `## ${name}\n\n` + l.map((i) => full ? `### ${i.title}\n\nURL: ${abs(i.path)}\n\n${body(i)}` : `- [${i.title}](${abs(i.path)}): ${descOf(i, s)}`).join(full ? "\n\n" : "\n") : ""; })].filter(Boolean).join("\n\n") + "\n";
}
