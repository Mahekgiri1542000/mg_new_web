import { requireUser } from "@/lib/auth";
import { all } from "@/lib/db";
import { Leads } from "@/components/admin/Forms";
export default async function Page() { await requireUser("leads"); return <><h1>Leads</h1><Leads rows={await all<any>("SELECT * FROM leads ORDER BY id DESC LIMIT 300")} /></>; }
