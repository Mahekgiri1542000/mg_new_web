"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import * as A from "@/app/admin/actions";
import { ROLES, type Role } from "@/lib/roles";
import { Art } from "@/components/site/A";
import { LINK_FIELDS, MENU_FIELDS, MENU_TEXT, SETTING_GROUPS, SITE_FIELDS, type Settings } from "@/lib/settings";
import { Fields } from "./Fields";
import { Note, Secret, Sure, useAct, when } from "./ui";

/** Sign-in: a short welcome on the left, the form on the right. */
export function LoginForm() {
  const [f, set] = useState({ email: "", password: "", code: "" }), [need, setNeed] = useState(false), [backup, setBackup] = useState(false), [done, setDone] = useState(false), { busy, msg, setMsg, act } = useAct(), router = useRouter();
  const change = (k: string) => (e: { target: { value: string } }) => { set({ ...f, [k]: e.target.value }); setMsg(null); };
  return <Pass title={done ? "Welcome back" : need ? "Now your code" : "Sign in"} text={need ? "Open your authenticator app and enter the newest code." : "Write, edit and publish everything on your website from here."} art={need ? "plug" : "bot"}>
    <form method="post" className="inv" onSubmit={(e) => { e.preventDefault(); act(() => A.login(f), (r) => { if (r.needCode) setNeed(true); else { setDone(true); router.replace("/admin/"); } }); }}>
      {!need ? <><label>Email or username<input className="in" type="text" autoCapitalize="none" spellCheck={false} autoComplete="username" required value={f.email} onChange={change("email")} /></label><label>Password<input className="in" type="password" autoComplete="current-password" required value={f.password} onChange={change("password")} /></label></>
        : backup ? <label key="b">Backup code<small>One of the ten codes you saved. Each works once.</small><input className="in code" autoComplete="off" autoFocus maxLength={12} placeholder="ABCDE-12345" value={f.code} onChange={change("code")} /></label>
        : <label key="c">6-digit code<small>From your authenticator app.</small><input className="in code" inputMode="numeric" autoComplete="one-time-code" autoFocus maxLength={7} placeholder="000000" value={f.code} onChange={change("code")} /></label>}
      <button className="btn" disabled={busy || done}>{busy || done ? "Checking…" : need ? "Check the code" : "Sign in"}</button><Note m={msg} />
      {need && <div className="acts"><button type="button" className="bk2" onClick={() => { setBackup(!backup); set({ ...f, code: "" }); setMsg(null); }}>{backup ? "Use my app instead" : "Lost your phone? Use a backup code"}</button><button type="button" className="bk2" onClick={() => { setNeed(false); setBackup(false); set({ ...f, password: "", code: "" }); setMsg(null); }}>Start again</button></div>}
    </form></Pass>;
}
export function Pass(p: { title: string; text: string; art: string; children: React.ReactNode }) {
  return <section className="gate2"><div><Art key={p.art} k={p.art} eager /><h1 className="h1">{p.title}</h1><p className="lead">{p.text}</p></div>{p.children}</section>;
}
export function Codes({ codes, onDone, label }: { codes: string[]; onDone: () => void; label: string }) {
  const [c, set] = useState(false), [ok, setOk] = useState(false);
  return <div className="codes"><h2 className="h3">Save your backup codes</h2><p>If you lose your phone, one of these lets you in. Each works once. They are shown only now, so print them or keep them in a password manager.</p><ul>{codes.map((x) => <li key={x}><code className="m">{x}</code></li>)}</ul><div className="acts"><button type="button" className="ab1" onClick={() => navigator.clipboard?.writeText(codes.join("\n")).then(() => set(true), () => {})}>{c ? "Copied" : "Copy all"}</button><button type="button" className="ab1" onClick={() => window.print()}>Print</button></div><label className="tgl"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} />I saved these codes</label><button type="button" className="ab1 on" disabled={!ok} onClick={onDone}>{label}</button></div>;
}
export function TwoStepSetup({ onDone, label }: { onDone: () => void; label: string }) {
  const [s, set] = useState<{ qr: string; secret: string } | null>(null), [codes, setCodes] = useState<string[] | null>(null), [v, setV] = useState(""), { busy, msg, act } = useAct();
  if (codes) return <Codes codes={codes} onDone={onDone} label={label} />;
  if (!s) return <div><p style={{ marginBottom: 18 }}>You need an authenticator app on your phone, such as Google Authenticator, Microsoft Authenticator or Authy.</p><button type="button" className="ab1 on" disabled={busy} onClick={() => act(A.startTwoStep, (r) => set({ qr: r.qr as string, secret: r.secret as string }))}>{busy ? "Preparing…" : "Show my QR code"}</button><Note m={msg} /></div>;
  return <form method="post" onSubmit={(e) => { e.preventDefault(); act(() => A.confirmTwoStep(v), (r) => setCodes(r.codes as string[])); }}><p>Scan this with your app, then enter the code it shows.</p><img className="qr" src={s.qr} width={240} height={240} alt="QR code for your authenticator app" /><p>Can&apos;t scan? Enter this key: <code className="m" style={{ overflowWrap: "anywhere" }}>{s.secret}</code></p><label>6-digit code<input className="in code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} placeholder="000000" value={v} onChange={(e) => setV(e.target.value)} /></label><button className="ab1 on" disabled={busy}>{busy ? "Checking…" : "Turn on"}</button><Note m={msg} /></form>;
}
export function FirstTwoStep({ email }: { email: string }) {
  const router = useRouter();
  return <Pass title="One more lock" text="Your role can change the whole site, so signing in needs your phone as well as your password." art="plug"><div className="inv setup"><TwoStepSetup label="Open the admin" onDone={() => { router.replace("/admin/"); router.refresh(); }} /></div></Pass>;
}
export function PasswordForm({ first }: { first?: boolean }) {
  const blank = { current: "", next: "", again: "" }, [f, set] = useState(blank), { busy, msg, setMsg, act } = useAct(), router = useRouter();
  return <form method="post" onSubmit={(e) => { e.preventDefault(); if (f.next !== f.again) return setMsg({ ok: false, note: "The two new passwords don't match." }); act(() => A.changePassword(f), () => { set(blank); if (first) router.replace("/admin/"); }); }}>
    {!first && <label>Current password<input className="in" type="password" autoComplete="current-password" required value={f.current} onChange={(e) => set({ ...f, current: e.target.value })} /></label>}
    <label>New password<small>At least 12 characters. A few unrelated words work well.</small><input className="in" type="password" autoComplete="new-password" required value={f.next} onChange={(e) => set({ ...f, next: e.target.value })} /></label><label>New password again<input className="in" type="password" autoComplete="new-password" required value={f.again} onChange={(e) => set({ ...f, again: e.target.value })} /></label>
    <button className="ab1 on" disabled={busy}>{busy ? "Saving…" : "Save password"}</button><Note m={msg} /></form>;
}
export function TwoStep({ on, left, required }: { on: boolean; left: number; required: boolean }) {
  const [v, setV] = useState(""), [code, setCode] = useState(""), [codes, setCodes] = useState<string[] | null>(null), [fresh, setFresh] = useState(false), { busy, msg, act } = useAct(), router = useRouter();
  if (codes) return <Codes codes={codes} label="Done" onDone={() => setCodes(null)} />;
  if (!on || fresh) return <>{!fresh && <p style={{ marginBottom: 14 }}>Off. Turn it on so a stolen password alone can&apos;t open your account.</p>}<div onSubmitCapture={() => setFresh(true)}><TwoStepSetup label="Done" onDone={() => { setFresh(false); router.refresh(); }} /></div></>;
  return <form method="post" onSubmit={(e) => { e.preventDefault(); act(() => A.freshBackupCodes(v, code), (r) => { setV(""); setCode(""); setCodes(r.codes as string[]); }); }}><p><b>On.</b> {left} of 10 backup codes left.{required && " Your role needs it, so it can be moved to a new phone but not switched off."}</p><label>Your password<input className="in" type="password" autoComplete="current-password" value={v} onChange={(e) => setV(e.target.value)} /></label><label>Code from your app<small>Or one of your backup codes.</small><input className="in code" autoComplete="one-time-code" maxLength={12} placeholder="000000" value={code} onChange={(e) => setCode(e.target.value)} /></label><div className="acts"><button className="ab1" disabled={busy || !v || !code}>Make new backup codes</button><button type="button" className="ab1" disabled={busy || !v || !code} onClick={() => act(() => A.stopTwoStep(v, code), () => { setV(""); setCode(""); })}>{required ? "Move to a new phone" : "Turn off"}</button></div><Note m={msg} /></form>;
}
export function UsernameForm({ value }: { value: string }) {
  const [v, set] = useState(value), { busy, msg, act } = useAct();
  return <form method="post" onSubmit={(e) => { e.preventDefault(); act(() => A.setUsername(v)); }}><label>Username<small>Optional. You can sign in with this instead of your email.</small><input className="in" autoCapitalize="none" autoComplete="off" value={v} onChange={(e) => set(e.target.value)} /></label><button className="ab1" disabled={busy}>Save username</button><Note m={msg} /></form>;
}
export function SignOutOthers() { const { busy, msg, act } = useAct(); return <><button type="button" className="ab1" disabled={busy} onClick={() => act(A.signOutOthers)}>Sign out other devices</button><Note m={msg} /></>; }

type Menus = Pick<Settings, "header" | "footerPages" | "footerServices" | "menuServices" | "menuWork" | "menuText">;
export function MenusForm({ menus, paths }: { menus: Menus; paths: { path: string; title: string; name: string; art: string; note: string; image: string }[] }) {
  const [v, set] = useState<Record<string, any>>(menus), { busy, msg, act } = useAct();
  const make = (key: string, p: (typeof paths)[number]) => key === "menuServices" ? { group: v.menuServices.at(-1)?.group ?? "", label: p.name, note: p.note, href: p.path, art: p.art, points: [] } : key === "menuWork" ? { label: p.name, note: p.note, href: p.path, image: p.image } : { label: p.name, href: p.path, menu: "" };
  const quick = (key: string) => <select className="in" aria-label="Add a page to this menu" value="" onChange={(e) => { const p = paths.find((x) => x.path === e.target.value); if (p) set({ ...v, [key]: [...v[key], make(key, p)] }); }}><option value="">+ Add one of your pages…</option>{paths.filter((p) => key !== "menuWork" || p.path.startsWith("/work/")).map((p) => <option key={p.path} value={p.path}>{p.title} ({p.path})</option>)}</select>;
  const card = (key: string, title: string, hint: string, itemLabel: string, fields: typeof LINK_FIELDS) => <div className="card big"><Fields fields={[{ key, label: title, help: hint, kind: "list", itemLabel, fields }]} value={v} onChange={set} />{quick(key)}</div>;
  return <>{card("header", "Main menu", "The links at the top. Set “Opens” to show a large panel under a link.", "Link", LINK_FIELDS)}
    <div className="two">{card("menuServices", "Services panel", "Opens under a link set to “Services panel”.", "Service", MENU_FIELDS)}{card("menuWork", "Work panel", "Websites with pictures. Opens under a link set to “Work panel”. Four fit best.", "Website", SITE_FIELDS)}</div>
    <div className="card"><h2 className="h3">Text in the panels</h2><p className="hint">The case study is the large picture in the Work panel.</p><Fields fields={MENU_TEXT} value={v.menuText} onChange={(n) => set({ ...v, menuText: n })} /></div>
    <div className="two">{card("footerServices", "Footer: Services", "First list in the footer.", "Link", LINK_FIELDS.slice(0, 2))}{card("footerPages", "Footer: Agency", "Second list in the footer.", "Link", LINK_FIELDS.slice(0, 2))}</div>
    <div className="acts sv"><button type="button" className="ab1 on" disabled={busy} onClick={() => act(() => A.saveMenus(v))}>{busy ? "Saving…" : "Save menus"}</button><Note m={msg} /></div></>;
}
export function SettingsForm({ s }: { s: Settings }) {
  const [k, setK] = useState(0), [v, set] = useState<any>(s), { busy, msg, setMsg, act } = useAct(), g = SETTING_GROUPS[k];
  return <><div className="tabs" role="tablist">{SETTING_GROUPS.map((x, i) => <button key={x.key} type="button" role="tab" aria-selected={i === k} onClick={() => { setK(i); setMsg(null); }}>{x.name}</button>)}</div><div className="card" role="tabpanel"><p className="hint">{g.note}</p><Fields key={g.key} fields={g.fields} value={v[g.key]} onChange={(n) => set({ ...v, [g.key]: n })} /></div><div className="acts sv"><button type="button" className="ab1 on" disabled={busy} onClick={() => act(() => A.saveSettings(g.key, v[g.key]))}>{busy ? "Saving…" : `Save ${g.name.toLowerCase()}`}</button><Note m={msg} /></div></>;
}
export function Redirects({ rows }: { rows: { id: number; source: string; target: string }[] }) {
  const [f, set] = useState({ a: "", b: "" }), { busy, msg, act } = useAct();
  return <><form method="post" className="card inline" onSubmit={(e) => { e.preventDefault(); act(() => A.addRedirect(f.a, f.b), () => set({ a: "", b: "" })); }}><label>Old address<input className="in" placeholder="/old-page/" value={f.a} onChange={(e) => set({ ...f, a: e.target.value })} /></label><label>New address<input className="in" placeholder="/new-page/" value={f.b} onChange={(e) => set({ ...f, b: e.target.value })} /></label><button className="ab1 on" disabled={busy}>Add redirect</button></form><Note m={msg} />
    <div className="tw"><table className="tb"><thead><tr><th>Old address</th><th>Goes to</th><th><span className="vh">Actions</span></th></tr></thead><tbody>{rows.map((r) => <tr key={r.id}><td className="m" data-l="Old">{r.source}</td><td className="m" data-l="Goes to">{r.target}</td><td className="ra"><Sure label="Delete" ask="Click again to delete" busy={busy} onYes={() => act(() => A.deleteRedirect(r.id))} /></td></tr>)}</tbody></table></div></>;
}
type U = { id: number; username: string | null; email: string; name: string; role: Role; active: number; totp_on: number; last_login: number };
export function People({ rows, me }: { rows: U[]; me: number }) {
  const blank = { name: "", email: "", username: "", role: "editor" }, [f, set] = useState(blank), [sec, setSec] = useState<{ value: string; email: string } | null>(null), { busy, msg, act } = useAct();
  return <><form method="post" className="card inline" onSubmit={(e) => { e.preventDefault(); act(() => A.createUser(f), (r) => { setSec({ value: r.password as string, email: f.email }); set(blank); }); }}><label>Name<input className="in" value={f.name} onChange={(e) => set({ ...f, name: e.target.value })} /></label><label>Email<input className="in" type="email" value={f.email} onChange={(e) => set({ ...f, email: e.target.value })} /></label><label>Username, optional<input className="in" autoCapitalize="none" value={f.username} onChange={(e) => set({ ...f, username: e.target.value })} /></label><label>Role<select className="in" value={f.role} onChange={(e) => set({ ...f, role: e.target.value })}>{Object.entries(ROLES).map(([k, r]) => <option key={k} value={k}>{r.name}</option>)}</select></label><button className="ab1 on" disabled={busy}>Add person</button><p className="hint">{ROLES[f.role as Role].note}</p></form><Note m={msg} />{sec && <Secret {...sec} />}
    <div className="tw"><table className="tb"><thead><tr><th>Person</th><th>Role</th><th>Two-step</th><th>Last sign-in</th><th><span className="vh">Actions</span></th></tr></thead><tbody>{rows.map((u) => <tr key={u.id} className={u.active ? "" : "off"}><td><b>{u.name}{u.id === me && " (you)"}</b><br />{u.email}{u.username && <><br /><span className="m mut">{u.username}</span></>}</td><td data-l="Role">{u.id === me ? ROLES[u.role].name : <select className="in" aria-label={`Role of ${u.name}`} value={u.role} disabled={busy} onChange={(e) => act(() => A.updateUser(u.id, { role: e.target.value }))}>{Object.entries(ROLES).map(([k, r]) => <option key={k} value={k}>{r.name}</option>)}</select>}</td><td data-l="Two-step">{u.totp_on ? "On" : "Off"}</td><td data-l="Last sign-in">{when(u.last_login) || "Never"}</td><td className="ra">{u.id !== me && <><button type="button" className="ab1" disabled={busy} onClick={() => act(() => A.updateUser(u.id, { active: !u.active }))}>{u.active ? "Turn off access" : "Turn on access"}</button><Sure label="Reset sign-in" ask="Click again to reset" busy={busy} onYes={() => act(() => A.resetUser(u.id), (r) => setSec({ value: r.password as string, email: u.email }))} /><Sure label="Delete" ask="Click again to delete" busy={busy} onYes={() => act(() => A.deleteUser(u.id))} /></>}</td></tr>)}</tbody></table></div></>;
}
export function Order({ id, first, last, title }: { id: number; first: boolean; last: boolean; title: string }) { const { busy, act } = useAct(); return <><button type="button" className="ic" aria-label={`Move ${title} up`} disabled={busy || first} onClick={() => act(() => A.moveItem(id, -1))}>↑</button><button type="button" className="ic" aria-label={`Move ${title} down`} disabled={busy || last} onClick={() => act(() => A.moveItem(id, 1))}>↓</button></>; }
