import Link from "next/link";
import type { ComponentProps } from "react";

/** Internal links load instantly; outside links stay normal links. */
export function A({ href = "", ...p }: ComponentProps<"a">) {
  return href.startsWith("/") ? <Link href={href} {...(p as any)} /> : <a href={href} {...p} />;
}
export const Chevron = ({ s = 14 }) => (
  <svg className="cv" width={s} height={s} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" aria-hidden="true"><path d="M3 7l7 7 7-7" /></svg>
);
export const Arrow = ({ s = 26 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden="true"><path d="M4 16L16 4M6 4h10v10" /></svg>
);
export const Down = () => (
  <span className="pm" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square"><path d="M10 3v13M4 10.5l6 6 6-6" /></svg></span>
);
export const Logo = () => (
  <span className="mk" aria-hidden="true"><svg width="54" height="36" viewBox="0 0 300 200"><path fill="currentColor" d="M0 200V0L100 120L200 0V144H244V88H300V200H144V124L100 176L56 124V200Z" /><path fill="var(--hv)" d="M200 0H300V56H200Z" /></svg></span>
);
const SIZE: Record<string, [number, number]> = { ai: [441, 424], blocks: [471, 393], bolt: [251, 422], braces: [392, 412], code: [451, 323], cursor: [263, 399], mega: [359, 317], plug: [274, 430], seo: [386, 426] };
export function Art({ k, eager, ...p }: { k?: string; eager?: boolean } & ComponentProps<"img">) {
  const key = k && SIZE[k] ? k : "bolt";
  return <img src={`/art/${key}.webp`} width={SIZE[key][0]} height={SIZE[key][1]} alt="" loading={eager ? undefined : "lazy"} decoding="async" {...p} />;
}
