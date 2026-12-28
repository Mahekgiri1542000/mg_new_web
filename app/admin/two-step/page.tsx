import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { needsTwoStep } from "@/lib/roles";
import { Gate } from "@/components/admin/Gate";
import { FirstTwoStep } from "@/components/admin/Forms";
/** Shown after sign-in to people whose role needs two-step sign-in and who have not set it up. */
export default async function Page() {
  const u = await getUser(); if (!u) redirect("/admin/login/"); if (u.must_change) redirect("/admin/welcome/"); if (!needsTwoStep(u.role)) redirect("/admin/");
  return <Gate><FirstTwoStep email={u.email} /></Gate>;
}
