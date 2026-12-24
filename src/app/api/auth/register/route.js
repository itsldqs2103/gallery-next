import { cookies } from "next/headers";
import { createUser, getUserByUsername } from "@/lib/gallery-db";
import {
  hashPassword,
  issueSession,
  sessionCookieName,
  sessionDurationSeconds,
} from "@/lib/auth";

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
  const confirmPassword =
    typeof body?.confirmPassword === "string" ? body.confirmPassword : "";

  if (!username || username.length < 3 || username.length > 64) {
    return Response.json(
      { error: "Username must be between 3 and 64 characters." },
      { status: 400 },
    );
  }
  if (!password || password.length < 8 || password.length > 1024) {
    return Response.json(
      { error: "Password must be between 8 and 1024 characters." },
      { status: 400 },
    );
  }
  if (password !== confirmPassword) {
    return Response.json({ error: "Passwords do not match." }, { status: 400 });
  }
  if (await getUserByUsername(username)) {
    return Response.json(
      { error: "That username is already taken." },
      { status: 409 },
    );
  }

  const passwordData = await hashPassword(password);

  try {
    const user = await createUser(
      username,
      passwordData.salt,
      passwordData.hash,
    );
    const token = await issueSession(user.user_id);
    const cookieStore = await cookies();
    cookieStore.set(sessionCookieName, token, {
      httpOnly: true,
      secure: new URL(request.url).protocol === "https:",
      sameSite: "lax",
      path: "/",
      maxAge: sessionDurationSeconds,
    });

    return Response.json(
      { user: { username: user.username } },
      { status: 201 },
    );
  } catch (error) {
    if (
      error?.code === "SQLITE_CONSTRAINT_UNIQUE" ||
      error?.extendedCode === "SQLITE_CONSTRAINT_UNIQUE"
    ) {
      return Response.json(
        { error: "That username is already taken." },
        { status: 409 },
      );
    }
    throw error;
  }
}
