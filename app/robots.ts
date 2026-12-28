import type { MetadataRoute } from "next";
import { getSettings } from "@/lib/content";
import { SITE } from "@/lib/seo";
export const dynamic = "force-dynamic";
const SEARCH = ["OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Perplexity-User", "Claude-SearchBot", "Claude-User"];
const TRAIN = ["GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended", "meta-externalagent", "CCBot"];
export default async function robots(): Promise<MetadataRoute.Robots> {
  const { seo } = await getSettings(), rule = (userAgent: string[], ok: boolean) => (ok ? { userAgent, allow: "/", disallow: "/admin/" } : { userAgent, disallow: "/" });
  return { rules: [{ userAgent: "*", allow: "/", disallow: "/admin/" }, rule(SEARCH, seo.aiSearch), rule(TRAIN, seo.aiTraining)], sitemap: `${SITE}/sitemap.xml` };
}
