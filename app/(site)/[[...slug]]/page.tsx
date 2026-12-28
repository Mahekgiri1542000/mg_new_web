import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { allLive, findLive, findRedirect, getSettings } from "@/lib/content";
import { metaFor } from "@/lib/seo";
import { View } from "@/components/site/View";

type P = { params: Promise<{ slug?: string[] }> };
export const revalidate = 600; // scheduled posts appear within 10 minutes; saving in the admin refreshes at once

export async function generateStaticParams() {
  return (await allLive()).map((i) => ({ slug: i.path.split("/").filter(Boolean) }));
}
const pathFrom = async (p: P["params"]) => { try { return ((await p).slug ?? []).map(decodeURIComponent).join("/"); } catch { return "%"; } };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const i = await findLive(await pathFrom(params));
  if (!i) return { title: "Page not found | Mahek Giri", robots: { index: false } };
  return metaFor(i, await allLive(), await getSettings());
}
export default async function Page({ params }: P) {
  const path = await pathFrom(params), i = await findLive(path);
  if (!i) { const r = await findRedirect(`/${path}/`); if (r) permanentRedirect(r.target); notFound(); }
  return <View i={i} every={await allLive()} s={await getSettings()} />;
}
