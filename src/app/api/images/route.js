import { addImage, getImages } from "@/lib/gallery-db";
import { getAuthenticatedUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return Response.json(
        { error: "Sign in to view images." },
        { status: 401 },
      );
    }

    const images = await getImages(user.user_id);

    return Response.json({ images });
  } catch (error) {
    console.error("Get images error:", error);

    return Response.json({ error: "Failed to load images." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return Response.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { image_url } = await request.json();

    if (
      typeof image_url !== "string" ||
      !image_url.startsWith("https://") ||
      !image_url.includes(".public.blob.vercel-storage.com/")
    ) {
      return Response.json({ error: "Invalid image URL." }, { status: 400 });
    }

    const image = await addImage(image_url, user.user_id);

    return Response.json({ image });
  } catch (error) {
    console.error("Add image error:", error);

    return Response.json({ error: "Failed to save image." }, { status: 500 });
  }
}
