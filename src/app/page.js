import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";
import { Skeleton } from "@/components/ui/skeleton";
import GalleryClient from "./gallery-client";

const skeletonCount = 5;

export default function Home() {
  return (
    <Suspense fallback={<GalleryFallback />}>
      <LocalizedGallery />
    </Suspense>
  );
}

async function LocalizedGallery() {
  await connection();
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");

  return <GalleryClient />;
}

function GalleryFallback() {
  return (
    <main className="flex flex-1 flex-col text-foreground">
      <div className="mx-auto w-full max-w-6xl flex-1">
        <section
          aria-busy="true"
          className="flex flex-col gap-4 rounded-2xl border border-white/9 bg-card/80 py-4 ring-1 ring-foreground/10 shadow-[0_20px_70px_-38px_rgba(0,0,0,0.8)]"
        >
          <div className="flex flex-row items-center gap-3 px-5 pb-0 pt-5 sm:px-6 sm:pt-6">
            <Skeleton className="size-10 shrink-0 rounded-xl bg-primary/10" />
            <div className="min-w-0 flex-1 space-y-2.5">
              <Skeleton className="h-3.5 w-28 rounded-md" />
              <Skeleton className="h-3 w-52 max-w-full rounded-md" />
            </div>
            <div className="ml-auto flex">
              <Skeleton className="h-9 w-32 rounded-full sm:w-40" />
            </div>
          </div>
          <div className="flex flex-col items-center gap-2.5 px-5 pb-5 pt-4 sm:flex-row sm:px-6 sm:pb-6">
            <Skeleton className="h-11 w-full flex-1 rounded-xl" />
            <Skeleton className="h-9 w-full rounded-xl sm:w-28" />
          </div>
        </section>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {Array.from({ length: skeletonCount }, (_, index) => (
            <div
              aria-hidden="true"
              className="overflow-hidden rounded-2xl border border-white/8 bg-card"
              key={index}
            >
              <Skeleton className="aspect-square w-full rounded-none" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
