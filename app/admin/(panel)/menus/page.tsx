import { requireUser } from "@/lib/auth";
import { allLive, getSettings } from "@/lib/content";
import { MenusForm } from "@/components/admin/Forms";
export default async function Page() { await requireUser("menus"); const s = await getSettings(); return <><h1>Menus</h1><MenusForm header={s.header} footerPages={s.footerPages} paths={(await allLive()).filter((i) => i.type !== "work" && i.type !== "post").map((i) => ({ path: i.path, title: i.title }))} /></>; }
