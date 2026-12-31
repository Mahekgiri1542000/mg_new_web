import { requireUser } from "@/lib/auth";
import { all } from "@/lib/db";
import { Leads } from "@/components/admin/Entries";
export default async function Page({ searchParams }: { searchParams: Promise<{ open?: string }> }) { await requireUser("leads"); const open = Number((await searchParams).open) || 0; return <Leads open={open} rows={await all<any>("SELECT * FROM leads ORDER BY id DESC LIMIT 1000")} />; }
