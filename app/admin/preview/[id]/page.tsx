import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { allLive, getItem, getSettings } from "@/lib/content";
import { Shell } from "@/components/site/Shell";
import { View } from "@/components/site/View";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireUser("write"), i = await getItem(Number((await params).id) || 0);
  if (!i || (u.role === "author" && (i.type !== "post" || i.author_id !== u.id))) notFound();
  const [s, every] = [await getSettings(), await allLive()];
  return <><p className="pvb">Preview of the last saved version. Only signed-in people can see this.</p><Shell s={s} every={every}><View i={i} every={every} s={s} /></Shell></>;
}
