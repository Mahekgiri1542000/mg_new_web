"use client";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Result } from "@/app/admin/actions";

/** Runs an action, shows its message and refreshes the page data. */
export function useAct() {
  const [busy, start] = useTransition(), [msg, setMsg] = useState<{ ok: boolean; note: string } | null>(null), router = useRouter();
  const act = (fn: () => Promise<Result>, then?: (r: Result) => void) => start(async () => {
    try { const r = await fn(); setMsg(r.note ? { ok: r.ok, note: r.note } : null); if (r.ok) { then?.(r); router.refresh(); } else then && !r.ok && r.needCode && then(r); }
    catch { setMsg({ ok: false, note: "The server didn't answer. Check your connection and try again." }); }
  });
  return { busy, msg, setMsg, act };
}
export const Note = ({ m }: { m: { ok: boolean; note: string } | null }) => m ? <p className={`ntc ${m.ok ? "ok" : "bad"}`} role={m.ok ? "status" : "alert"}>{m.note}</p> : <span role="status" />;

/** Two-click delete, so nothing disappears by accident. */
export function Sure({ label, ask, onYes, busy }: { label: string; ask: string; onYes: () => void; busy?: boolean }) {
  const [on, set] = useState(false);
  useEffect(() => { if (on) { const t = setTimeout(() => set(false), 5000); return () => clearTimeout(t); } }, [on]);
  return <button type="button" className={`ab1 ${on ? "warn" : ""}`} disabled={busy} onClick={() => { if (on) { set(false); onYes(); } else set(true); }}>{on ? ask : label}</button>;
}
export function Secret({ value, email }: { value: string; email: string }) {
  const [c, set] = useState(false);
  return <div className="secret"><p><b>Temporary password for {email}</b><br />Shown once. Send it privately. They choose their own at first sign-in.</p><code>{value}</code><button type="button" className="ab1" onClick={() => navigator.clipboard.writeText(value).then(() => set(true))}>{c ? "Copied" : "Copy"}</button></div>;
}
export const when = (t?: number | null) => t ? new Date(t).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }) : "";
