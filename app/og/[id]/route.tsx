import { ImageResponse } from "next/og";
import { allLive, getSettings } from "@/lib/content";
import { HUES } from "@/lib/settings";
/** Automatic share picture for each published page. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id), i = (await allLive()).find((x) => x.id === id);
  if (!i) return new Response("Not found", { status: 404 });
  const s = await getSettings(), hv = (HUES[s.look.accent] ?? HUES.Orange).hv;
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#000", color: "#fff", padding: 64 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24, fontSize: 32 }}><svg width="96" height="64" viewBox="0 0 300 200"><path fill="#fff" d="M0 200V0L100 120L200 0V144H244V88H300V200H144V124L100 176L56 124V200Z" /><path fill={hv} d="M200 0H300V56H200Z" /></svg>{`~/${s.look.wordmark}`}</div>
      <div style={{ display: "flex", fontSize: i.title.length > 60 ? 64 : 84, lineHeight: 1.05, letterSpacing: -3 }}>{i.title}</div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, borderTop: "3px solid #fff", paddingTop: 28 }}><span>{s.business.person}</span><span style={{ color: hv }}>{`${s.business.city}, India`}</span></div>
    </div>, { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=86400" } });
}
