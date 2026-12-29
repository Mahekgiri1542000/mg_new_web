"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Art } from "./A";
import { hear } from "./bus";
import { BRIEF_KINDS, KINDS } from "@/lib/schema";
import { KNOWN, blank, fieldProblem, type Answers, type FormDef, type FormField } from "@/lib/forms";
import { sendLead } from "@/app/(site)/actions";

/** Pictures for the options the design knows. New options get the bolt. */
const PIC = new Map([...KINDS, ...BRIEF_KINDS]);
const picOf = (o: string) => (PIC.has(o) ? PIC.get(o)! : "bolt");
const cap = (v: string) => v.charAt(0).toUpperCase() + v.slice(1);
/** Hidden from people. Bots that fill it in are ignored. */
const Trap = ({ r }: { r: React.RefObject<HTMLInputElement | null> }) => <div className="vh" aria-hidden="true"><label>Leave this empty<input ref={r} type="text" name="website2" tabIndex={-1} autoComplete="off" /></label></div>;

/** Answers, checks and sending, shared by every form. */
function useForm(def: FormDef, before?: (id: string) => void) {
  const [f, setF] = useState<Answers>(() => blank(def)), [err, setErr] = useState<Record<string, string>>({}), [state, setState] = useState<"" | "busy" | "sent" | "fail">(""), [note, setNote] = useState("");
  const trap = useRef<HTMLInputElement>(null), born = useRef(0), page = usePathname();
  useEffect(() => { born.current = Date.now(); }, []);
  const put = (id: string, v: Answers[string]) => { setF((o) => ({ ...o, [id]: v })); setErr((o) => ({ ...o, [id]: "" })); setState((s) => (s === "busy" ? s : "")); };
  const send = async () => {
    if (state === "busy") return false;
    const x = Object.fromEntries(def.fields.map((q) => [q.id, fieldProblem(q, f[q.id])]).filter((q) => q[1])); setErr(x);
    const first = Object.keys(x)[0]; if (first) { before?.(first); setTimeout(() => document.getElementById(`${def.id}-${first}`)?.focus(), 30); return false; }
    setState("busy");
    try { const r = await sendLead({ form: def.id, values: f, page, trap: trap.current?.value ?? "", ms: Date.now() - born.current }); setState(r.ok ? "sent" : "fail"); setNote(r.note); return r.ok; }
    catch { setState("fail"); setNote("That didn't go through. Check your connection and try again."); return false; }
  };
  /** Checks one step before moving on. The message is read out, and typed fields also get the cursor. */
  const check = (list: FormField[]) => {
    const x = Object.fromEntries(list.map((q) => [q.id, fieldProblem(q, f[q.id])]).filter((q) => q[1])); setErr((o) => ({ ...o, ...x }));
    const first = list.find((q) => x[q.id]); if (first && !["multi", "choice"].includes(first.kind)) setTimeout(() => document.getElementById(`${def.id}-${first.id}`)?.focus(), 30);
    return !first;
  };
  return { f, put, err, state, note, send, check, trap, reset: () => { setF(blank(def)); setErr({}); setState(""); } };
}
type S = ReturnType<typeof useForm>;
/** The star people see. Screen readers get the same from aria-required. */
const Star = ({ q }: { q: FormField }) => (q.required ? <span className="rq" aria-hidden="true"> *</span> : null);
const Must = ({ list }: { list: FormField[] }) => (list.some((q) => q.required) ? <p className="rqn"><span className="rq">*</span> Required</p> : null);
const AUTO: Record<string, string> = { name: "name", email: "email", company: "organization" };

/** Draws any field from its settings. `tiles` and `bars` are the special looks from the design. */
function Field({ q, s, form, look }: { q: FormField; s: S; form: string; look?: "tiles" | "bars" | "tabs" | "plain" }) {
  const id = `${form}-${q.id}`, v = s.f[q.id], bad = s.err[q.id], aria = { id, "aria-invalid": !!bad, "aria-describedby": bad ? `${id}-e` : undefined, "aria-required": q.required || undefined };
  const E = bad ? <span id={`${id}-e`} role="alert" className="er">{bad}</span> : null, set = (e: { target: { value: string } }) => s.put(q.id, e.target.value);
  if (q.kind === "check") return <div className="wd2"><label className="cks"><input type="checkbox" checked={v === true} onChange={() => s.put(q.id, v !== true)} {...aria} /><span>{q.label}<Star q={q} /></span></label>{E}</div>;
  if (q.kind === "choice" || q.kind === "multi") {
    const on = (o: string) => (Array.isArray(v) ? v.includes(o) : v === o), pick = (o: string) => s.put(q.id, q.kind === "multi" ? (Array.isArray(v) && v.includes(o) ? v.filter((y) => y !== o) : [...(Array.isArray(v) ? v : []), o]) : !q.required && v === o && !KNOWN.includes(q.id) ? "" : o);
    const g = { role: "group", "aria-labelledby": `${id}-l`, id, tabIndex: -1 };
    if (look === "tiles") return <div className="wd2"><span id={`${id}-l`} className="vh">{q.label}</span><div className="tg" {...g}>{q.options.map((o) => <button key={o} type="button" aria-pressed={on(o)} onClick={() => pick(o)}>{picOf(o) ? <Art k={picOf(o)} eager /> : <i aria-hidden="true">?</i>}{o}<svg width="24" height="24" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="square" aria-hidden="true"><path d="M3 10l5 5 9-10" /></svg></button>)}</div>{E}</div>;
    if (look === "bars") return <div className="wd2"><span id={`${id}-l`} className="vh">{q.label}</span><div className="bd2" {...g} style={{ gridTemplateColumns: `repeat(${Math.max(1, q.options.length)}, minmax(0, 1fr))` }}>{q.options.map((o, i) => <button key={o} type="button" style={{ "--i": i } as React.CSSProperties} aria-pressed={on(o)} onClick={() => pick(o)}>{cap(o)}</button>)}</div>{E}</div>;
    return <div className="wd2">{look === "tabs" ? <h3 id={`${id}-l`}>{q.label}<Star q={q} /></h3> : <span id={`${id}-l`} style={{ fontWeight: 600 }}>{q.label}<Star q={q} /></span>}<div className={look === "tabs" ? "lc2" : "tps"} {...g}>{q.options.map((o) => <button key={o} type="button" aria-pressed={on(o)} onClick={() => pick(o)}>{look === "tabs" ? cap(o) : o}</button>)}</div>{E}</div>;
  }
  return <label className={q.kind === "area" ? "wd2" : undefined}><span>{q.label}<Star q={q} /></span>
    {q.kind === "area" ? <textarea className="in" rows={form === "brief" ? 4 : 3} placeholder={q.placeholder} maxLength={5000} value={v as string} onChange={set} {...aria} />
      : q.kind === "select" ? <select className="in" value={v as string} onChange={set} {...aria}>{!q.required && <option value="">Choose…</option>}{q.options.map((o) => <option key={o}>{o}</option>)}</select>
      : <input className="in" type={{ phone: "tel", url: "url", email: "email", number: "number", date: "date" }[q.kind as string] ?? "text"} step={q.kind === "number" ? "any" : undefined} autoComplete={AUTO[q.id] ?? (q.kind === "phone" ? "tel" : q.kind === "email" ? "email" : undefined)} placeholder={q.placeholder} maxLength={300} value={v as string} onChange={set} {...aria} />}{E}</label>;
}
const Status = ({ s }: { s: S }) => <>{s.state === "sent" && <p role="status" style={{ fontWeight: 600 }}>{s.note}</p>}{s.state === "fail" && <p role="alert" className="er">{s.note}</p>}</>;
const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export function Ticket({ title, intro, def, children }: { title: string; intro: string; def: FormDef; children: React.ReactNode }) {
  const s = useForm(def), [tn, setTn] = useState(0), kinds = def.fields.find((q) => q.id === "kind"), has = (id: string) => def.fields.some((q) => q.id === id);
  useEffect(() => hear((m) => { if (m.ticket?.type && kinds?.options.includes(m.ticket.type)) s.put("kind", m.ticket.type); if (m.ticket?.message !== undefined && has("message")) s.put("message", m.ticket.message); }), [def]); // eslint-disable-line react-hooks/exhaustive-deps
  const kind = text(s.f.kind); useEffect(() => setTn((n) => n + 1), [kind]);
  const left = def.fields.filter((q) => q.required && fieldProblem(q, s.f[q.id])).length;
  return (
    <section id="contact" className="ct"><div className="w ctl"><h2 className="ttl">{title}</h2><p style={{ fontSize: 21, maxWidth: "28em" }}>{intro}</p>
      <div className="tc" aria-hidden="true"><div className="tcr"><div className="tcc inv"><div className="tcb"><span className="m">your ticket</span><b>{kind || def.name}</b><p className="tcm">{text(s.f.message) || "Your message appears here as you type."}</p><div className="tcf m"><span>from: {text(s.f.name) || "your name"}</span><span>reply to: {text(s.f.email) || "you@company.com"}</span></div></div><div className="tcs"><span>{s.state === "sent" ? "sent" : left ? `${left} to fill in` : "ready to send"}</span></div></div><Art k={picOf(kind) || "bolt"} className={`tca n${tn % 2}`} /></div></div></div>
      <form method="post" className="inv w" noValidate onSubmit={(e) => { e.preventDefault(); s.send(); }}><Must list={def.fields} />
        {def.fields.map((q) => <Field key={q.id} q={q} s={s} form={def.id} />)}<Trap r={s.trap} />
        {s.state === "sent" ? <><Status s={s} /><button type="button" className="o b ln" onClick={s.reset}>Send another</button></> : <><button type="submit" className="f b m" style={{ minHeight: 72 }} disabled={s.state === "busy"}>{s.state === "busy" ? "sending…" : def.button}</button><Status s={s} /></>}
      </form>{children}</section>
  );
}

/** Any form made in the admin. */
export function PlainForm({ title, intro, def, inv, id }: { title: string; intro: string; def: FormDef; inv?: boolean; id?: string }) {
  const s = useForm(def);
  return <section id={id || "form"} className={`${inv ? "inv " : ""}w pform`}><div>{title && <h2 className="h2 ttl">{title}</h2>}{intro && <p className="ans">{intro}</p>}</div>
    <form method="post" noValidate onSubmit={(e) => { e.preventDefault(); s.send(); }}>{s.state === "sent" ? <><p role="status" className="ans">{s.note}</p><button type="button" className="o b ln" onClick={s.reset}>Send another</button></> : <><Must list={def.fields} /><div className="mr">{def.fields.map((q) => <Field key={q.id} q={q} s={s} form={def.id} />)}</div><Trap r={s.trap} /><button type="submit" className="f b" disabled={s.state === "busy"}>{s.state === "busy" ? "Sending…" : def.button}</button>{Object.values(s.err).some(Boolean) && <p className="ers" role="alert">Please check the marked fields.</p>}<Status s={s} /></>}</form></section>;
}

const STEPS = ["What you need", "Budget and time", "About you"];
const HEAD = [["What do you need?", "Pick as many as you like. Each one puts a stamp on your envelope.", "Next: budget and time"], ["Budget and time", "A rough idea is fine. It helps me suggest the right plan.", "Next: about you"], ["Tell me about it", "Two or three lines are enough. I'll ask the rest when I reply.", ""]];
const B = ({ v, or }: { v: string; or: string }) => <b data-off={!v}>{v || or}</b>;
/** Three short steps. The letter on the right writes itself and drops into the envelope when it is sent. */
export function Brief(p: { title: string; intro: string; status: string; def: FormDef; name: string; email: string; place: string }) {
  const { def } = p, by = (n: number) => def.fields.filter((q) => q.step === n), steps = [1, 2, 3].filter((n) => n === 3 || by(n).length), box = useRef<HTMLDivElement>(null), moved = useRef(false);
  const [step, setStep] = useState(steps[0]), go = (n: number) => { moved.current = true; setStep(n); };
  const s = useForm(def, (id) => go(def.fields.find((q) => q.id === id)?.step ?? 3)), sent = s.state === "sent", next = steps[steps.indexOf(step) + 1], prev = steps[steps.indexOf(step) - 1];
  // Moves keyboard and screen reader users to the new step's heading.
  useEffect(() => {
    const h = moved.current && box.current?.querySelector<HTMLElement>("h2"); if (!h) return; h.focus({ preventScroll: true });
    // On a phone the steps are tall, so the top of the new one can be above the screen: bring it back into view.
    const top = h.getBoundingClientRect().top; if (top < 100 || top > window.innerHeight * 0.8) window.scrollBy({ top: top - 170 });
  }, [step]);
  const has = (id: string) => def.fields.some((q) => q.id === id), pick = Array.isArray(s.f.kind) ? s.f.kind : [], art = [...new Set(pick.map(picOf).filter(Boolean))].slice(0, 6);
  const parts = def.fields.filter((q) => q.required || ["kind", "name", "email", "message"].includes(q.id)), have = parts.filter((q) => (q.kind === "multi" ? (s.f[q.id] as string[])?.length : q.kind === "check" ? s.f[q.id] === true : text(s.f[q.id])) && !fieldProblem(q, s.f[q.id])).length;
  const extra = def.fields.filter((q) => !KNOWN.includes(q.id) && (q.kind === "check" ? s.f[q.id] === true : q.kind === "multi" ? (s.f[q.id] as string[])?.length : text(s.f[q.id])));
  const errs = def.fields.filter((q) => q.step === step && s.err[q.id]).length > 0;
  const on = () => { if (next && s.check(by(step))) go(next); };
  const lookOf = (q: FormField) => (q.id === "kind" ? "tiles" : q.id === "budget" ? "bars" : q.kind === "choice" || q.kind === "multi" ? "tabs" : "plain") as "tiles" | "bars" | "tabs" | "plain";
  return (
    <section><div className="hero"><h1 className="hc" style={{ whiteSpace: "normal" }}>{p.title}</h1></div>
      <div className="lh"><p>{p.intro}</p>{p.status && <p className="st8"><i />{p.status}</p>}</div>
      <form method="post" className="bf" id="contact" noValidate onSubmit={(e) => { e.preventDefault(); if (sent) return; if (next) on(); else s.send(); }}><div className="bfl inv">
        <div className="stp" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>{steps.map((n, i) => <button key={n} type="button" aria-current={step === n ? "step" : undefined} onClick={() => go(n)}><b>{i + 1}</b>{STEPS[n - 1]}</button>)}</div>
        <div className="sbd" ref={box}><h2 tabIndex={-1}>{HEAD[step - 1][0]}</h2><p className="hp">{step === 1 && def.fields.some((q) => q.id === "kind" && q.required) ? "Pick at least one, or as many as you like. Each one puts a stamp on your envelope." : HEAD[step - 1][1]}</p>{step > 1 && <Must list={by(step)} />}
          <div className="mr">{by(step).map((q) => <Field key={q.id} q={q} s={s} form={def.id} look={lookOf(q)} />)}</div><Trap r={s.trap} />
          {(errs || s.state === "fail") && <p className="ers" role="alert" style={{ marginTop: 14 }}>{errs ? "Please check the marked fields." : s.note}</p>}
          <div className="nx2">{/* Keys keep these as separate buttons. Without them the click on Next also lands on the send button that replaces it. */}{sent ? <button key="again" type="button" className="f b" onClick={() => { s.reset(); go(steps[0]); }}>Write another</button> : next ? <button key={`next${step}`} type="button" className="f b" onClick={on}>{next === 3 && step === 1 ? "Next: about you" : HEAD[step - 1][2]}</button> : <button key="send" type="submit" className="f b" disabled={s.state === "busy"}>{s.state === "busy" ? "Sending…" : def.button}</button>}{!sent && prev && <button key="back" type="button" className="bk2" onClick={() => go(prev)}>Back</button>}</div>
        </div></div>
        <div className="bfr"><div className="stg"><p style={{ fontSize: 20, fontWeight: 600, marginBottom: 22 }} role="status">{sent ? s.note : have === parts.length ? "All set. Seal the envelope to send it." : `Your letter writes itself: ${have} of ${parts.length} parts done`}</p>
          <div style={{ position: "relative", overflow: "clip" }}><div className="pap inv" style={{ "--dn": sent ? "42%" : `${(parts.length - have) * 9}px` } as React.CSSProperties}><p className="hi2">Hi Mahek,</p>
            <p>{has("name") && <>I&apos;m <B v={text(s.f.name)} or="your name" />{text(s.f.company) && ` from ${text(s.f.company)}`}. </>}{has("kind") && <>I need help with <B v={pick.join(", ")} or="pick a service" />.</>}</p>
            {(has("budget") || has("launch")) && <p>{has("budget") && <>My budget is <b>{text(s.f.budget)}</b></>}{has("budget") && has("launch") && " and "}{has("launch") && <>I&apos;d like to launch <b>{text(s.f.launch)}</b></>}.</p>}
            {has("message") && <p className="msg"><b data-off={!text(s.f.message)} style={{ fontWeight: 500 }}>{text(s.f.message) || "A few lines about your project will show here."}</b></p>}
            {extra.map((q) => <p key={q.id} className="msg">{q.label.replace(/, optional$/i, "").replace(/[:?]$/, "")}: <b>{Array.isArray(s.f[q.id]) ? (s.f[q.id] as string[]).join(", ") : q.kind === "check" ? "yes" : text(s.f[q.id])}</b></p>)}
            <p>Reply to me at <B v={text(s.f.email)} or="your email" />.</p></div>
            {sent && <span className="stm">Sent</span>}
            <div className="evf"><div><address><b>{p.name}</b>{p.email}<br />{p.place}</address><div className="sts" aria-hidden="true">{art.map((k) => <span key={k}><Art k={k} eager /></span>)}</div></div></div></div>
          <div style={{ height: "clamp(28px, 3vw, 44px)" }} /></div></div>
      </form></section>
  );
}
