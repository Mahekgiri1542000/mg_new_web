import { requireUser } from "@/lib/auth";
import { all } from "@/lib/db";
import { when } from "@/lib/when";
export default async function Page() { await requireUser("audit"); const rows = await all<any>("SELECT * FROM audit ORDER BY id DESC LIMIT 300"); return <><h1>Activity</h1><p>The last 300 sign-ins and changes.</p><div className="tw"><table className="tb"><thead><tr><th>When</th><th>Who</th><th>What</th><th>Network address</th></tr></thead><tbody>{rows.map((r) => <tr key={r.id}><td data-l="When">{when(r.created_at)}</td><td data-l="Who">{r.user_name ?? "Unknown"}</td><td data-l="What">{r.action}{r.detail && <><br /><span className="mut">{r.detail}</span></>}</td><td className="m" data-l="Network">{r.ip}</td></tr>)}</tbody></table></div></>; }
