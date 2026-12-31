import { ImageResponse } from "next/og";
import { allLive, getSettings } from "@/lib/content";
import { cleanTheme, themeVars } from "@/lib/theme";
/** Automatic share picture for each published page. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id), i = (await allLive()).find((x) => x.id === id);
  if (!i) return new Response("Not found", { status: 404 });
  const s = await getSettings(), t = cleanTheme(s.theme), hv = t.accent, soft = themeVars(t).shared["--hk"];
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: t.ink, color: t.paper, padding: 64 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24, fontSize: 32 }}><svg width="80" height="68" viewBox="0 0 240 204"><circle cx="120" cy="35" r="35" fill={hv} /><path fill={t.paper} d="M0 204V16Q0 0 12 11L120 112L228 11Q240 0 240 16V204H174V152L128 193Q120 200 112 193L66 152V204Z" /></svg>{`~/${s.look.wordmark}`}</div>
      <div style={{ display: "flex", fontSize: i.title.length > 60 ? 64 : 84, lineHeight: 1.05, letterSpacing: -3 }}>{i.title}</div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, borderTop: `3px solid ${t.paper}`, paddingTop: 28 }}><span>{s.business.person}</span><span style={{ color: soft }}>{`${s.business.city}, India`}</span></div>
    </div>, { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=86400" } });
}
