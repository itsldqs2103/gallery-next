import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";
import RegisterClient from "./register-client";

async function RegisterContent() {
  const user = await getAuthenticatedUser();

  if (user) {
    redirect("/");
  }

  return <RegisterClient />;
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <RegisterContent />
    </Suspense>
  );
}
