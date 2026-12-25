import { redirect } from "next/navigation";
import { Suspense } from "react";

import Loading from "@/components/loading";
import { getAuthenticatedUser } from "@/lib/auth";

import GalleryClient from "./client";

async function HomeContent() {
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect("/login");
  }

  return <GalleryClient />;
}

export default function Home() {
  return (
    <Suspense fallback={<Loading />}>
      <HomeContent />
    </Suspense>
  );
}
