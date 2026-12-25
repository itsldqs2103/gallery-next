import { cookies } from "next/headers";

import { getAuthenticatedUser, hashSessionToken, sessionCookieName } from "@/lib/auth";
import { deleteSession } from "@/lib/db";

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
