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
  const user = await getAuthenticatedUser();
  if (!user) {
    return Response.json({ error: "Sign in to add images." }, { status: 401 });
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

  const imageUrl =
    typeof body?.image_url === "string" ? body.image_url.trim() : "";
  const parsedUrl = parseImageUrl(imageUrl);
  if (!imageUrl || imageUrl.length > 2048) {
    return Response.json(
      { error: "Enter an image URL up to 2048 characters." },
      { status: 400 },
    );
  }
  if (!parsedUrl) {
    return Response.json(
      { error: "Enter a valid HTTP or HTTPS image URL." },
      { status: 400 },
    );
  }

  const image = await addImage(imageUrl, user.user_id);
  return Response.json({ image: { ...image, can_delete: 1 } }, { status: 201 });
}
