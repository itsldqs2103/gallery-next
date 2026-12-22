import { cookies } from "next/headers";
import { deleteSession } from "@/lib/gallery-db";
import {
  getAuthenticatedUser,
  hashSessionToken,
  sessionCookieName,
} from "@/lib/auth";

export async function GET() {
  const user = await getAuthenticatedUser();
  return Response.json({ user: user ? { username: user.username } : null });
}

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookieName)?.value;
  if (token) await deleteSession(hashSessionToken(token));
  cookieStore.delete(sessionCookieName);
  return Response.json({ loggedOut: true });
}
