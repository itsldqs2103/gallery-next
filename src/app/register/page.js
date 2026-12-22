import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";
import { Skeleton } from "@/components/ui/skeleton";
import RegisterClient from "./register-client";

export default async function RegisterPage() {
  return (
    <Suspense fallback={<RegisterFallback />}>
      <LocalizedRegister />
    </Suspense>
  );
}

async function LocalizedRegister() {
  const user = await getAuthenticatedUser();
  if (user) redirect("/");

  return <RegisterClient />;
}

function RegisterFallback() {
  return (
    <main className="flex flex-1 items-center justify-center py-8 text-foreground sm:py-12">
      <section aria-busy="true" className="w-full max-w-4xl">
        <div className="mx-auto grid gap-4 overflow-hidden rounded-[2rem] border border-white/10 bg-card/85 py-4 ring-1 ring-foreground/10 shadow-[0_24px_80px_-40px_rgba(0,0,0,0.9)] md:grid-cols-2">
          <div className="relative flex min-h-72 flex-col items-start gap-6 bg-linear-to-br from-primary/9 via-card to-emerald-300/4 px-7 pb-8 pt-7 sm:px-9 sm:pb-10 sm:pt-9">
            <Skeleton className="size-12 rounded-2xl bg-primary/10" />
            <div className="mt-auto min-w-0 w-full space-y-3">
              <div className="space-y-1">
                <Skeleton className="h-7 w-64 max-w-full rounded-lg" />
                <Skeleton className="h-7 w-36 max-w-full rounded-lg" />
              </div>
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-72 max-w-full rounded-md" />
                <Skeleton className="h-4 w-56 max-w-full rounded-md" />
              </div>
            </div>
          </div>
          <div className="flex items-center border-t border-white/8 px-6 py-7 sm:px-8 sm:py-9 md:border-l md:border-t-0">
            <div className="grid w-full gap-4">
              {[0, 1, 2].map((field) => (
                <div className="grid gap-1.5" key={field}>
                  <Skeleton className="h-3 w-24 rounded-md" />
                  <Skeleton className="h-12 w-full rounded-xl" />
                </div>
              ))}
              <Skeleton className="h-9 w-full rounded-xl" />
              <Skeleton className="h-3 w-48 justify-self-center rounded-md" />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
