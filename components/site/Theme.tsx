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

export function Clock() {
  const [t, set] = useState("--:--");
  useEffect(() => {
    const f = () => set(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }));
    f(); const i = setInterval(f, 15000); return () => clearInterval(i);
  }, []);
  return <b className="clk">{t}</b>;
}
