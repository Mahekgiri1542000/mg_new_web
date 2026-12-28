import { requireUser } from "@/lib/auth";
import { all } from "@/lib/db";
import { can } from "@/lib/roles";
import { MediaGrid } from "@/components/admin/Media";
export default async function Page() { const u = await requireUser("media"); return <><h1>Media</h1><MediaGrid canDelete={can(u.role, "publish")} items={await all<any>("SELECT id,src,name,alt,w,h,size FROM media ORDER BY id DESC")} /></>; }
