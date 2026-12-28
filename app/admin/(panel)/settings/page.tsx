import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/content";
import { SettingsForm } from "@/components/admin/Forms";
export default async function Page() { await requireUser("settings"); return <><h1>Settings</h1><SettingsForm s={await getSettings()} /></>; }
