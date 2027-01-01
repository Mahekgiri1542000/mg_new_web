import { A, Arr, Art, Buttons } from "./A";
import { pic } from "@/lib/pics";
import { Scene } from "./Scene";

type Card = { h?: string; text?: string; art?: string; href?: string; link?: string; size?: string; scene?: string; say?: string[] };
const Svg = ({ d, w = 2.2, join }: { d: string; w?: number; join?: boolean }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinejoin={join ? "round" : undefined}><path d={d} /></svg>;
export const Check = () => <svg className="x-ck" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square"><path pathLength={1} d="M4 10.5l4 4L16 6" /></svg>;
const FORM = "M4 3h16v18H4zM8 8h8M8 12h8M8 16h4", CHAT = "M3 4h18v13H10l-5 4v-4H3zM7.5 9h9M7.5 12.5h5", PHONE = "M5 3h4l2 5-2.5 2a13 13 0 005.5 5.5L16 13l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z", DAY = "M3 5h18v16H3zM3 10h18M8 2v5M16 2v5M8 15l3 3 5-5", BOT = "M5 8h14v11H5zM12 4v4M9 12v3M15 12v3M2 12v4M22 12v4", TABLE = "M4 4h16v16H4zM4 10h16M10 10v10";
const PAGE = "M3 4h18v16H3zM3 9h18M7 13h10M7 16h6", MAIL = "M3 5h18v14H3zM3 6l9 7 9-7";
/** The icon that fits the word below it. */
const ICON: [RegExp, string][] = [[/mail/i, MAIL], [/calendar|booking/i, "M3 5h18v16H3zM3 10h18M8 2v5M16 2v5"], [/crm|customer|client/i, "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-5 3-7 8-7s8 2 8 7"], [/system|your app|data/i, "M3 4h18v6H3zM3 14h18v6H3zM7 7h1M7 17h1"], [/phone|call/i, PHONE], [/app/i, "M7 2h10v20H7zM11 18h2"]];
const Flow = ({ icons, w }: { icons: string[]; w: string[] }) => <span className="x-bfl"><svg viewBox="0 0 560 150" preserveAspectRatio="none"><path className="x-w" d="M50 75H510" /><path className="x-wo" pathLength={1} d="M50 75H510" /></svg>{icons.map((d, i) => <span key={i} className={`x-n${i + 1}`}><Svg d={d} />{w[i]}</span>)}</span>;
const BARS = [22, 48, 34, 72, 96, 58, 84, 40, 66, 100, 74, 46, 88, 60, 30, 52, 24];

/** The usual words of each moving example. The admin can replace them line by line. */
const WORDS: Record<string, string[]> = {
  chat: ["Do you have this in blue?", "Yes, we do. Should I reserve one for you?", "You approved this reply"], product: ["Add to cart", "Added"], board: ["New", "Talking", "Won"], search: ["web agency near me", "Your website"], growth: [], page: [], calls: ["Form", "SMS", "Call", "Booked"], flow: ["Form", "AI", "You check", "CRM"], backup: ["Backup saved"],
  checks: ["Finds the order", "Checks the courier", "Writes the reply"], voice: ["Booked for Tuesday"], answer: ["How long do refunds take?", "Seven days after we get it", "Source: refund policy, page 4"], switches: ["Gift message", "Delivery date", "Stock alert"], total: ["2 items", "Delivery", "Bundle offer", "-15%", "Total"], move: [], spec: ["24 px"], review: ["Second look done"], own: ["Your account", "Code", "Logins", "Data"], link: ["Your system", "Website", "App", "Email"], buy: ["A bag for my laptop?", "Canvas bag", "In stock", "Buy"], hand: [],
};
function Moving({ scene, say, art }: { scene: string; say?: string[]; art?: string }) {
  const w = (WORDS[scene] ?? []).map((x, i) => say?.[i] || x);
  switch (scene) {
    case "chat": return <><Art k="bot" className="x-rob" /><span className="x-ch"><span className="x-m1">{w[0]}</span><span className="x-dt"><i /><i /><i /></span><span className="x-m2">{w[1]}</span><span className="x-m3"><Check />{w[2]}</span></span></>;
    case "product": return <span className="x-pn"><span className="x-ct"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M2 4h3l3 11h10l3-8H7" /><circle cx="9" cy="20" r="1.4" /><circle cx="17" cy="20" r="1.4" /></svg><b>1</b></span><Art k={art || "bag"} /><span className="x-sw3"><i /><i /><i /><u /></span><span className="x-ad"><em>{w[0]}</em><em>{w[1]}</em></span></span>;
    case "board": return <span className="x-kb"><span><b>{w[0]}</b><i /><i /></span><span><b>{w[1]}</b><i /></span><span><b>{w[2]}</b><i /></span><u /></span>;
    case "search": return <span className="x-sr"><span className="x-sb"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.6"><circle cx="8.5" cy="8.5" r="5.5" /><path d="M13 13l5 5" /></svg><em>{w[0]}</em></span><i /><i /><i /><u>{w[1]}</u></span>;
    case "growth": return <span className="x-ds"><svg viewBox="0 0 320 150"><path className="x-gr" d="M0 149H320M0 100H320M0 50H320" /><path className="x-ar" d="M0 150V128L54 116 108 122 162 82 216 74 270 34 320 16V150Z" /><path className="x-lnn" pathLength={1} d="M0 128L54 116 108 122 162 82 216 74 270 34 320 16" /></svg><Art k={art || "mega"} /></span>;
    case "page": return <span className="x-pb"><i className="x-h" /><i className="x-r" /><i className="x-bc1" /><i className="x-bc2" /><i className="x-bc3" /></span>;
    case "link": return <Flow icons={w.map((x) => ICON.find(([r]) => r.test(x))?.[1] ?? PAGE)} w={w} />;
    case "calls": return <Flow icons={[FORM, CHAT, PHONE, DAY]} w={w} />;
    case "flow": return <Flow icons={[FORM, BOT, CHAT, TABLE]} w={w} />;
    case "backup": return <span className="x-ga"><svg viewBox="0 0 200 200"><circle className="t" cx="100" cy="100" r="82" /><circle className="x-v" pathLength={1} cx="100" cy="100" r="82" /></svg><Art k={art || "bolt"} /><span className="x-bbk"><Check />{w[0]}</span></span>;
    case "checks": return <span className="x-px x-tk3">{w.map((x, i) => <span key={i}><Check />{x}</span>)}</span>;
    case "voice": return <span className="x-px x-bwv"><span className="x-ba">{BARS.map((h, d) => <i key={d} style={{ "--h": h, "--d": d } as React.CSSProperties} />)}</span><span className="x-bo"><Check />{w[0]}</span></span>;
    case "answer": return <span className="x-px x-dc3"><em>{w[0]}</em><i /><i /><b>{w[1]}</b><i /><u>{w[2]}</u></span>;
    case "switches": return <span className="x-px x-tg3">{w.map((x, i) => <span key={i}>{x}<i><u /></i></span>)}</span>;
    case "total": return <span className="x-px x-tt3"><span>{w[0]}<i /></span><span>{w[1]}<i /></span><span className="x-of">{w[2]}<b>{w[3]}</b></span><span className="x-to">{w[4]}<i /></span></span>;
    case "move": return <span className="x-px x-mv3"><span className="x-bxo" /><i /><i /><i /><Art k={art && art !== "bolt" ? art : "bag"} /></span>;
    case "spec": return <span className="x-px x-sp3"><i className="x-a" /><i className="x-b" /><i className="x-c" /><u className="x-v" /><u className="x-z" /><em>{w[0]}</em></span>;
    case "review": return <span className="x-px x-rv3"><i style={{ width: "62%" }} /><i style={{ width: "84%" }} /><i className="x-fx3" style={{ width: "48%" }} /><i style={{ width: "72%" }} /><i style={{ width: "38%" }} /><span><Check />{w[0]}</span></span>;
    case "own": return <span className="x-px x-ow3"><b>{w[0]}</b><i>{w[1]}</i><i>{w[2]}</i><i>{w[3]}</i></span>;
    case "buy": return <span className="x-px x-sh1"><em>{w[0]}</em><span className="x-sc1"><Art k={art || "bag"} /><b>{w[1]}<small>{w[2]}</small></b><u>{w[3]}</u></span></span>;
    case "hand": return <span className="x-px x-st3"><i /><i /><i /><i /><i /><i /><Art k={art || "bot"} /></span>;
    default: return <span className="x-pn"><Art k={art} /></span>;
  }
}
/** Widths out of twelve, so every row is full with any number of cards. */
const widths = (n: number): number[] => {
  if (n === 6) return [7, 5, 4, 4, 4, 12]; const w: number[] = []; let turn = 0;
  while (n > 0) if (n % 3 === 0) { w.push(4, 4, 4); n -= 3; } else if (n === 1) { w.push(12); n--; } else { w.push(...(turn++ % 2 ? [5, 7] : [7, 5])); n -= 2; }
  return w;
};
const HOME = ["x-b-ai", "x-b-shop", "x-b-crm", "x-b-seo", "x-b-ads", "x-b-wp", "x-b-ghl", "x-b-care"];
/** Cards with a small moving example each. They play one after another, or when pointed at. */
export function MovingCards({ items }: { items: Card[] }) {
  const big = items[0]?.size === "wide", home = big && items.length === 8, w = big ? [0, 5, 5, ...widths(Math.max(0, items.length - 3))] : widths(items.length), linked = items.some((x) => x.href);
  // A shop card needs less room than its neighbour.
  if (!big && items[0]?.scene === "product" && w[0] === 7) [w[0], w[1]] = [w[1], w[0]];
  // A flow needs the wide place.
  if (!big && items.length === 4 && ["link", "flow", "calls"].includes(items[2].scene ?? "")) w.splice(0, 4, 5, 7, 7, 5);
  return <Scene kind="bento" className={home ? "x-bn8" : linked ? "x-bn8 x-bnx x-bnl" : "x-bn8 x-bnx"}>{items.map((x, i) => {
    const cls = `x-bx ${home ? HOME[i] : big && !i ? "x-b-ai" : `x-s${w[i]}`}`, inner = <><span className="x-bt"><h3>{x.h}</h3><span className="x-p">{x.text}</span>{x.href && x.link && <span className="go">{x.link} <Arr /></span>}</span><span className="x-sc" aria-hidden="true"><Moving scene={x.scene || ""} say={x.say} art={x.art} /></span></>;
    return x.href ? <A key={i} className={cls} href={x.href}>{inner}</A> : <div key={i} className={cls}>{inner}</div>;
  })}</Scene>;
}

const GATE: Record<string, string> = { tick: "M4 4h16v16H4zM8 12l3 3 5-6", clock: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l4 2", person: "M12 11a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0z", stop: "M8 3h8l5 5v8l-5 5H8l-5-5V8zM8 12h8", key: "M8 15a5 5 0 114.6-7H21v4h-3v3h-4v-3", log: "M5 3h14v18H5zM9 8h6M9 12h6M9 16h4", test: "M4 20h16M7 20V9h10v11M9 5l3-3 3 3M10 14l2 2 3-4" };
/** Four checks as gates. A ball rolls along and each gate opens after its check. */
export const Gates = ({ items }: { items: { h?: string; text?: string; icon?: string }[] }) => <Scene kind="gate" className="x-gts"><ol className="x-gtl">{items.map((x, i) => <li key={i}><span className="x-gtc" aria-hidden="true"><Check /><span className="x-gtd"><Svg w={2} join d={GATE[x.icon || "tick"] ?? GATE.tick} /></span><u /></span><h3 className="h3">{x.h}</h3><p>{x.text}</p></li>)}</ol><i className="x-gtb" aria-hidden="true" /></Scene>;

const Ico = ({ d }: { d: string }) => <svg width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" aria-hidden="true"><path d={d} /></svg>;
/** Websites as tall strips. One is open, and the next one opens by itself, on hover or with the arrows. */
export const Showcase = ({ sites, buttons }: { sites: { name: string; line: string; image: string; alt: string; href: string }[]; buttons?: { label: string; href: string }[] }) => <Scene kind="showcase" className="x-sw" n={sites.length}>
  <ul className="x-sw-l">{sites.map((x, i) => <li key={i} className="x-sp"><div className="x-sp-i"><img {...pic(x.image, "(max-width: 860px) 90vw, 70vw")} alt={x.alt} loading="lazy" decoding="async" /></div><div className="x-sp-c"><div><b>{x.name}</b><span>{x.line}</span></div><A href={x.href} aria-label={`See the project: ${x.name}`}>See the project<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" aria-hidden="true"><path d="M5 15L15 5M7 5h8v8" /></svg></A></div><button type="button" className="x-sp-b" aria-label={`Show ${x.name}`}><span>{x.name}</span></button><i className="x-sp-p" /></li>)}</ul>
  <div className="x-sw-n"><button type="button" className="x-sw-a" aria-label="Previous website"><Ico d="M12 4L6 10l6 6" /></button><button type="button" className="x-sw-a" aria-label="Next website"><Ico d="M8 4l6 6-6 6" /></button><button type="button" className="x-sw-a x-sw-z" aria-label="Pause"><Ico d="M7 4v12M13 4v12" /></button>{buttons?.[0] && <A className="btn" href={buttons[0].href}>{buttons[0].label} <Arr /></A>}</div>
</Scene>;

export type Job = { name: string; steps: string[]; end: string };
/** "Tool: what it does" lines, matched to the tools on the board. "AI" stands for the model the visitor picks. */
export function toolJobs(items: { h?: string }[], jobs: Job[]) {
  const find = (n: string) => items.findIndex((x) => (x.h ?? "").trim().toLowerCase() === n.trim().toLowerCase());
  return jobs.map((j) => ({ e: j.end, s: (j.steps ?? []).slice(0, 3).map((l) => { const at = l.indexOf(":"), n = l.slice(0, at), k = find(n); return [n.trim().toLowerCase() === "ai" ? "ai" : String(k), l.slice(at + 1).trim()]; }), name: j.name })).filter((j) => j.s.length === 3 && j.s.every((x) => x[0] !== "-1"));
}
/** Pick a job and see which tools do it, in which order. */
export function ToolBoard({ items, jobs, models }: { items: { h?: string; text?: string }[]; jobs: ReturnType<typeof toolJobs>; models: string[] }) {
  const m = models.map((n) => items.findIndex((x) => (x.h ?? "").toLowerCase() === n.trim().toLowerCase())).filter((i) => i >= 0).slice(0, 2);
  return <Scene kind="tools" className="x-tb" jobs={jobs.map(({ s, e }) => ({ s, e }))} models={m.map(String)}><div className="x-tb-j"><p>Pick a job</p>{jobs.map((j, i) => <button key={i} type="button" aria-pressed={!i}>{j.name}<i /></button>)}{m.length === 2 && <div className="x-tb-m" role="group" aria-label="AI model"><p>Swap the AI model</p><div>{m.map((k, i) => <button key={k} type="button" aria-pressed={!i}>{items[k].h}</button>)}</div></div>}</div>
    <div className="x-tb-b"><svg className="x-tb-w" aria-hidden="true"><path className="w0" /><path className="w1" /><circle r="9" /></svg>{items.map((x, i) => <div key={i} className="x-tt"><span className="x-no" /><h3>{x.h}</h3><p className="x-g">{x.text}</p><p className="x-r" /></div>)}<p className="x-tb-e"><b>Last step</b><span>{jobs[0]?.e}</span></p></div></Scene>;
}

const M = "M0 204V16Q0 0 12 11L120 112L228 11Q240 0 240 16V204H174V152L128 193Q120 200 112 193L66 152V204Z";
/** Two lists as a scale. Every line the visitor presses drops a block on its side. */
export function Scale({ left, right, leftList, rightList, stop, msgs }: { left: string; right: string; leftList: string[]; rightList: string[]; stop?: string; msgs?: string[] }) {
  const words = (msgs ?? []).map((x) => x.split("|").map((y) => y.trim())).filter((x) => x.length === 2), own = words.length === 5 ? words : undefined;
  const side = (s: number, h: string, l: string[]) => <div className="x-ssb"><h3>{h}</h3>{l.map((x, i) => <button key={i} type="button" data-s={s} data-i={i} aria-pressed="false"><i /><span>{x}</span></button>)}</div>;
  return <Scene kind="seesaw" className="x-ssw" msgs={own} stop={rightList.findIndex((x) => x === stop)}>{side(0, left, leftList)}
    <div className="x-ssm"><svg viewBox="0 0 640 560" role="img" aria-label={`A scale made from the logo. Blocks for "${left}" go on the left, blocks for "${right}" on the right`}><path className="x-gd" d="M40 520H600" /><g transform="translate(200 316)"><circle className="x-sn2" cx="120" cy="35" r="35" /><path className="x-mm" d={M} /></g><g className="x-bm"><rect className="x-bar" x="-268" y="-16" width="536" height="16" />{leftList.map((_, i) => <g key={i} className="x-blk x-f" data-s="0" data-i={i}><rect x="-260" y="-52" width="124" height="50" /><path d="M-211 -27l9 9 18-19" /></g>)}{rightList.map((_, i) => <g key={i} className="x-blk x-n" data-s="1" data-i={i}><rect x="136" y="-52" width="124" height="50" /><path d="M187 -38l22 22M209 -38l-22 22" /></g>)}</g></svg><p className="x-ssv" aria-live="polite"><b>{own?.[0][0] ?? "Press a line to start"}</b><span>{own?.[0][1] ?? "The scale shows if AI makes sense."}</span></p></div>
    {side(1, right, rightList)}</Scene>;
}

/** Four things to prepare, and what an AI shopping chat can show after each one. */
export const Ready = ({ points }: { points: string[] }) => <Scene kind="ready" className="x-rdy"><ol>{points.map((x, i) => <li key={i}><Check /><span>{x}</span></li>)}</ol>
  <div className="x-rdc" aria-hidden="true"><p className="x-q">Find me a canvas bag for work</p><div className="x-cd"><span className="x-im2"><Art k="bag" /></span><div><b>Canvas work bag</b><span className="x-l1">Black, 14 inch laptop pocket</span><span className="x-l2">Free delivery, 30 day returns</span><span className="x-l3"><Check />Data checked</span></div></div><p className="x-sl"><b>1 sale</b> from AI chat</p></div></Scene>;
