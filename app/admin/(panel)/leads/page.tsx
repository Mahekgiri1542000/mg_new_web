import { requireUser } from "@/lib/auth";
import { readLeads } from "@/lib/leads";
import { Leads } from "@/components/admin/Entries";
export default async function Page({ searchParams }: { searchParams: Promise<{ open?: string }> }) { await requireUser("leads"); const open = Number((await searchParams).open) || 0; return <Leads open={open} rows={await readLeads(1000)} />; }
