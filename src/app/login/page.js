import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";
import LoginClient from "./login-client";
import Loading from "../../components/loading";

async function LoginContent() {
  const user = await getAuthenticatedUser();

  if (user) {
    redirect("/");
  }

  return <LoginClient />;
}

export default function LoginPage() {
  return (
    <Suspense fallback={<Loading />}>
      <LoginContent />
    </Suspense>
  );
}
