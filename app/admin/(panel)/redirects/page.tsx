import { requireUser } from "@/lib/auth";
import { all } from "@/lib/db";
import { Redirects } from "@/components/admin/Forms";
export default async function Page() { await requireUser("redirects"); return <><h1>Redirects</h1><p>Send visitors and search engines from an old address to a new one. Changing the address of a published page adds one for you.</p><Redirects rows={await all<any>("SELECT id,source,target FROM redirects ORDER BY id DESC")} /></>; }
