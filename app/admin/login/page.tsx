import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { Gate } from "@/components/admin/Gate";
import { LoginForm } from "@/components/admin/Forms";
export default async function Page() {
  if (await getUser()) redirect("/admin/");
  return <Gate><LoginForm /></Gate>;
}
