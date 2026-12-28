import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { PasswordForm } from "@/components/admin/Forms";
export default async function Page() {
  const u = await getUser(); if (!u) redirect("/admin/login/"); if (!u.must_change) redirect("/admin/");
  return <main className="pg adm gate"><div><h1>Choose your password</h1><p style={{ marginBottom: 24 }}>Welcome, {u.name}. The password you were given works only once.</p><PasswordForm first /></div></main>;
}
