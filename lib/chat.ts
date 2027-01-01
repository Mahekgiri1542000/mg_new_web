import "server-only";
import { allLive, getSettings, type Item } from "./content";
import { faqsOf } from "./seo";
import { plain } from "./clean";

/** Answers come only from what is written on the site, so the helper can't make anything up. */
export type Answer = { text: string; links: { label: string; href: string }[]; ask: string[]; leave: boolean };
type Entry = { q: string; a: string; label: string; href: string; w: number; words: Set<string>; title: Set<string> };

const STOP = new Set("a an the and or but if of to in on at by for from with as is are was were be been do does did can could will would should i im me my mine we our you your u ur it its this that these those there here have has had get got what which who how when where why any some much many please pls hi hello hey tell know want need like about just so also not no yes ok okay mahek mahekgiri site website websites web use using make made good best give show see offer offers provide provides handle service services available".split(" "));
// Different words people use for the same thing.
const SAME: Record<string, string> = Object.fromEntries(Object.entries({
  price: "cost costs prices pricing charge charges rate rates fee fees quote quotation budget rupees inr usd dollars expensive cheap paisa kitna",
  time: "long days weeks week timeline deadline fast quickly duration delivery deliver", redesign: "revamp rebuild refresh", speed: "slow faster performance pagespeed vitals",
  shop: "store ecommerce woocommerce woo selling products", support: "maintenance maintain update updates care", ads: "advert adverts advertising campaign campaigns ppc",
  ghl: "gohighlevel highlevel crm", ranking: "rank ranks rankings google", design: "figma psd designs", hack: "hacked malware virus security", backup: "backups restore asb",
}).flatMap(([k, v]) => v.split(" ").map((x) => [x, k])));
const stem = (w: string) => (w.length > 4 ? w.replace(/(ies)$/, "y").replace(/(ing|ed|es|s)$/, "") : w.length > 3 ? w.replace(/s$/, "") : w);
export const wordsOf = (s: string) => s.toLowerCase().replace(/['’]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(" ").filter((w) => w && !STOP.has(w)).map((w) => stem(SAME[w] ?? w));

const COMMON = new Set(wordsOf("seo wordpress website developer developers development service services business businesses freelance in for local"));
function library(every: Item[], own: { q: string; a: string }[]): Entry[] {
  const e = (q: string, a: string, label: string, href: string, w: number): Entry => ({ q, a, label, href, w, words: new Set(wordsOf(`${q} ${a}`)), title: new Set(wordsOf(q)) });
  const list = own.filter((x) => x.q && x.a).map((x) => e(x.q, x.a, "", "", 1.6));
  for (const i of every) {
    if (i.seo.noindex) continue;
    const name = i.data.name || i.title;
    for (const f of faqsOf(i)) list.push(e(f.q, plain(f.a), name, i.path, i.type === "service" ? 1.15 : i.type === "page" ? 1.1 : i.type === "post" ? 0.8 : 0.9));
    if (i.type === "service" && i.data.answer) list.push(e(name, i.data.answer, name, i.path, 1.25));
    if (i.type === "location" && i.data.answer) list.push(e(i.title, i.data.answer, i.title, i.path, 0.85));
    if (i.type === "post" && i.data.answer) list.push(e(i.title, i.data.answer, "Read the guide", i.path, 0.85));
    if (i.type === "work") list.push(e(`${i.data.host ?? ""} ${i.title}`, `${i.data.what || i.title}`, "See the case study", i.path, 0.7));
  }
  return list;
}
const short = (s: string) => { const t = s.replace(/\s+/g, " ").trim(); if (t.length <= 420) return t; const c = t.slice(0, 420); return c.slice(0, Math.max(c.lastIndexOf(". ") + 1, 200)); };

export async function answerFor(text: string): Promise<Answer> {
  const [s, every] = [await getSettings(), await allLive()], b = s.business, t = ` ${text.toLowerCase().replace(/[^\p{L}\p{N}+@ ]+/gu, " ").replace(/\s+/g, " ").trim()} `, is = (r: RegExp) => r.test(t), n = t.trim().split(" ").length;
  const contact = { label: "Send the project brief", href: "/contact/" }, wa = { label: "WhatsApp", href: `https://wa.me/${b.whatsapp}` }, mail = { label: b.email, href: `mailto:${b.email}` }, ask = s.chat.quick;
  const own = s.chat.answers;
  // The owner's own answers win when the question is nearly the same.
  const mine = own.find((x) => { const k = wordsOf(x.q), v = new Set(wordsOf(text)); return k.length > 0 && k.every((w) => v.has(w)); });
  if (mine) return { text: mine.a, links: [], ask: [], leave: false };
  if (n <= 4 && is(/ (hi|hii+|hello|hey|namaste|good (morning|afternoon|evening)) /)) return { text: `Hello! I'm the automatic helper on this site. Ask me about services, prices, timing or past work.`, links: [], ask, leave: false };
  if (n <= 6 && is(/ (thanks|thank you|thx|great|perfect) /)) return { text: "You're welcome. Anything else?", links: [], ask: [], leave: false };
  if (is(/ (human|real person|live agent|(talk|speak|chat) (to|with)|call me|callback|call back|leave a message) /)) return { text: `${b.person} replies in person, ${b.opens} to ${b.closes} India time, Monday to Friday. Leave a message here and it goes straight to them.`, links: [wa], ask: [], leave: true };
  if (is(/ (are you|r u) (a |an )?(bot|ai|robot|real)|who are you/)) return { text: `I'm an automatic helper. I answer from what is written on this website. For anything else I can pass a message to ${b.person}.`, links: [], ask, leave: false };
  if (is(/ (your|mahek|mahekgiri|the) (phone|number|mobile|whatsapp|email|e mail|contact|linkedin) | (contact|phone|whatsapp|mobile) (details|number|info) |how (can|do|to) (i |we )?(contact|reach|call|email|message) | (contact|reach|call|email) (you|mahek|him|them) /) || (n <= 2 && is(/ (contact|phone|whatsapp|email|number) /))) return { text: `Email ${b.email}, or call or WhatsApp ${b.phone}. Hours are ${b.opens} to ${b.closes} India time, Monday to Friday.`, links: [wa, mail, contact], ask: [], leave: true };
  if (is(/ (working|office|business|opening|your) hours |are you (open|online|available|free) |when are you | (timezone|time zone) /)) return { text: `${b.person} works ${b.opens} to ${b.closes} India time, Monday to Friday. You can leave a message any time.`, links: [contact], ask: [], leave: true };
  if (is(/ (where|located|location|address|based) /) && is(/ (you|your|mahek|office|based) /)) return { text: `${b.person} is based in ${b.city}, ${b.region}, India, and works with clients anywhere.`, links: [{ label: "See all locations", href: "/locations/" }], ask: [], leave: false };
  if (is(/ (what|which|all|list|your) (are |of )?(the |your )?services? | what (do|can|does) (you|he|they|mahek) (do|offer|build|provide) $/) || (n === 1 && is(/ services? /))) { const v = every.filter((x) => x.type === "service"); return { text: `The services are: ${v.map((x) => x.data.name).join(", ")}.`, links: [{ label: "See all services", href: "/services/" }], ask, leave: false }; }
  if (is(/ (portfolio|past (work|projects?|clients?)|previous (work|projects?|clients?)|case stud(y|ies)|your (work|projects?|clients?)|work samples?|examples of (your|work)) /)) return { text: `There are ${every.filter((x) => x.type === "work" && !x.data.story).length} websites to look at, plus longer case studies: a custom online store and a GoHighLevel automation you can try yourself.`, links: [{ label: "See the work", href: "/work/" }], ask: [], leave: false };

  const lib = library(every, own), q = [...new Set(wordsOf(text))], has = (...w: string[]) => w.some((x) => q.includes(stem(x)));
  // Common questions go straight to the right answer on the site. When that answer was removed, the search below takes over.
  const from = (match: RegExp, links = [contact]): Answer | null => { const e = lib.find((x) => match.test(x.q)); return e ? { text: short(e.a), links: e.href && !links.length ? [{ label: e.label, href: e.href }] : links, ask: [], leave: false } : null; };
  if (is(/ (ai|chat ?bot|assistant) /) && is(/ (chat ?bot|chat|assistant|bot) /)) { const e = every.find((x) => x.type === "service" && x.slug === "ai-solutions"); if (e && n < 14 && !has("price")) return { text: short(e.data.answer), links: [{ label: e.data.name, href: e.path }], ask: ["What does the first project look like?"], leave: false }; }
  const service = (slug: string): Answer | null => { const e = every.find((x) => x.type === "service" && x.slug === slug); return e ? { text: short(e.data.answer), links: [{ label: e.data.name, href: e.path }, contact], ask: ["How do you price a project?"], leave: false } : null; };
  const special = has("ads", "seo", "ghl", "ai", "saas", "staging", "backup", "hosting", "domain");
  const direct =
    has("price") && !special ? from(/^How much does a WordPress website cost/i)
    : has("price") && has("ads") ? from(/^Is the ad budget included/i)
    : has("price") && has("ai") ? from(/^What does it cost to run/i)
    : has("price") && !has("ads", "ai", "staging", "backup") ? { text: "The price depends on the scope. Fixed projects are split into milestones, and ongoing work is hourly or a monthly retainer. You see the price in writing before any work starts.", links: [contact], ask: ["How do payments work?"], leave: false }
    : is(/ who (is|are) (you|mahek|mahekgiri|he|they|this) /) ? from(/^Who is behind (it|this)/i, [])
    : is(/ (privacy|gdpr) | (my|our) (data|details|information) /) ? { text: "Your chat questions are not stored. If you leave a message, your details are used only to reply to you.", links: [{ label: "Read the privacy page", href: "/privacy/" }], ask: [], leave: false }
    : is(/ true backup /) ? { text: "MG True Backup is our own free WordPress plugin for backup, restore, migration and staging.", links: [{ label: "See it on WordPress.org", href: "https://wordpress.org/plugins/mg-true-backup/" }], ask: [], leave: false }
    : is(/ plugins? /) && is(/ (custom|develop|development|build|make|create|need|write) /) ? service("wordpress-development")
    : has("time") && !special && !is(/ (support|update|reply|respond) /) && is(/ (site|website|project|build|theme|store|shop|launch|take|you) /) && !is(/ (time ?zone|full time|part time|hire) /) ? { text: "It depends on the design and features. Send the brief with the date you'd like to launch, and you'll get a written scope and fixed price before any work starts.", links: [contact], ask: [], leave: false }
    : has("payment", "pay", "invoice", "milestone", "upi", "paypal") && !has("shop", "gateway") ? from(/^How do payments work/i)
    : is(/ (nda|confidential) /) ? from(/^Do you work with design agencies/i)
    : has("shop") && !special && is(/ (build|make|create|need|want|do you|can you) /) && !is(/ (app|script|scripts|theme|migrate|move|connect|existing) /) ? { text: "Yes. We build Shopify stores, custom themes and apps, and WooCommerce stores on WordPress. Stores in India can take UPI, cards and net banking through an Indian payment gateway.", links: [{ label: "See Shopify", href: "/services/shopify/" }, contact], ask: ["Shopify or WooCommerce?"], leave: false }
    : is(/ (n8n|zapier|make com) /) ? { text: "Yes. We build n8n flows that connect your forms, email, CRM and store, with AI steps and a human approval where you want one.", links: [{ label: "See example flows", href: "/services/ai-solutions/#flows" }, contact], ask: ["What is an AI agent?"], leave: false }
    : has("support") && !special ? { text: "We look after sites with tested updates, backups, speed fixes and small changes every month.", links: [{ label: "See care, speed and backups", href: "/services/#care" }, contact], ask: [], leave: false }
    : is(/ (edit|change|update|manage) .*(myself|themselves|ourselves|my team|own|client) | (clients?|team) (can )?(edit|update|change) /) ? from(/^Can my team edit/i, [])
    : has("backup") ? (() => { const x = from(/^Do I need FTP/i, []); return x && { ...x, text: x.text.replace(/^No\. /, "") }; })()
    : is(/ (own|owns|ownership) /) && has("domain", "hosting") ? from(/^Who owns the domain/i, [])
    : null;
  if (direct) return direct;
  const idf = (w: string) => Math.log(1 + lib.length / (1 + lib.filter((e) => e.words.has(w)).length)), all = q.reduce((x, w) => x + idf(w), 0) || 1;
  const typed = new Set(q), place = (e: Entry) => !/^\/(us|uk|in|au|ca|ae|locations)\//.test(e.href) || [...new Set(wordsOf(e.label))].some((w) => typed.has(w) && !COMMON.has(w));
  const best = lib.map((e) => {
    const inTitle = q.filter((w) => e.title.has(w)).reduce((x, w) => x + idf(w), 0), inText = q.filter((w) => !e.title.has(w) && e.words.has(w)).reduce((x, w) => x + idf(w), 0);
    return { e, cover: (inTitle + inText * 0.45) / all, score: ((inTitle + inText * 0.45) / all) * e.w * (place(e) ? 1 : 0.4) * (0.75 + 0.25 * (inTitle / (inTitle + [...e.title].filter((w) => !q.includes(w)).length * 0.6 + 0.01))) };
  }).sort((x, y) => y.score - x.score);
  const top = best[0];
  // "Can you build me a site?" has no useful word left to search for.
  if (top && (top.cover < 0.5 || top.e.href.startsWith("/work/")) && is(/ (build|make|create|develop|design|redesign|need|want) .*(site|website|web page|landing page|blog) /)) { const x = service("wordpress-development"); if (x) return x; }
  if (q.length && top && top.cover >= 0.5) return { text: short(top.e.a), links: top.e.href ? [{ label: top.e.label.length > 44 ? "Read more" : top.e.label, href: top.e.href }] : [], ask: [...new Set(best.slice(1, 8).filter((x) => x.cover >= 0.45 && x.e.q.includes("?") && x.e.q !== top.e.q && x.e.q.length < 80).map((x) => x.e.q))].slice(0, 2), leave: false };
  return { text: `I don't have a sure answer to that, and I'd rather not guess. Leave a message and ${b.person} will reply.`, links: [wa], ask: [], leave: true };
}
