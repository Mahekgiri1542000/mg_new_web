import { getSettings, listLive } from "@/lib/content";
import { SITE, abs } from "@/lib/seo";
export const dynamic = "force-dynamic";
const x = (s: string) => s.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`);
export async function GET() {
  const s = await getSettings(), posts = await listLive("post");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${x(s.business.name)}</title><link>${SITE}/blog/</link><description>${x(s.seo.description)}</description><atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>${posts.slice(0, 30).map((p) => `<item><title>${x(p.title)}</title><link>${abs(p.path)}</link><guid>${abs(p.path)}</guid><pubDate>${new Date(p.published_at ?? p.created_at).toUTCString()}</pubDate><description>${x(p.data.excerpt || "")}</description></item>`).join("")}</channel></rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
