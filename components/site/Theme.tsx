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
  return <button type="button" className="hx-ic" aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} onClick={flip}><svg width="22" height="22" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M10 2.500a7.500 7.500 0 0 1 0 15z" fill="currentColor" /></svg></button>;
}

/** Live time in Rajkot, under the logo in the footer. */
export function Clock({ city }: { city: string }) {
  const [now, set] = useState("");
  useEffect(() => { const f = () => set(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" })); f(); const i = setInterval(f, 5000); return () => clearInterval(i); }, []);
  return <p className="fx-ck" role="timer" aria-live="off">{now || "--:--"} in {city}</p>;
}
