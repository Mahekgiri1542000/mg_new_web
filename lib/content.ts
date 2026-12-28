import "server-only";
import { cache } from "react";
import { all, one, type Row } from "./db";
import { DEFAULTS, type Settings } from "./settings";
import { pathOf, type Block, type TypeKey } from "./schema";

export type Item = {
  id: number; type: TypeKey; slug: string; title: string; status: string; sort: number;
  data: Record<string, any> & { blocks?: Block[] }; seo: Record<string, any>;
  author_id: number | null; author?: string; published_at: number | null; created_at: number; updated_at: number; path: string;
};

export const parse = (r: Row): Item => ({ ...(r as any), data: JSON.parse(r.data), seo: JSON.parse(r.seo), path: pathOf(r.type, r.slug) });
const LIVE = "c.status='published' AND (c.published_at IS NULL OR c.published_at<=?)";
const FROM = "SELECT c.*, u.name author FROM content c LEFT JOIN users u ON u.id=c.author_id";

export const getSettings = cache(async (): Promise<Settings> => {
  const rows = await all<{ key: string; value: string }>("SELECT key,value FROM settings");
  const out: any = structuredClone(DEFAULTS);
  for (const r of rows) if (r.key in out) out[r.key] = Array.isArray(out[r.key]) ? JSON.parse(r.value) : { ...out[r.key], ...JSON.parse(r.value) };
  return out;
});

export const listLive = cache(async (type: TypeKey): Promise<Item[]> =>
  (await all(`${FROM} WHERE c.type=? AND ${LIVE} ORDER BY ${type === "post" ? "c.published_at DESC" : "c.sort, c.id"}`, [type, Date.now()])).map(parse));

export const allLive = cache(async (): Promise<Item[]> =>
  (await all(`${FROM} WHERE ${LIVE} ORDER BY c.type, c.sort, c.id`, [Date.now()])).map(parse));

export const findLive = cache(async (path: string): Promise<Item | null> => {
  const slug = path || "home";
  const tries: [TypeKey, string][] = [];
  for (const [type, pre] of [["topic", "blog/topic/"], ["post", "blog/"], ["service", "services/"], ["work", "work/"]] as const)
    if (slug.startsWith(pre)) tries.push([type, slug.slice(pre.length)]);
  tries.push(["page", slug], ["location", slug]);
  if (path === "home") return null; // the home page only lives at /
  for (const [type, s] of tries) {
    const r = await one(`${FROM} WHERE c.type=? AND c.slug=? AND ${LIVE}`, [type, s, Date.now()]);
    if (r) return parse(r);
  }
  return null;
});

export const findRedirect = (path: string) => one<{ target: string }>("SELECT target FROM redirects WHERE source=?", [path]);
export const getItem = async (id: number) => { const r = await one(`${FROM} WHERE c.id=?`, [id]); return r ? parse(r) : null; };
