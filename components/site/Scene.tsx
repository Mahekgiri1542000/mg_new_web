"use client";
import { useEffect, useRef } from "react";

export type SceneOpts = { jobs?: { s: string[][]; e: string }[]; models?: string[]; stop?: number; msgs?: string[][]; icons?: string[]; shapes?: string[]; at?: () => number; fade?: boolean; sites?: unknown[]; places?: unknown[]; go?: (url: string) => void; from?: number; to?: number; bot?: () => { think: boolean; ok: boolean; hi: number } };
/** Connects a 3D scene to the part of the page around it. The code is only fetched in the browser, and a still picture shows until it is ready. */
export function useScene(kind: string, o: SceneOpts = {}) {
  const root = useRef<HTMLElement>(null), ctl = useRef<{ pick: (n: number) => void; end: () => void } | null>(null), opts = useRef(o); opts.current = o;
  useEffect(() => {
    let off = false; const el = root.current; if (!el) return;
    const w = opts.current, live: SceneOpts = { ...w, icons: w.icons?.map((k) => `/art/${k}.webp`), at: () => opts.current.at?.() ?? 0, bot: () => opts.current.bot?.() ?? { think: false, ok: false, hi: 0 }, go: (u) => opts.current.go?.(u) };
    import("./scenes").then((m) => { if (!off) ctl.current = m.start(kind, el, live); }).catch(() => { /* the still picture stays */ });
    return () => { off = true; ctl.current?.end(); ctl.current = null; };
  }, [kind]);
  return [root, ctl] as const;
}
export function Scene({ kind, as: Tag = "div", children, className, id, label, n, ...o }: SceneOpts & { kind: string; label?: string; n?: number; as?: "div" | "section"; children: React.ReactNode; className?: string; id?: string }) {
  const [root] = useScene(kind, o);
  return <Tag ref={root as any} className={className} id={id} aria-label={label} style={n ? ({ "--n": n } as React.CSSProperties) : undefined}>{children}</Tag>;
}
