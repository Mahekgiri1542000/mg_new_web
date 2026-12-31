"use client";
import { useState } from "react";
import * as A from "@/app/admin/actions";
import { Note, useAct, when } from "./ui";

type V = { email: { on: boolean; host: string; port: number; user: string; to: string; pass: string; has: boolean }; telegram: { on: boolean; who: string; has: boolean }; push: { on: boolean; topic: string } };
type Last = Partial<Record<keyof V, { ok: boolean; note: string; at: number }>>;
const Out = ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href} target="_blank" rel="noreferrer">{children}</a>;
const State = ({ on, l }: { on: boolean; l?: Last["email"] }) => <p className="als"><b data-on={on}>{on ? "On" : "Off"}</b>{l && <span>Last one: {l.ok ? "sent" : l.note} {when(l.at)}</span>}</p>;

export function AlertsForm({ v, last, code }: { v: V; last: Last; code: string }) { return <div className="alg al3"><Email v={v.email} l={last.email} /><Telegram v={v.telegram} l={last.telegram} code={code} /><Push v={v.push} l={last.push} /></div>; }

function Telegram({ v, l, code }: { v: V["telegram"]; l?: Last["telegram"]; code: string }) {
  const [t, set] = useState(""), [c] = useState(code), { busy, msg, act } = useAct();
  return <section className="card"><h2 className="h3">Telegram</h2><State on={v.on} l={l} /><p>Free. The full message arrives on your phone in seconds.</p>
    {v.who ? <p>Connected to <b>{v.who}</b>.</p> : <ol className="alo"><li>In Telegram, open <Out href="https://t.me/BotFather">BotFather</Out>, send <code className="m">/newbot</code> and follow its two questions.</li><li>Copy the key it gives you and paste it below.</li><li>Open your new bot, press Start and send it this number: <code className="m">{c}</code></li><li>Press Connect.</li></ol>}
    <label>Bot key<small>{v.has ? "Saved and hidden. Paste a new one only to change it." : "Keep it private. It is stored encrypted."}</small><input className="in" type="password" autoComplete="off" value={t} onChange={(e) => set(e.target.value)} /></label>{v.who && t && <p>Send <code className="m">{c}</code> to the new bot, then press Connect.</p>}
    <div className="acts">{(!v.who || t) && <button type="button" className="ab1 on" disabled={busy} onClick={() => act(() => A.connectTelegram(t, c), () => set(""))}>Connect</button>}{v.who && !t && <><button type="button" className="ab1" disabled={busy} onClick={() => act(() => A.tryAlert("telegram"))}>Send a test</button><button type="button" className="ab1" disabled={busy} onClick={() => act(() => A.saveAlert("telegram", { on: !v.on }))}>{v.on ? "Turn off" : "Turn on"}</button></>}</div><Note m={msg} /></section>;
}
const HOSTS: [string, string, number][] = [["Gmail", "smtp.gmail.com", 465], ["Hostinger", "smtp.hostinger.com", 465], ["Zoho India", "smtp.zoho.in", 465]];
function Email({ v, l }: { v: V["email"]; l?: Last["email"] }) {
  const [f, set] = useState({ ...v, port: v.port || 465 }), { busy, msg, act } = useAct(), ch = (k: string) => (e: { target: { value: string } }) => set({ ...f, [k]: e.target.value });
  const known = HOSTS.some((h) => h[1] === f.host), site = HOSTS.find((h) => h[1] === f.host)?.[0];
  return <section className="card"><h2 className="h3">Email</h2><State on={v.on} l={l} /><p>You get the full message, and the visitor gets a thank-you. Press Reply in the email to answer.</p>
    <p className="mst"><b>1</b>Where is your mailbox?</p><div className="acts">{HOSTS.map(([n, h, p]) => <button key={h} type="button" className="ab1" aria-pressed={f.host === h} onClick={() => set({ ...f, host: h, port: p })}>{n}</button>)}</div>{f.host === "smtp.gmail.com" && <p>Gmail needs an <Out href="https://myaccount.google.com/apppasswords">app password</Out>, not your normal one.</p>}
    <details key={known ? "k" : "o"} open={!!f.host && !known}><summary>Other mail server</summary><div className="fs"><label>Mail server<input className="in" autoCapitalize="none" value={f.host} placeholder="smtp.example.com" onChange={ch("host")} /></label><label>Port<input className="in" inputMode="numeric" value={f.port} onChange={(e) => set({ ...f, port: Number(e.target.value.replace(/\D/g, "")) })} /></label></div></details>
    <p className="mst"><b>2</b>Sign in to it</p><div className="fs"><label>Send from<input className="in" type="email" autoComplete="off" placeholder="you@yourdomain.com" value={f.user} onChange={ch("user")} /></label><label>Email password<input className="in" type="password" autoComplete="new-password" value={f.pass} onChange={ch("pass")} /><small>{v.has ? "Saved and hidden. Type a new one only to change it." : `The password of ${site ? `your ${site} mailbox` : "that mailbox"}. It is stored encrypted.`}</small></label></div>
    <p className="mst"><b>3</b>Who gets the messages?</p><label>Send alerts to<input className="in" type="email" autoComplete="off" placeholder="you@yourdomain.com" value={f.to} onChange={ch("to")} /></label>
    <div className="acts"><button type="button" className="ab1 on" disabled={busy} onClick={() => act(() => A.saveAlert("email", { ...f, on: true }), () => set({ ...f, pass: "" }))}>{v.on ? "Save" : "Save and turn on"}</button>{v.has && <button type="button" className="ab1" disabled={busy} onClick={() => act(() => A.tryAlert("email"))}>Send a test</button>}{v.on && <button type="button" className="ab1" disabled={busy} onClick={() => act(() => A.saveAlert("email", { ...f, on: false }))}>Turn off</button>}</div><Note m={msg} /></section>;
}
function Push({ v, l }: { v: V["push"]; l?: Last["push"] }) {
  const { busy, msg, act } = useAct();
  return <section className="card"><h2 className="h3">Phone alert</h2><State on={v.on} l={l} /><p>A free replacement for SMS, without an account. It only says that a message arrived, never who sent it.</p>
    {v.topic && <ol className="alo"><li>Install the free <Out href="https://ntfy.sh/">ntfy</Out> app on your phone.</li><li>Press + and subscribe to this name. Keep it private: <code className="m">{v.topic}</code></li><li>Send a test.</li></ol>}
    <div className="acts"><button type="button" className={`ab1 ${v.on ? "" : "on"}`} disabled={busy} onClick={() => act(() => A.saveAlert("push", { on: !v.on }))}>{v.on ? "Turn off" : "Turn on"}</button>{v.topic && <button type="button" className="ab1" disabled={busy} onClick={() => act(() => A.tryAlert("push"))}>Send a test</button>}</div><Note m={msg} /></section>;
}
/** Both emails, filled with an example. The frames can't run scripts. */
export function MailViews({ team, visitor, on }: { team: { subject: string; html: string }; visitor: { subject: string; html: string }; on: boolean }) {
  const one = (h: string, note: React.ReactNode, m: { subject: string; html: string }) => <section className="card"><h2 className="h3">{h}</h2><p>{note}</p><p>Subject: <b>{m.subject}</b></p><iframe className="mlv" sandbox="" title={`${h}, example`} srcDoc={m.html} /></section>;
  return <><h2 className="mlh">How the emails look</h2><div className="alg">{one("Email to you", "Arrives when someone sends a form or a chat message.", team)}{one("Email to the visitor", <>{on ? "Sent right after their message. " : "Turned off. "}Change the words under <a href="/admin/settings/">Settings</a>, Email to visitors.</>, visitor)}</div></>;
}
