"use client";
/** Lets sections on one page talk to each other, such as the shelf filling in the contact ticket. */
export type Msg = { svc?: number; ticket?: { type?: string; message?: string } };
export const say = (m: Msg) => window.dispatchEvent(new CustomEvent("mg", { detail: m }));
export const hear = (fn: (m: Msg) => void) => {
  const h = (e: Event) => fn((e as CustomEvent<Msg>).detail);
  window.addEventListener("mg", h);
  return () => window.removeEventListener("mg", h);
};
export const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
