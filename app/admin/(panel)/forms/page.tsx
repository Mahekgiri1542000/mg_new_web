import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/content";
import { FormBuilder } from "@/components/admin/FormBuilder";
export default async function Page() { await requireUser("settings"); return <><h1>Forms</h1><p>Add, remove and reorder fields, or make a new form. Answers arrive under ./form-entries.</p><FormBuilder forms={(await getSettings()).forms} /></>; }
