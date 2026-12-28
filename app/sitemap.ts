import type { MetadataRoute } from "next";
import { allLive } from "@/lib/content";
import { abs, versions } from "@/lib/seo";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const every = await allLive();
  return every.filter((i) => !i.seo.noindex && !i.seo.canonical).map((i) => ({ url: abs(i.path), lastModified: new Date(i.updated_at), alternates: { languages: versions(i, every) }, images: i.data.image ? [abs(i.data.image)] : undefined }));
}
