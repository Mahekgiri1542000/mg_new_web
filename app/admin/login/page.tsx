import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { Logo } from "@/components/site/A";
import { LoginForm } from "@/components/admin/Forms";
export default async function Page() {
  if (await getUser()) redirect("/admin/");
  return <main className="pg adm gate"><div><div className="gl0"><Logo /><span className="m">~/mahekgiri/admin</span></div><h1>Sign in</h1><LoginForm /></div></main>;
}
