import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";
import RegisterClient from "./register-client";

export default async function RegisterPage() {
  const user = await getAuthenticatedUser();

  if (user) {
    redirect("/");
  }

  return <RegisterClient />;
}
