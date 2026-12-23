import { getAuthenticatedUser, verifyPassword } from "@/lib/auth";
import { getUserByUsername, updateUsername } from "@/lib/gallery-db";

export async function POST(request) {
  const user = await getAuthenticatedUser();

  if (!user) {
    return Response.json(
      { error: "Sign in to change your username." },
      { status: 401 },
    );
  }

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

  if (!username || username.length < 3 || username.length > 64) {
    return Response.json(
      { error: "Username must be between 3 and 64 characters." },
      { status: 400 },
    );
  }

  if (!password) {
    return Response.json(
      { error: "Enter your current password." },
      { status: 400 },
    );
  }

  const account = await getUserByUsername(user.username);

  if (!(await verifyPassword(password, account))) {
    return Response.json(
      { error: "Invalid current password." },
      { status: 401 },
    );
  }

  // Allow the user to keep their current username.
  if (username.toLowerCase() === user.username.toLowerCase()) {
    return Response.json({ user: { username: user.username } });
  }

  // Check availability only when changing to a different username.
  if (await getUserByUsername(username)) {
    return Response.json(
      { error: "That username is already taken." },
      { status: 409 },
    );
  }

  try {
    await updateUsername(user.user_id, username);

    return Response.json({ user: { username } });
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
