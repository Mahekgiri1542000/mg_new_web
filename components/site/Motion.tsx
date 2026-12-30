"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

const KINDS: [string, string][] = [[".h2,.fx-cta h2", "up"], [".im,.pf .bn,.cv2,.csi", "wipe"], [".card,.cw a,.tg button,.rs a", "pop"], [".fx-wm span", "rise"], [".hd .lead,.ls li,.fq details,.fx0 div", "side"], [".rw li,.st4 li,.ch3 li,.sf li,.nm>div,.cfx>div,.bgl li,.stt li,.rd0 li,.tbx li,.fl-n li,.wk .cp,.pgr h3,.ix li,.pls button,.ntx>div,.pk,.agw,.sim", "up"]];

/** Entrances, the reading line under the header, tilt and parallax from the design. Nothing is hidden unless this runs. */
export function Motion() {
  const path = usePathname();
  useEffect(() => {
    const root = document.getElementById("top"), calm = window.matchMedia("(prefers-reduced-motion: reduce)"); if (!root) return;
    let busy = false, armed = false, tl: HTMLElement | null = null; const timers = new Set<ReturnType<typeof setTimeout>>();
    // The tall margin above also catches parts that a fast jump to the bottom skipped.
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const el = e.target as HTMLElement; io.unobserve(el); el.dataset.rv = "1"; const t = setTimeout(() => { timers.delete(t); clear(el); }, 1700); timers.add(t); }), { rootMargin: "100000px 0px -7% 0px" });
    const clear = (el: HTMLElement) => { delete el.dataset.rv; delete el.dataset.rt; el.style.removeProperty("--rd"); };
    const arm = () => { armed = true; const vh = window.innerHeight; KINDS.forEach(([q, kind]) => root.querySelectorAll<HTMLElement>(q).forEach((el) => { if (el.dataset.rv || !el.offsetWidth || el.getBoundingClientRect().top < vh || el.closest("svg")) return; const i = Array.prototype.indexOf.call(el.parentNode!.children, el); el.dataset.rv = "0"; el.dataset.rt = kind; el.style.setProperty("--rd", `${kind === "rise" ? i * 55 : (i % 4) * 90}ms`); io.observe(el); })); };
    const run = () => {
      busy = false; const vh = window.innerHeight, r = root.getBoundingClientRect(); root.style.setProperty("--sp", Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - vh))).toFixed(4)); if (calm.matches) return;
      root.querySelectorAll<HTMLElement>(".sg .bigc>img.i3").forEach((el) => { const b = el.parentElement!.getBoundingClientRect(); if (b.bottom < -100 || b.top > vh + 100) return; const c = (b.top + b.height / 2 - vh / 2) / vh; el.style.translate = `0 ${(c * -46).toFixed(1)}px`; el.style.rotate = `${(c * 16).toFixed(2)}deg`; });
      root.querySelectorAll<HTMLElement>(".tbx li").forEach((el) => { const b = el.getBoundingClientRect(); el.dataset.lit = String(b.top < vh * 0.72 && b.bottom > vh * 0.2); });
    };
    const on = () => { if (!armed) { armed = true; if (!calm.matches) arm(); } if (!busy) { busy = true; requestAnimationFrame(run); } };
    const flat = () => { if (tl) { tl.style.transform = ""; tl = null; } };
    const tilt = (e: PointerEvent) => { if (e.pointerType !== "mouse" || calm.matches) return; const el = (e.target as Element).closest?.<HTMLElement>(".card,.cw a,.im") ?? null; if (tl && tl !== el) flat(); if (!el || el.dataset.rv) return; tl = el; const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5; el.style.transform = `perspective(1000px) rotateX(${(y * -7).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg)`; };
    root.style.setProperty("--sp", "0");
    window.addEventListener("scroll", on, { passive: true }); root.addEventListener("pointermove", tilt); root.addEventListener("pointerleave", flat);
    return () => { window.removeEventListener("scroll", on); root.removeEventListener("pointermove", tilt); root.removeEventListener("pointerleave", flat); flat(); io.disconnect(); timers.forEach(clearTimeout); root.querySelectorAll<HTMLElement>("[data-rv]").forEach(clear); };
  }, [path]);
  return null;
}
