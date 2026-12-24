import { deleteImage } from "@/lib/gallery-db";
import { getAuthenticatedUser } from "@/lib/auth";

export async function DELETE(_request, context) {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return Response.json(
        { error: "Sign in to delete images." },
        { status: 401 },
      );
    }

    const { imageId } = await context.params;
    const deleted = await deleteImage(imageId, user.user_id);

    if (!deleted) {
      return Response.json(
        { error: "Image not found or not owned by you." },
        { status: 404 },
      );
    }

    return Response.json({ deleted: true });
  } catch (error) {
    console.error("Image deletion error:", error);

    return Response.json({ error: "Failed to delete image." }, { status: 500 });
  }
}
