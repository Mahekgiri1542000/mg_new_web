import { requireUser } from "@/lib/auth";
import { all } from "@/lib/db";
import { People } from "@/components/admin/Forms";
export default async function Page() { const u = await requireUser("users"); return <><h1>People</h1><p>Give each person their own sign-in and the smallest role they need.</p><People me={u.id} rows={await all<any>("SELECT id,username,email,name,role,active,totp_on,last_login FROM users ORDER BY id")} /></>; }
