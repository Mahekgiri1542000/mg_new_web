"use client";
import { useEffect, useState } from "react";

export function ThemeButton() {
  const [dark, set] = useState(true);
  useEffect(() => set(!document.documentElement.classList.contains("light")), []);
  const flip = () => {
    const d = !dark, c = document.documentElement.classList;
    c.toggle("dark", d); c.toggle("light", !d);
    try { localStorage.setItem("mg-theme", d ? "dark" : "light"); } catch { /* private window */ }
    set(d);
  };
  return (
    <button type="button" className="sq o" aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} onClick={flip}>
      <svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5a8.5 8.5 0 1 0 0 17z" fill="currentColor" /><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
    </button>
  );
}

/** Live time in Rajkot, whether I am at work, and the visitor's own time when it differs. */
export function Clock({ city, opens, closes }: { city: string; opens: string; closes: string }) {
  const [now, set] = useState<Date | null>(null);
  useEffect(() => { const f = () => set(new Date()); f(); const i = setInterval(f, 1000); return () => clearInterval(i); }, []);
  const show = (tz?: string, sec?: boolean) => now!.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", ...(sec ? { second: "2-digit" } : {}), timeZone: tz });
  const ist = now && show("Asia/Kolkata", true), day = now?.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" }) ?? "";
  const pad = (v: string) => v.padStart(5, "0"), hm = ist?.slice(0, 5) ?? "", open = !!ist && !/^S(at|un)/.test(day) && hm >= pad(opens) && hm < pad(closes), away = now && show() !== hm;
  return (
    <div className="clkb"><p className="m">Right now in {city}</p><p className="clk" role="timer" aria-live="off"><span>{hm || "--:--"}</span><small>{ist ? ist.slice(5) : ":--"}</small></p>
      <p>{day || "\u00a0"}</p><p className="clo" data-open={open}><i />{!now ? "\u00a0" : open ? `At my desk until ${closes}` : `Away now. Back ${opens}, Monday to Friday`}</p>{away && <p className="mut">Your time: {show()}</p>}</div>
  );
}
