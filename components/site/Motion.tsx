"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** What rises into place while scrolling. Anything inside a toy, a slider or a form is left alone. */
const RISE = [".hd", "main .ttl", ".g4>*", ".steps>*", ".mos>*", ".plg>*", ".plf>*", ".cl>*", ".wy>*", ".th>*", ".qa>details", ".gr2>*", ".tl2>*", ".rel>*", ".sgr>*", ".apr>*", ".fx>*", ".tzb>*", ".ax", ".tc", ".edf", ".edv", ".vz", ".rt.sm", ".ans", ".flt", ".shc", ".ft .fm", ".fg>*"].join(",");
/** What gives way under a finger or the mouse. */
const PRESS = "a.f,a.b,button.f,button.b,button.o,a.o,.tab,.mi,.tile,.bk2,.chb,.chq button,.cha button,.tps button,.tg button,.bd2 button,.lc2 button,.flt a,.flt button,.plt button,.stp button,.sq,summary,.more";
const TILT = ".tile,.gr2>*>a,.rel a,.tcr,.shc", PULL = ".cta .b,.hire,.chb";
// A real spring: it passes its mark a little, then settles.
const SPRING = "linear(0,.009,.035 2.1%,.141 4.4%,.723 12.9%,.938 16.7%,1.017,1.077 20.5%,1.121,1.149 24.3%,1.159,1.163 27%,1.154,1.129 32.8%,1.051 39.6%,1.017 43.1%,.991,.977 51%,.974 53.8%,.975 57.1%,.997 69.8%,1.003 76.9%,1)";
const ease = () => (typeof CSS !== "undefined" && CSS.supports("transition-timing-function", "linear(0, 1)") ? SPRING : "cubic-bezier(.3,1.4,.5,1)");
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Motion() {
  const path = usePathname();

  // Sections rise as they come into view. The page is complete without this: only parts below the screen are ever hidden, and only once the script runs.
  useEffect(() => {
    if (still() || !("IntersectionObserver" in window)) return;
    const all = [...document.querySelectorAll<HTMLElement>(RISE)].filter((e) => e.offsetWidth > 0 && e.getBoundingClientRect().top > window.innerHeight * 0.98 && !e.closest(".toy,.sky,form"));
    const list = all.filter((e) => !all.some((x) => x !== e && x.contains(e)));
    const io = new IntersectionObserver((seen) => { let n = 0; for (const s of seen) if (s.isIntersecting || s.boundingClientRect.bottom < 0) show(s.target as HTMLElement, s.boundingClientRect.bottom < 0 ? -1 : n++); }, { rootMargin: "100000px 0px -7% 0px", threshold: 0.01 });
    const show = (e: HTMLElement, n: number) => {
      io.unobserve(e); if (!e.classList.contains("rv")) return; e.classList.remove("rv"); if (n < 0) return;
      e.animate([{ opacity: 0, translate: "0 44px" }, { opacity: 1, offset: 0.35 }, { opacity: 1, translate: "0 0" }], { duration: 900, delay: Math.min(n, 9) * 65, easing: ease(), fill: "backwards" });
    };
    for (const e of list) { e.classList.add("rv"); io.observe(e); }
    // Someone moving with the Tab key never lands on something they can't see.
    const focus = (ev: FocusEvent) => { const e = (ev.target as HTMLElement).closest?.<HTMLElement>(".rv"); if (e) show(e, -1); };
    document.addEventListener("focusin", focus);
    return () => { io.disconnect(); document.removeEventListener("focusin", focus); for (const e of list) e.classList.remove("rv"); };
  }, [path]);

  useEffect(() => {
    if (still()) return;
    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let held: { e: HTMLElement; a: Animation } | null = null, card: HTMLElement | null = null, near: HTMLElement | null = null, frame = 0;

    const down = (ev: PointerEvent) => {
      if (ev.button) return; const e = (ev.target as Element).closest?.<HTMLElement>(PRESS); if (!e || e.matches(":disabled,[aria-disabled=true]") || e.closest(".bx")) return;
      const r = e.getBoundingClientRect(), small = Math.min(r.width, r.height) < 120;
      held = { e, a: e.animate([{ scale: "1" }, { scale: small ? ".95" : ".985" }], { duration: 110, easing: "ease-out", fill: "forwards" }) };
      // The colour spreads from the exact point that was touched.
      const box = document.createElement("i"), dot = document.createElement("i"), size = 2 * Math.hypot(Math.max(ev.clientX - r.left, r.right - ev.clientX), Math.max(ev.clientY - r.top, r.bottom - ev.clientY));
      box.className = "rip"; box.setAttribute("aria-hidden", "true"); Object.assign(box.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, borderRadius: getComputedStyle(e).borderRadius, color: getComputedStyle(e).color });
      Object.assign(dot.style, { left: `${ev.clientX - r.left - size / 2}px`, top: `${ev.clientY - r.top - size / 2}px`, width: `${size}px`, height: `${size}px` });
      box.append(dot); document.body.append(box);
      dot.animate([{ scale: "0", opacity: 0.3 }, { scale: "1", opacity: 0 }], { duration: 620, easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" }).finished.finally(() => box.remove());
    };
    const up = () => { if (!held) return; const { e, a } = held; held = null; const from = getComputedStyle(e).scale; a.cancel(); e.animate([{ scale: from === "none" ? "1" : from }, { scale: "1" }], { duration: 650, easing: ease() }); };
    // A tiny tick on phones that support it, like a real button.
    const click = (ev: MouseEvent) => { if ((ev as PointerEvent).pointerType === "touch" && (ev.target as Element).closest?.(PRESS)) try { navigator.vibrate?.(8); } catch { /* not allowed */ } };

    const rest = (e: HTMLElement | null, back: Keyframe) => { if (!e) return; const cs = getComputedStyle(e), from: Keyframe = "rotate" in back ? { rotate: cs.rotate } : { translate: cs.translate }; e.style.removeProperty("rotate" in back ? "rotate" : "translate"); e.animate([from, back], { duration: 700, easing: ease() }); };
    const move = (ev: PointerEvent) => {
      if (ev.pointerType !== "mouse" || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0; const t = ev.target as Element, c = t.closest?.<HTMLElement>(TILT) ?? null, m = t.closest?.<HTMLElement>(PULL) ?? null;
        if (c !== card) { rest(card, { rotate: "none" }); card = c; } if (m !== near) { rest(near, { translate: "none" }); near = m; }
        if (c) { const r = c.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - 0.5, y = (ev.clientY - r.top) / r.height - 0.5, deg = Math.min(7, 1700 / Math.max(r.width, r.height, 240)) * Math.hypot(x, y) * 2; if (deg > 0.2) c.style.rotate = `${(-y).toFixed(3)} ${x.toFixed(3)} 0 ${Math.min(deg, 7).toFixed(2)}deg`; }
        if (m) { const r = m.getBoundingClientRect(); m.style.translate = `${((ev.clientX - r.left - r.width / 2) * 0.12).toFixed(1)}px ${((ev.clientY - r.top - r.height / 2) * 0.2).toFixed(1)}px`; }
      });
    };
    const out = () => { rest(card, { rotate: "none" }); rest(near, { translate: "none" }); card = near = null; };
    document.addEventListener("pointerdown", down); document.addEventListener("click", click); for (const k of ["pointerup", "pointercancel", "dragstart"]) document.addEventListener(k, up);
    if (mouse) { document.addEventListener("pointermove", move, { passive: true }); document.documentElement.addEventListener("mouseleave", out); }
    return () => { cancelAnimationFrame(frame); document.removeEventListener("pointerdown", down); document.removeEventListener("click", click); for (const k of ["pointerup", "pointercancel", "dragstart"]) document.removeEventListener(k, up); document.removeEventListener("pointermove", move); document.documentElement.removeEventListener("mouseleave", out); };
  }, []);
  return null;
}
