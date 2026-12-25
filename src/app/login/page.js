import { redirect } from "next/navigation";
import { Suspense } from "react";

import { getAuthenticatedUser } from "@/lib/auth";

import Loading from "../../components/loading";
import LoginClient from "./client";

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
