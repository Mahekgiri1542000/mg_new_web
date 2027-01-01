/**
 * Fills an empty database.
 *   --missing  adds starter items that do not exist yet
 *   --redesign one time, for the design of 30 December 2026: replaces the main pages (the old version stays under History) and adds the new items
 *   --update   updates starter items nobody has edited, and never brings back deleted ones
 *   --refresh  also updates starter items nobody has edited. Edited items are never changed.
 */
import { readFileSync } from "node:fs";
import { all, one, run } from "../lib/db";
import { cleanBlocks, cleanFields } from "../lib/clean";
import { SEO_FIELDS, TYPES, type TypeKey } from "../lib/schema";
import { posts, topics } from "../seed/blog";
import { DEFAULTS } from "../lib/settings";
import { DEFAULT_FORMS } from "../lib/forms";
import { cases, locations, pages, services, work, type Seed } from "../seed/content";

const live = JSON.parse(readFileSync("seed/work-live.json", "utf8")) as Record<string, any>;
/** The project pages as written in the design. */
const sheet = JSON.parse(readFileSync("seed/work-pages.json", "utf8")) as Record<string, any>;
const REDESIGN = process.argv.includes("--redesign"), UPDATE = process.argv.includes("--update"), REFRESH = UPDATE || REDESIGN || process.argv.includes("--refresh"), MISSING = (REFRESH && !UPDATE) || process.argv.includes("--missing"), START = Date.now();
/** These pages are made of new sections, so they are replaced even when someone edited them. */
const MAIN = ["home", "about", "contact", "work", "services", "blog", "locations"];
let added = 0, updated = 0, kept = 0;
/** Pages added after the launch. Each one is added once, so a page the owner deletes does not come back. */
const ADDED = ["location/in/rajkot/seo", "location/in/shopify-development", "location/in/ai-agents", "service/ai-agent-development", "service/n8n-automation", "service/ai-chatbot-development", "service/aeo", "service/geo", "work/guj-patolas-online-store"];
const firstTime = async (type: TypeKey, slug: string) => ADDED.includes(`${type}/${slug}`) && !(await one("SELECT key FROM settings WHERE key=?", [`added:${type}/${slug}`]));
async function put(type: TypeKey, s: Seed, sort: number) {
  const old = await one<any>("SELECT id,title,data,seo,published_at,created_at,updated_at FROM content WHERE type=? AND slug=?", [type, s.slug]);
  const force = REDESIGN && type === "page" && MAIN.includes(s.slug);
  if (old && !force && (!REFRESH || old.created_at !== old.updated_at)) { kept++; return; }
  if (!old && UPDATE && !(await firstTime(type, s.slug))) return;
  const now = type === "post" ? (REDESIGN && old?.published_at) || START - sort * 6e4 : Date.now(), T = TYPES[type];
  const data: any = cleanFields(T.fields, s.data);
  if (T.blocks) data.blocks = cleanBlocks((s.data.blocks ?? []).map((b: any, i: number) => ({ ...b, id: `s${i + 1}` })));
  const seo = cleanFields(SEO_FIELDS, { ...s.seo });
  if (old) {
    if (REDESIGN) await run("UPDATE content SET sort=? WHERE id=?", [sort, old.id]);
    if (old.title === s.title && old.data === JSON.stringify(data) && old.seo === JSON.stringify(seo)) return;
    if (REDESIGN) await run("INSERT INTO revisions(content_id,snapshot,user_name,created_at) VALUES(?,?,?,?)", [old.id, JSON.stringify({ title: old.title, slug: s.slug, data: JSON.parse(old.data), seo: JSON.parse(old.seo) }), "Before the new design", Date.now()]);
    await run("UPDATE content SET title=?,data=?,seo=?,published_at=?,created_at=?,updated_at=? WHERE id=?", [s.title, JSON.stringify(data), JSON.stringify(seo), now, now, now, old.id]);
    updated++; return;
  }
  await run("INSERT INTO content(type,slug,title,status,sort,data,seo,published_at,created_at,updated_at) VALUES(?,?,?,'published',?,?,?,?,?,?)", [type, s.slug, s.title, sort, JSON.stringify(data), JSON.stringify(seo), now, now, now]);
  added++;
}
/** Saved settings that still hold the old starting text move to the new text. Anything the owner wrote stays. */
const OLD: Record<string, Record<string, unknown>> = {
  business: { name: "Mahek Giri", role: "Senior WordPress Developer", about: "Mahekgiri Gosai (Mahek Giri) is a senior WordPress developer in Rajkot, Gujarat, India. The work covers custom WordPress sites, custom CMS, SaaS and AI-based solutions, plus SEO, Google Ads, Meta Ads and GoHighLevel automation." },
  look: { copyright: "Mahekgiri Gosai", authorNote: "Senior WordPress Developer in Rajkot, India, currently at Teqto Infotech. I've built custom WordPress sites since 2021, and I make the MG True Backup plugin." },
  seo: { titleEnd: " | Mahek Giri", description: "Freelance WordPress developer in Rajkot, India: custom themes, plugins, Figma-to-WordPress and Elementor sites for agencies in the USA, Canada & Australia." },
  chat: { quick: ["What services do you offer?", "How much does a website cost?", "How long does a website take?", "Can I talk to a person?"] },
};
const OLD_KINDS = ["Custom theme", "Plugin / integration", "Figma / PSD → WordPress", "Elementor / Divi", "Custom CMS", "SaaS-based solution", "AI-based solution", "Performance", "Technical SEO", "AEO / GEO", "GoHighLevel", "Google Ads", "Meta Ads", "Maintenance", "Something else"];
async function settings() {
  const rows = Object.fromEntries((await all<{ key: string; value: string }>("SELECT key,value FROM settings")).map((r) => [r.key, r.value])), same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const save = (k: string, v: unknown) => run("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", [k, JSON.stringify(v)]);
  if (Object.keys(rows).length) await save("before_redesign", rows);
  for (const [k, old] of Object.entries(OLD)) if (rows[k]) { const v = JSON.parse(rows[k]); for (const f of Object.keys(old)) if (same(v[f], old[f])) v[f] = (DEFAULTS as any)[k][f]; await save(k, v); }
  // The old menus used other labels and addresses. The copy above keeps them.
  await run("DELETE FROM settings WHERE key IN ('header','footerPages')");
  if (rows.forms) await save("forms", JSON.parse(rows.forms).filter((x: any) => x.id !== "ticket").map((x: any) => (x.id === "brief" ? { ...x, done: x.done === "Sent. I'll reply within 1 working day." ? DEFAULT_FORMS[0].done : x.done, fields: x.fields.map((y: any) => (y.id === "kind" && same(y.options, OLD_KINDS) ? { ...y, options: DEFAULT_FORMS.find((d) => d.id === "brief")!.fields.find((z) => z.id === "kind")!.options } : y)) } : x)));
}
async function main() {
  if ((await all("SELECT id FROM content LIMIT 1")).length && !MISSING && !UPDATE && !REDESIGN) { console.log("The database already has content, so nothing was changed. Add --missing to restore deleted starter content."); return; }
  for (const [type, list] of [["page", pages], ["service", services], ["location", locations], ["topic", topics], ["post", posts]] as [TypeKey, Seed[]][]) for (const [i, s] of list.entries()) await put(type, s, i);
  for (const [i, [host, slug, image, what, cat, client, place, title]] of work.entries()) {
    const l = live[slug], m: string[] = l?.meta ?? [], at = (k: string) => (m.indexOf(k) > 0 ? m[m.indexOf(k) + 1] : ""), desc = what || m[m.indexOf(host) + 1] || "";
    const { title: name, seoTitle, seoDesc, ...page } = sheet[slug] ?? {}; if (sheet[slug]) page.steps = [];
    await put("work", { slug, title: name || title, seo: { title: seoTitle || l?.seoTitle, description: seoDesc || l?.seoDesc || `${desc} Website by our founder.`, keyword: client }, data: { host, url: slug !== "york-chutes" ? `https://${host}/` : "https://yorksheetmetal.tempurl.host/home/", what: desc, cat, client, place, image: image && `/work/${image}.webp`, alt: `Home page of ${host}`, clientName: at("client"), role: at("role"), stack: at("stack"), problem: l?.problem, steps: l?.steps, ...page } }, i);
  }
  for (const [i, s] of cases.entries()) await put("work", s, work.length + i);
  if (REDESIGN) await settings();
  for (const k of ADDED) await run("INSERT OR IGNORE INTO settings(key,value) VALUES(?,?)", [`added:${k}`, JSON.stringify(true)]);
  await run("INSERT OR IGNORE INTO settings(key,value) VALUES('redesign',?)", [JSON.stringify("2026-12-30")]);
  for (const k of ["education", "consulting", "travel", "law", "fintech", "real-estate", "transport", "manufacturing", "health", "automotive", "home-services", "services"]) await run("INSERT OR IGNORE INTO redirects(source,target,created_at) VALUES(?,?,?)", [`/industry/${k}/`, "/work/", Date.now()]);
  console.log(`Added ${added}, updated ${updated}, left ${kept} as they were.`);
}
main();
