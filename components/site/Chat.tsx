"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { askHelper, leaveMessage } from "@/app/(site)/actions";
import { A } from "./A";
import { proof, warm } from "./proof";

type Line = { me?: boolean; text: string; links?: { label: string; href: string }[]; ask?: string[] };
const KEEP = "mg-chat", blank = { name: "", reach: "", message: "" };
/** On phones the keyboard would cover the answer, so the box only takes the cursor when a mouse is used. */
const typing = () => !window.matchMedia("(pointer: coarse)").matches;
const X = () => <svg width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" /></svg>;

/** The helper in the corner. It answers from the site, and takes a message when it can't. */
export function Chat({ title, hello, quick, person, opens, closes }: { title: string; hello: string; quick: string[]; person: string; opens: string; closes: string }) {
  const [open, setOpen] = useState(false), [lines, setLines] = useState<Line[]>([]), [q, setQ] = useState(""), [busy, setBusy] = useState(false), [leave, setLeave] = useState(false), [f, setF] = useState(blank), [note, setNote] = useState(""), [desk, setDesk] = useState(false);
  const page = usePathname(), log = useRef<HTMLDivElement>(null), box = useRef<HTMLInputElement>(null), btn = useRef<HTMLButtonElement>(null), first = useRef<HTMLInputElement>(null), trap = useRef<HTMLInputElement>(null), born = useRef(0), loaded = useRef(false), back = useRef(false), panel = useRef<HTMLElement>(null);
  useEffect(() => { try { const v = JSON.parse(sessionStorage.getItem(KEEP) ?? "[]"); if (Array.isArray(v)) setLines(v); } catch { /* private window */ } loaded.current = true; }, []);
  useEffect(() => { if (loaded.current && lines.length) try { sessionStorage.setItem(KEEP, JSON.stringify(lines.slice(-40))); } catch { /* private window */ } }, [lines]);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [lines, busy, open, leave]);
  useEffect(() => {
    if (!open) return; born.current ||= Date.now(); (typing() ? box.current : panel.current)?.focus({ preventScroll: true });
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") close(); }; document.addEventListener("keydown", esc);
    const p = new Intl.DateTimeFormat("en-GB", { weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Kolkata" }).formatToParts(new Date()), g = (t: string) => p.find((x) => x.type === t)?.value ?? "", hm = `${g("hour")}:${g("minute")}`;
    setDesk(!/^S/.test(g("weekday")) && hm >= opens.padStart(5, "0") && hm < closes.padStart(5, "0"));
    return () => document.removeEventListener("keydown", esc);
  }, [open, opens, closes]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (leave) warm().catch(() => {}); if (leave) first.current?.focus({ preventScroll: true }); }, [leave]);
  // The corner button is hidden while the chat is open, so it can only take the cursor back after the change.
  useEffect(() => { if (!open && back.current) { back.current = false; btn.current?.focus({ preventScroll: true }); } }, [open]);
  const close = () => { back.current = true; setOpen(false); };
  const ask = async (text: string) => {
    const t = text.trim(); if (!t || busy) return; setLines((l) => [...l, { me: true, text: t }]); setQ(""); setBusy(true); setLeave(false);
    try { const r = await askHelper(t); if ("error" in r) setLines((l) => [...l, { text: r.error }]); else { setLines((l) => [...l, r]); if (r.leave) setLeave(true); else if (typing()) box.current?.focus({ preventScroll: true }); } }
    catch { setLines((l) => [...l, { text: "I can't answer right now. Check your connection and try again." }]); }
    setBusy(false);
  };
  const send = async () => {
    if (busy) return; setBusy(true); setNote("");
    try { const r = await leaveMessage({ ...f, asked: lines.filter((l) => l.me).map((l) => l.text).slice(-20), page, trap: trap.current?.value ?? "", ms: Date.now() - born.current, proof: await proof() }); if (r.ok) { setLines((l) => [...l, { text: r.note }]); setF(blank); setLeave(false); box.current?.focus({ preventScroll: true }); } else setNote(r.note); }
    catch { setNote("That didn't go through. Check your connection and try again."); }
    setBusy(false);
  };
  const last = lines.length - 1, chips = (list?: string[]) => !!list?.length && <div className="chq">{list.map((x) => <button key={x} type="button" onClick={() => ask(x)}>{x}</button>)}</div>;
  const put = (k: keyof typeof blank) => (e: { target: { value: string } }) => { setF({ ...f, [k]: e.target.value }); setNote(""); };
  return <>
    <button ref={btn} type="button" className="chb" aria-expanded={open} aria-controls="helper" hidden={open} onClick={() => setOpen(true)}><svg width="24" height="24" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="miter" aria-hidden="true"><path d="M2 3h16v11H9l-4 4v-4H2z" /></svg>{title}</button>
    <section id="helper" className="chp inv" ref={panel} tabIndex={-1} role="dialog" aria-label="Chat helper" hidden={!open}>
      <header><div><b>Chat helper</b><span>{desk ? `Automatic. ${person.split(" ")[0]} is at work now.` : "Automatic answers, day and night"}</span></div><button type="button" aria-label="Close chat" onClick={close}><X /></button></header>
      <div className="chl" ref={log} role="log" aria-live="polite" tabIndex={0} aria-label="Messages">
        <p className="chm">{hello}</p>{last < 0 && chips(quick)}
        {lines.map((l, i) => <div key={i} className={l.me ? "chr me" : "chr"}><p className="chm"><span className="vh">{l.me ? "You: " : "Helper: "}</span>{l.text}</p>{!!l.links?.length && <div className="chk">{l.links.map((x) => <A key={x.href} href={x.href}>{x.label}</A>)}</div>}{i === last && !busy && chips(l.ask)}</div>)}
        {busy && !leave && <p className="chm dots" role="status"><span className="vh">Looking for an answer</span><i /><i /><i /></p>}
        {leave && <form method="post" className="chf" noValidate onSubmit={(e) => { e.preventDefault(); send(); }}><b>Leave a message for {person.split(" ")[0]}</b>
          <label>Name<input ref={first} className="in" autoComplete="name" maxLength={120} value={f.name} onChange={put("name")} aria-required /></label><label>Email or phone<input className="in" maxLength={200} value={f.reach} onChange={put("reach")} aria-required /></label><label>Message<textarea className="in" rows={2} maxLength={3000} value={f.message} onChange={put("message")} aria-required /></label>
          <div className="vh" aria-hidden="true"><label>Leave this empty<input ref={trap} type="text" name="website2" tabIndex={-1} autoComplete="off" /></label></div>{note && <p className="er" role="alert">{note}</p>}<button type="submit" className="btn" aria-disabled={busy}>{busy ? "Sending…" : "Send message"}</button></form>}
      </div>
      <form method="post" className="cha" onSubmit={(e) => { e.preventDefault(); ask(q); }}><label className="vh" htmlFor="helper-q">Your question</label><input ref={box} id="helper-q" autoComplete="off" placeholder="Type your question" maxLength={500} value={q} onChange={(e) => setQ(e.target.value)} /><button type="submit" aria-disabled={busy || !q.trim()}>Ask</button></form>
      {!leave && <button type="button" className="chx" onClick={() => setLeave(true)}>Leave a message instead</button>}
    </section></>;
}
