import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/content";
import { cleanTheme } from "@/lib/theme";
import { Design } from "@/components/admin/Design";
export default async function Page() { await requireUser("settings"); const s = await getSettings(); return <><h1>Design</h1><p>Colours, fonts and shape for the entire website, including this admin.</p><Design theme={cleanTheme(s.theme)} saved={s.palettes} canUndo={s.themePast.length > 0} /></>; }
