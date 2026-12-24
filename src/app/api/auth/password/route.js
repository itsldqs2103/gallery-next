import { getAuthenticatedUser, hashPassword, verifyPassword } from "@/lib/auth";
import { getUserByUsername, updatePassword } from "@/lib/gallery-db";

export async function POST(request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return Response.json(
      { error: "Sign in to change your password." },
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

  const currentPassword =
    typeof body?.currentPassword === "string" ? body.currentPassword : "";
  const newPassword =
    typeof body?.newPassword === "string" ? body.newPassword : "";
  const confirmPassword =
    typeof body?.confirmPassword === "string" ? body.confirmPassword : "";

  if (!currentPassword) {
    return Response.json(
      { error: "Enter your current password." },
      { status: 400 },
    );
  }
  if (!newPassword || newPassword.length < 8 || newPassword.length > 1024) {
    return Response.json(
      { error: "Password must be between 8 and 1024 characters." },
      { status: 400 },
    );
  }
  if (newPassword !== confirmPassword) {
    return Response.json({ error: "Passwords do not match." }, { status: 400 });
  }

  const account = await getUserByUsername(user.username);
  if (!(await verifyPassword(currentPassword, account))) {
    return Response.json(
      { error: "Invalid current password." },
      { status: 401 },
    );
  }

  const passwordData = await hashPassword(newPassword);
  await updatePassword(user.user_id, passwordData.salt, passwordData.hash);
  return Response.json({ passwordChanged: true });
}
