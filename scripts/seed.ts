/** Fills an empty database. Existing content is never changed. */
import { readFileSync } from "node:fs";
import { all, one, run } from "../lib/db";
import { cleanBlocks, cleanFields } from "../lib/clean";
import { SEO_FIELDS, TYPES, type TypeKey } from "../lib/schema";
import { locations, pages, posts, services, work, type Seed } from "../seed/content";

const live = JSON.parse(readFileSync("seed/work-live.json", "utf8")) as Record<string, any>;
const META: Record<string, [string, string]> = JSON.parse(readFileSync("seed/page-meta.json", "utf8"));
let added = 0;
async function put(type: TypeKey, s: Seed, sort: number) {
  if (await one("SELECT id FROM content WHERE type=? AND slug=?", [type, s.slug])) return;
  const now = Date.now(), T = TYPES[type], m = type === "page" ? META[s.slug] : undefined;
  const data: any = cleanFields(T.fields, s.data);
  if (T.blocks) data.blocks = cleanBlocks(s.data.blocks);
  const seo = cleanFields(SEO_FIELDS, { ...(m ? { title: m[0], description: m[1] } : {}), ...s.seo });
  await run("INSERT INTO content(type,slug,title,status,sort,data,seo,published_at,created_at,updated_at) VALUES(?,?,?,'published',?,?,?,?,?,?)", [type, s.slug, s.title, sort, JSON.stringify(data), JSON.stringify(seo), now, now, now]);
  added++;
}
async function main() {
  if ((await all("SELECT id FROM content LIMIT 1")).length && !process.argv.includes("--missing")) { console.log("The database already has content, so nothing was changed. Add --missing to restore deleted starter content."); return; }
  for (const [type, list] of [["page", pages], ["service", services], ["location", locations], ["post", posts]] as [TypeKey, Seed[]][]) for (const [i, s] of list.entries()) await put(type, s, i);
  for (const [i, [host, slug, image, what, cat, client, place, title]] of work.entries()) {
    const l = live[slug], m: string[] = l?.meta ?? [], at = (k: string) => (m.indexOf(k) > 0 ? m[m.indexOf(k) + 1] : ""), desc = what || m[m.indexOf(host) + 1] || "";
    await put("work", { slug, title, seo: { title: l?.seoTitle, description: l?.seoDesc || desc, keyword: client }, data: { host, url: l ? `https://${host}/` : "https://yorksheetmetal.tempurl.host/home/", what: desc, cat, client, place, image: image && `/work/${image}.jpg`, alt: `Home page of ${host}`, clientName: at("client"), role: at("role"), stack: at("stack"), problem: l?.problem, steps: l?.steps } }, i);
  }
  for (const k of ["education", "consulting", "travel", "law", "fintech", "real-estate", "transport", "manufacturing", "health", "automotive", "home-services", "services"]) await run("INSERT OR IGNORE INTO redirects(source,target,created_at) VALUES(?,?,?)", [`/industry/${k}/`, "/work/", Date.now()]);
  console.log(`Added ${added} items.`);
}
main();
