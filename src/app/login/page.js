import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";
import LoginClient from "./login-client";

export default async function LoginPage() {
  const user = await getAuthenticatedUser();

  if (user) {
    redirect("/");
  }

  return <LoginClient />;
}
