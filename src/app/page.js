import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";
import GalleryClient from "./gallery-client";
import Loading from "../components/loading";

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
