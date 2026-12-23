import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";
import GalleryClient from "./gallery-client";

export default async function Home() {
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect("/login");
  }

  return <GalleryClient />;
}
