import { requireUser } from "@/lib/auth";
import { all } from "@/lib/db";
import { Leads } from "@/components/admin/Entries";
export default async function Page() { await requireUser("leads"); return <><h1>Form entries</h1><p>Everything people send through your forms is stored here until you delete it.</p><Leads rows={await all<any>("SELECT * FROM leads ORDER BY id DESC LIMIT 1000")} /></>; }
