import { redirect } from "next/navigation";
import { Suspense } from "react";

import { getAuthenticatedUser } from "@/lib/auth";

import Loading from "../../components/loading";
import RegisterClient from "./client";

async function RegisterContent() {
  const user = await getAuthenticatedUser();

  if (user) {
    redirect("/");
  }

  return <RegisterClient />;
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<Loading />}>
      <RegisterContent />
    </Suspense>
  );
}
