"use client";
import { useEffect, useState } from "react";
import { A, Arrow, Art } from "./A";

export type Place = { key: string; name: string; path: string; tz: string; line: string; cities: { name: string; path: string }[]; services: { name: string; tip: string; art: string; path: string; local: boolean }[] };
const part = (d: Date, tz: string) => { const p: Record<string, number> = {}; new Intl.DateTimeFormat("en-GB", { timeZone: tz, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(d).forEach((x) => { p[x.type] = +x.value; }); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) / 6e4; };
const hm = (m: number) => { m = ((m % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };
const mins = (v: string, or: number) => { const m = /^(\d{1,2}):(\d{2})$/.exec(v); return m ? +m[1] * 60 + +m[2] : or; };

/** Every service in every place, with live local time and shared working hours. */
export function Places({ places, opens, closes }: { places: Place[]; opens: string; closes: string }) {
  const [on, set] = useState(0), [now, setNow] = useState<Date | null>(null), o = mins(opens, 600), c = mins(closes, 1140);
  useEffect(() => { const f = () => setNow(new Date()); f(); const i = setInterval(f, 10000); return () => clearInterval(i); }, []);
  // Starts on the visitor's own country when it is in the list.
  useEffect(() => { try { const z = Intl.DateTimeFormat().resolvedOptions().timeZone, g = /^(Asia\/(Kolkata|Calcutta))$/.test(z) ? "IN" : /^Europe\/London$/.test(z) ? "GB" : /^Australia\//.test(z) ? "AU" : /^Asia\/Dubai$/.test(z) ? "AE" : /^America\/(Toronto|Vancouver|Montreal|Winnipeg|Edmonton|Halifax|Regina|St_Johns)$/.test(z) ? "CA" : /^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Detroit|Anchorage)$|^Pacific\/Honolulu$/.test(z) ? "US" : ""; const n = places.findIndex((p) => p.key === g); if (n > 0) set(n); } catch { /* keep the first */ } }, [places]);
  const time = (tz: string) => {
    if (!now || !tz) return null;
    const ist = part(now, "Asia/Kolkata"), off = part(now, tz) - ist, s = o + off, e = c + off;
    let shared = 0; for (const k of [-1440, 0, 1440]) shared += Math.max(0, Math.min(e, 1080 + k) - Math.max(s, 540 + k));
    return { here: hm(ist + off), mine: `${hm(s)} to ${hm(e)}`, shared: Math.round(shared / 30) / 2 };
  };
  return (
    <div className="plx"><div className="plt" role="group" aria-label="Choose a place">
      {places.map((p, i) => <button key={p.key} type="button" aria-pressed={i === on} aria-controls={`pl-${p.key}`} onClick={() => set(i)}><b>{p.name}</b><span className="m">{time(p.tz)?.here ?? (p.tz ? "" : "any time")}</span></button>)}
    </div>
      {places.map((p, i) => { const t = time(p.tz); return (
        <div key={p.key} id={`pl-${p.key}`} className="plp inv" hidden={i !== on}>
          <div className="plh"><div><h3>{p.name}</h3><p>{p.line}</p></div>
            <dl>{p.tz && <><div><dt>local time</dt><dd>{t?.here ?? "--:--"}</dd></div><div><dt>my day there</dt><dd>{t?.mine ?? "--:--"}</dd></div><div><dt>shared office hours</dt><dd>{t ? (t.shared ? `${t.shared} a day` : "By email, or an early call") : "--"}</dd></div></>}</dl></div>
          <ul className="plg2">{p.services.map((s, k) => <li key={s.name} style={{ "--k": k } as React.CSSProperties}><A href={s.path} className="o"><Art k={s.art} /><span><b>{s.name}</b><i>{s.tip}</i>{s.local && <em>local page</em>}</span></A></li>)}</ul>
          <div className="plb">{p.cities.length > 0 && <p><span>In person in</span> {p.cities.map((x) => <A key={x.path} href={x.path} className="t">{x.name}</A>)}</p>}
            <div className="cta">{p.path && <A href={p.path} className="o b ln">More for {p.name}</A>}<A href="/contact/" className="f b">Start a project<Arrow s={22} /></A></div></div>
        </div>); })}
    </div>
  );
}
