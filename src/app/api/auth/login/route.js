import { cookies } from "next/headers";
import { getUserByUsername } from "@/lib/gallery-db";
import {
  issueSession,
  sessionCookieName,
  verifyPassword,
} from "@/lib/auth";

const REMEMBER_DURATION_SECONDS = 30 * 24 * 60 * 60;

export async function POST(request) {
  let body;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  const username =
    typeof body?.username === "string" ? body.username.trim() : "";

  const password = typeof body?.password === "string" ? body.password : "";

  const rememberLogin = body?.rememberLogin === true;

  if (
    !username ||
    username.length > 64 ||
    !password ||
    password.length > 1024
  ) {
    return Response.json(
      { error: "Enter a valid username and password." },
      { status: 400 },
    );
  }

  const user = await getUserByUsername(username);

  if (!(await verifyPassword(password, user))) {
    return Response.json(
      { error: "Invalid username or password." },
      { status: 401 },
    );
  }

  const token = await issueSession(user.user_id);

  const cookieStore = await cookies();

  cookieStore.set(sessionCookieName, token, {
    httpOnly: true,
    secure: new URL(request.url).protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: rememberLogin ? REMEMBER_DURATION_SECONDS : undefined,
  });

  return Response.json({
    user: { username: user.username },
  });
}
