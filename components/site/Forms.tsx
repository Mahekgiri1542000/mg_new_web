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

export function Brief(p: { title: string; intro: string; status: string; formTitle: string; budgets: string[] }) {
  const blank = { name: "", company: "", email: "", budget: p.budgets[0] ?? "", time: "as soon as possible", message: "", site: "", design: "", nda: false };
  const [f, setF] = useState(blank), [pick, setPick] = useState<string[]>([]), [err, setErr] = useState<Record<string, string>>({}), s = useSend();
  const set = (k: string) => (e: { target: { value: string } }) => { setF({ ...f, [k]: e.target.value }); setErr({ ...err, [k]: "" }); if (s.state !== "busy") s.reset(); };
  const art = [...new Set(BRIEF_KINDS.filter((k) => pick.includes(k[0]) && k[1]).map((k) => k[1]))], errs = Object.values(err).filter(Boolean).join(" ");
  const go = async (e: React.FormEvent) => {
    e.preventDefault(); const x: Record<string, string> = {};
    if (!f.name.trim()) x.name = "Add your name."; if (!MAIL.test(f.email)) x.email = "Add an email like you@company.com."; if (!f.message.trim()) x.message = "Add a line about what you're building.";
    setErr(x); if (Object.keys(x).length) { document.getElementById(`f-${Object.keys(x)[0]}`)?.focus(); return; }
    if (await s.send({ name: f.name, email: f.email, company: f.company, message: f.message, kinds: pick, extra: { budget: f.budget, launch: f.time, website: f.site, design: f.design, nda: f.nda ? "yes" : "" } })) { setF(blank); setPick([]); }
  };
  const ar = (k: string) => ({ id: `f-${k}`, "aria-invalid": !!err[k] });
  return (
    <section><Lens><h1 className="hc" style={{ whiteSpace: "normal" }}>{p.title}</h1></Lens>
      <div className="lh"><p>{p.intro}</p>{p.status && <p className="st8"><i />{p.status}</p>}</div>
      <form method="post" className="mad inv" id="contact" noValidate onSubmit={go}><h2>{p.formTitle}</h2>
        <p className="say">Hi Mahek, I'm <input type="text" aria-label="Your name, required" autoComplete="name" placeholder="your name" maxLength={120} value={f.name} onChange={set("name")} {...ar("name")} /> from <input type="text" aria-label="Company, optional" autoComplete="organization" placeholder="company, if any" maxLength={160} value={f.company} onChange={set("company")} />. I need help with</p>
        <div className="tys" role="group" aria-label="Project type, pick any">{BRIEF_KINDS.map(([k]) => <button key={k} type="button" aria-pressed={pick.includes(k)} onClick={() => setPick(pick.includes(k) ? pick.filter((y) => y !== k) : [...pick, k])}>{k}</button>)}</div>
        <div className="tray" aria-hidden="true">{art.map((k) => <Art key={k} k={k} eager />)}{!art.length && <span>Pick any that fit. Each one drops in here.</span>}</div>
        <p className="say">My budget is <select aria-label="Budget" value={f.budget} onChange={set("budget")}>{p.budgets.map((b) => <option key={b}>{b}</option>)}</select> and I'd like to launch <select aria-label="Timeline" value={f.time} onChange={set("time")}>{["as soon as possible", "within a month", "in 1 to 3 months", "later, just exploring"].map((b) => <option key={b}>{b}</option>)}</select>. Reply to me at <input type="email" aria-label="Your email, required" autoComplete="email" placeholder="you@company.com" maxLength={200} value={f.email} onChange={set("email")} {...ar("email")} />.</p>
        <div className="mr" style={{ marginTop: 30 }}><label className="wd2">What are you building?<textarea className="in" rows={3} placeholder="A few lines are enough" maxLength={5000} value={f.message} onChange={set("message")} {...ar("message")} /></label>
          <label>Current website, optional<input className="in" type="url" placeholder="https://" maxLength={300} value={f.site} onChange={set("site")} /></label><label>Design link, optional<input className="in" type="url" placeholder="Figma, Drive or Dropbox link" maxLength={300} value={f.design} onChange={set("design")} /></label></div>
        <Trap r={s.trap} />
        <div className="sb"><button type="submit" className="f b" disabled={s.state === "busy"}>{s.state === "busy" ? "Sending…" : "Send the brief"}</button><label className="cks"><input type="checkbox" checked={f.nda} onChange={() => setF({ ...f, nda: !f.nda })} />I need an NDA before sharing details</label></div>
        {(errs || s.state === "fail") && <p className="ers" role="alert" style={{ marginTop: 18 }}>{errs || s.note}</p>}
        {s.state === "sent" && <p role="status" style={{ marginTop: 18, fontSize: 21, fontWeight: 700 }}>{s.note}</p>}
      </form></section>
  );
}
