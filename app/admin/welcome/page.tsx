import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { Gate } from "@/components/admin/Gate";
import { Pass, PasswordForm } from "@/components/admin/Forms";
export default async function Page() {
  const u = await getUser(); if (!u) redirect("/admin/login/"); if (!u.must_change) redirect("/admin/");
  return <Gate><Pass title="Make it yours." text={`Welcome, ${u.name}. The password you were given works only once, so choose your own now.`} type="New password" line="At least 12 characters. A few unrelated words work well." from={u.email} stub="first visit" art="ai"><div className="inv w setup"><PasswordForm first /></div></Pass></Gate>;
}
