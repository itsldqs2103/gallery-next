import { addImage, getImages } from "@/lib/gallery-db";
import { getAuthenticatedUser } from "@/lib/auth";
import { parseImageUrl } from "@/lib/image-url";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return Response.json({ error: "Sign in to view images." }, { status: 401 });
  }

  return Response.json({ images: await getImages(user.user_id) });
}

export async function POST(request) {
  try {
    const user = await getAuthenticatedUser(request);

    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("image");

    if (!file || typeof file.arrayBuffer !== "function") {
      return Response.json(
        { error: "Please select an image." },
        { status: 400 },
      );
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "image/avif",
    ];

    if (!allowedTypes.includes(file.type)) {
      return Response.json(
        { error: "Unsupported image format." },
        { status: 400 },
      );
    }

    const MAX_FILE_SIZE = 5 * 1024 * 1024;

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return Response.json({ error: "Invalid image size." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const image = await addImage(
      {
        buffer,
        mimeType: file.type,
        fileName: file.name,
      },
      user.user_id,
    );

    return Response.json({ image }, { status: 201 });
  } catch (error) {
    console.error("Image upload failed:", error);

    return Response.json({ error: "Could not upload image." }, { status: 500 });
  }
}
