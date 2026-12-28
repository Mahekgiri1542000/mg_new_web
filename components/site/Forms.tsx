"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Art } from "./A";
import { Lens } from "./HomeHero";
import { hear } from "./bus";
import { BRIEF_KINDS, KINDS } from "@/lib/schema";
import { sendLead } from "@/app/(site)/actions";

const MAIL = /^\S+@\S+\.\S+$/;
/** Hidden from people. Bots that fill it in are ignored. */
const Trap = ({ r }: { r: React.RefObject<HTMLInputElement | null> }) => <div className="vh" aria-hidden="true"><label>Leave this empty<input ref={r} type="text" name="website2" tabIndex={-1} autoComplete="off" /></label></div>;

function useSend() {
  const [state, set] = useState<"" | "busy" | "sent" | "fail">(""), [note, setNote] = useState(""), trap = useRef<HTMLInputElement>(null), born = useRef(0), page = usePathname();
  useEffect(() => { born.current = Date.now(); }, []);
  const send = async (d: Record<string, unknown>) => {
    set("busy");
    try { const r = await sendLead({ ...d, page, trap: trap.current?.value ?? "", ms: Date.now() - born.current }); set(r.ok ? "sent" : "fail"); setNote(r.note); return r.ok; }
    catch { set("fail"); setNote("That didn't go through. Check your connection and try again."); return false; }
  };
  return { state, note, send, trap, reset: () => set("") };
}

export function Ticket({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  const blank = { name: "", email: "", type: KINDS[0][0], message: "" };
  const [f, setF] = useState(blank), [err, setErr] = useState<Record<string, string>>({}), [tn, setTn] = useState(0), s = useSend();
  useEffect(() => hear((m) => { if (m.ticket) { setF((x) => ({ ...x, ...m.ticket })); if (m.ticket.type) setTn((n) => n + 1); } }), []);
  const set = (k: string) => (e: { target: { value: string } }) => { setF({ ...f, [k]: e.target.value }); setErr({ ...err, [k]: "" }); if (s.state !== "busy") s.reset(); };
  const left = [f.name.trim(), MAIL.test(f.email), f.message.trim()].filter((x) => !x).length;
  const go = async (e: React.FormEvent) => {
    e.preventDefault(); const x: Record<string, string> = {};
    if (!f.name.trim()) x.name = "Enter your name."; if (!MAIL.test(f.email)) x.email = "Enter an email like you@company.com."; if (!f.message.trim()) x.message = "Add a line about the project.";
    setErr(x); if (Object.keys(x).length) { document.getElementById(`t-${Object.keys(x)[0]}`)?.focus(); return; }
    if (await s.send({ name: f.name, email: f.email, message: f.message, kinds: [f.type] })) setF({ ...blank, type: f.type });
  };
  const E = (k: string) => err[k] ? <span id={`e-${k}`} role="alert" className="er">{err[k]}</span> : null;
  const ar = (k: string) => ({ id: `t-${k}`, "aria-invalid": !!err[k], "aria-describedby": err[k] ? `e-${k}` : undefined });
  return (
    <section id="contact" className="ct"><div className="w ctl"><h2 className="ttl">{title}</h2><p style={{ fontSize: 21, maxWidth: "28em" }}>{intro}</p>
      <div className="tc" aria-hidden="true"><div className="tcr"><div className="tcc inv"><div className="tcb"><span className="m">your ticket</span><b>{f.type}</b><p className="tcm">{f.message.trim() || "Your message appears here as you type."}</p><div className="tcf m"><span>from: {f.name.trim() || "your name"}</span><span>reply to: {f.email.trim() || "you@company.com"}</span></div></div><div className="tcs"><span>{s.state === "sent" ? "sent" : left ? `${left} to fill in` : "ready to send"}</span></div></div><Art k={KINDS.find((k) => k[0] === f.type)?.[1]} className={`tca n${tn % 2}`} /></div></div></div>
      <form method="post" className="inv w" noValidate onSubmit={go}>
        <label>Name<input className="in" type="text" autoComplete="name" placeholder="Your name" maxLength={120} value={f.name} onChange={set("name")} {...ar("name")} />{E("name")}</label>
        <label>Email<input className="in" type="email" autoComplete="email" placeholder="you@company.com" maxLength={200} value={f.email} onChange={set("email")} {...ar("email")} />{E("email")}</label>
        <div role="group" aria-labelledby="b-type"><span id="b-type" style={{ fontWeight: 700 }}>Type</span><div className="tps">{KINDS.map(([k]) => <button key={k} type="button" aria-pressed={f.type === k} onClick={() => { setTn(tn + 1); setF({ ...f, type: k }); }}>{k}</button>)}</div></div>
        <label>Message<textarea className="in" rows={3} placeholder="Tell me about the project…" maxLength={5000} value={f.message} onChange={set("message")} {...ar("message")} />{E("message")}</label>
        <Trap r={s.trap} />
        <button type="submit" className="f b m" style={{ minHeight: 72 }} disabled={s.state === "busy"}>{s.state === "busy" ? "sending…" : "$ send --now"}</button>
        {s.state === "sent" && <p role="status" style={{ fontWeight: 700 }}>{s.note}</p>}{s.state === "fail" && <p role="alert" className="er">{s.note}</p>}
      </form>
      {children}</section>
  );
}

const STEPS = ["What you need", "Budget and time", "About you"], TIMES = ["as soon as possible", "within a month", "in 1 to 3 months", "later, just exploring"];
const B = ({ v, or }: { v: string; or: string }) => <b data-off={!v}>{v || or}</b>;
const cap = (v: string) => v.charAt(0).toUpperCase() + v.slice(1);
/** Three short steps. The letter on the right writes itself and drops into the envelope when it is sent. */
export function Brief(p: { title: string; intro: string; status: string; budgets: string[]; name: string; email: string; place: string }) {
  const blank = { name: "", company: "", email: "", budget: p.budgets[0] ?? "", time: TIMES[0], message: "", site: "", design: "", nda: false };
  const [f, setF] = useState(blank), [step, setStep] = useState(1), [pick, setPick] = useState<string[]>([]), [err, setErr] = useState<Record<string, string>>({}), s = useSend(), box = useRef<HTMLDivElement>(null), moved = useRef(false);
  const put = (k: string, v: string) => { setF({ ...f, [k]: v }); setErr({ ...err, [k]: "" }); if (s.state === "sent" || s.state === "fail") s.reset(); };
  const set = (k: string) => (e: { target: { value: string } }) => put(k, e.target.value);
  const go = (n: number) => { moved.current = true; setStep(n); };
  // Moves keyboard and screen reader users to the new step's heading.
  useEffect(() => { if (moved.current) box.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true }); }, [step]);
  const art = [...new Set(BRIEF_KINDS.filter((k) => pick.includes(k[0]) && k[1]).map((k) => k[1]))].slice(0, 6), errs = Object.values(err).filter(Boolean).join(" "), sent = s.state === "sent";
  const have = [pick.length, f.name.trim(), f.email.trim(), f.message.trim()].filter(Boolean).length;
  const send = async (e: React.FormEvent) => {
    e.preventDefault(); if (step < 3) return go(step + 1); if (sent || s.state === "busy") return;
    const x: Record<string, string> = {};
    if (!f.message.trim()) x.message = "Add a line about what you're building."; if (!f.name.trim()) x.name = "Add your name."; if (!MAIL.test(f.email)) x.email = "Add an email like you@company.com.";
    setErr(x); if (Object.keys(x).length) { document.getElementById(`f-${Object.keys(x)[0]}`)?.focus(); return; }
    await s.send({ name: f.name, email: f.email, company: f.company, message: f.message, kinds: pick, extra: { budget: f.budget, launch: f.time, website: f.site, design: f.design, nda: f.nda ? "yes" : "" } });
  };
  const ar = (k: string) => ({ id: `f-${k}`, "aria-invalid": !!err[k] });
  const again = () => { setF(blank); setPick([]); s.reset(); go(1); };
  return (
    <section><Lens><h1 className="hc" style={{ whiteSpace: "normal" }}>{p.title}</h1></Lens>
      <div className="lh"><p>{p.intro}</p>{p.status && <p className="st8"><i />{p.status}</p>}</div>
      <form method="post" className="bf" id="contact" noValidate onSubmit={send}><div className="bfl inv">
        <div className="stp">{STEPS.map((n, i) => <button key={n} type="button" aria-current={step === i + 1 ? "step" : undefined} onClick={() => go(i + 1)}><b>{i + 1}</b>{n}</button>)}</div>
        <div className="sbd" ref={box}>
          {step === 1 && <><h2 tabIndex={-1}>What do you need?</h2><p className="hp">Pick as many as you like. Each one puts a stamp on your envelope.</p>
            <div className="tg" role="group" aria-label="What you need, pick any">{BRIEF_KINDS.map(([k, a]) => <button key={k} type="button" aria-pressed={pick.includes(k)} onClick={() => { setPick(pick.includes(k) ? pick.filter((y) => y !== k) : [...pick, k]); if (sent) s.reset(); }}>{a ? <Art k={a} eager /> : <i aria-hidden="true">?</i>}{k}<svg width="24" height="24" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="square" aria-hidden="true"><path d="M3 10l5 5 9-10" /></svg></button>)}</div>
            <div className="nx2"><button type="button" className="f b" onClick={() => go(2)}>Next: budget and time</button></div></>}
          {step === 2 && <><h2 tabIndex={-1}>Budget and time</h2><p className="hp">A rough idea is fine. It helps me suggest the right plan.</p>
            <div className="bd2" role="group" aria-label="Budget" style={{ gridTemplateColumns: `repeat(${Math.max(1, p.budgets.length)}, minmax(0, 1fr))` }}>{p.budgets.map((b, i) => <button key={b} type="button" style={{ "--i": i } as React.CSSProperties} aria-pressed={f.budget === b} onClick={() => put("budget", b)}>{cap(b)}</button>)}</div>
            <h3 id="lc">When do you want to launch?</h3><div className="lc2" role="group" aria-labelledby="lc">{TIMES.map((t) => <button key={t} type="button" aria-pressed={f.time === t} onClick={() => put("time", t)}>{cap(t)}</button>)}</div>
            <h3>Anything I can look at?</h3><div className="mr"><label>Current website, optional<input className="in" type="url" placeholder="https://" maxLength={300} value={f.site} onChange={set("site")} /></label><label>Design link, optional<input className="in" type="url" placeholder="Figma, Drive or Dropbox link" maxLength={300} value={f.design} onChange={set("design")} /></label></div>
            <div className="nx2"><button type="button" className="f b" onClick={() => go(3)}>Next: about you</button><button type="button" className="bk2" onClick={() => go(1)}>Back</button></div></>}
          {step === 3 && <><h2 tabIndex={-1}>Tell me about it</h2><p className="hp">Two or three lines are enough. I&apos;ll ask the rest when I reply.</p>
            <div className="mr"><label className="wd2">What are you building?<textarea className="in" rows={4} placeholder="For example: a new site for my clinic, with online booking" maxLength={5000} value={f.message} onChange={set("message")} {...ar("message")} /></label>
              <label>Your name<input className="in" type="text" autoComplete="name" maxLength={120} value={f.name} onChange={set("name")} {...ar("name")} /></label><label>Your email<input className="in" type="email" autoComplete="email" placeholder="you@company.com" maxLength={200} value={f.email} onChange={set("email")} {...ar("email")} /></label>
              <label className="wd2">Company, optional<input className="in" type="text" autoComplete="organization" maxLength={160} value={f.company} onChange={set("company")} /></label></div>
            <label className="cks" style={{ marginTop: 18 }}><input type="checkbox" checked={f.nda} onChange={() => setF({ ...f, nda: !f.nda })} />I need an NDA before sharing details</label>
            {(errs || s.state === "fail") && <p className="ers" role="alert" style={{ marginTop: 14 }}>{errs || s.note}</p>}
            <div className="nx2">{sent ? <button type="button" className="f b" onClick={again}>Write another</button> : <><button type="submit" className="f b" disabled={s.state === "busy"}>{s.state === "busy" ? "Sending…" : "Seal the envelope"}</button><button type="button" className="bk2" onClick={() => go(2)}>Back</button></>}</div></>}
          <Trap r={s.trap} />
        </div></div>
        <div className="bfr"><div className="stg"><p style={{ fontSize: 20, fontWeight: 700, marginBottom: 22 }} role="status">{sent ? s.note : have === 4 ? "All set. Seal the envelope to send it." : `Your letter writes itself: ${have} of 4 parts done`}</p>
          <div style={{ position: "relative", overflow: "clip" }}><div className="pap inv" style={{ "--dn": sent ? "42%" : `${(4 - have) * 9}px` } as React.CSSProperties}><p className="hi2">Hi Mahek,</p>
            <p>I&apos;m <B v={f.name} or="your name" />{f.company && ` from ${f.company}`}. I need help with <B v={pick.join(", ")} or="pick a service" />.</p><p>My budget is <b>{f.budget}</b> and I&apos;d like to launch <b>{f.time}</b>.</p><p className="msg"><b data-off={!f.message} style={{ fontWeight: 500 }}>{f.message || "A few lines about your project will show here."}</b></p><p>Reply to me at <B v={f.email} or="your email" />.</p></div>
            {sent && <span className="stm">Sent</span>}
            <div className="evf"><div><address><b>{p.name}</b>{p.email}<br />{p.place}</address><div className="sts" aria-hidden="true">{art.map((k) => <span key={k}><Art k={k} eager /></span>)}</div></div></div></div>
          <div style={{ height: "clamp(28px, 3vw, 44px)" }} /></div></div>
      </form></section>
  );
}
