import Link from "next/link";
import type { ComponentProps } from "react";

/** Internal links load instantly; outside links stay normal links. */
export function A({ href = "", ...p }: ComponentProps<"a">) {
  return href.startsWith("/") && !href.startsWith("//") ? <Link href={href} {...(p as any)} /> : <a href={href} {...p} />;
}
const I = ({ s, w, d, c }: { s: number; w: number; d: string; c?: string }) => <svg className={c} width={s} height={s} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="square" aria-hidden="true"><path d={d} /></svg>;
export const Arr = () => <I c="arr" s={20} w={2.2} d="M3 10h13M11 5l5 5-5 5" />;
export const Tick = () => <I c="tk" s={22} w={2.6} d="M3 10.5l4.5 4.5L17 5.500" />;
export const Cross = () => <I c="tk" s={22} w={2.4} d="M5 5l10 10M15 5L5 15" />;
export const Plus = () => <I s={26} w={2.2} d="M10 3v14M3 10h14" />;
export const Chev = () => <I c="hx-cv" s={14} w={2.6} d="M4 7l6 6 6-6" />;
export const Mark = () => <svg className="mk" viewBox="0 0 240 204" aria-hidden="true"><circle className="su" cx="120" cy="35" r="35" fill="var(--hv)" /><path d="M0 204V16Q0 0 12 11L120 112L228 11Q240 0 240 16V204H174V152L128 193Q120 200 112 193L66 152V204Z" fill="currentColor" /></svg>;
/** The name beside the logo. The letters move one after another. */
export const Word = ({ children }: { children: string }) => <span aria-hidden="true">{Array.from(children).map((c, i) => <i key={i} style={{ "--i": i } as React.CSSProperties}>{c === " " ? "\u00a0" : c}</i>)}</span>;
export const Ticks = ({ list, no }: { list?: string[]; no?: boolean }) => list?.length ? <ul className={no ? "ls no" : "ls"}>{list.map((x) => <li key={x}>{no ? <Cross /> : <Tick />}<span>{x}</span></li>)}</ul> : null;
/** Filled first button with an arrow, outlined ones after it. */
export const Buttons = ({ list, style, from = 0 }: { list?: { label: string; href: string }[]; style?: React.CSSProperties; from?: number }) => list?.length ? <div className="cta" style={style}>{list.map((x, i) => <A key={x.label + i} href={x.href} className={i + from ? "btn ln" : "btn"}>{x.label}{i + from === 0 && <> <Arr /></>}</A>)}</div> : null;
export const Go = ({ label, href }: { label?: string; href?: string }) => label && href ? <A className="go" href={href}>{label} <Arr /></A> : null;

const SIZE: Record<string, [number, number]> = { ai: [441, 424], bag: [643, 643], blocks: [471, 393], bolt: [251, 422], bot: [720, 720], braces: [392, 412], chat: [605, 605], code: [451, 323], cursor: [263, 399], mega: [359, 317], plug: [274, 430], seo: [386, 426] };
export const artKey = (k?: string) => (k && SIZE[k] ? k : "bolt");
export function Art({ k, eager, ...p }: { k?: string; eager?: boolean } & ComponentProps<"img">) {
  const key = artKey(k);
  return <img src={`/art/${key}.webp`} width={SIZE[key][0]} height={SIZE[key][1]} alt="" loading={eager ? undefined : "lazy"} decoding="async" {...p} />;
}
