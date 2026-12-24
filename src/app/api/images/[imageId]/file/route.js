import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);

export async function GET(request, { params }) {
  try {
    const { imageId } = await params;

    const result = await sql`
      SELECT image_data, mime_type
      FROM images
      WHERE image_id = ${imageId}
      LIMIT 1
    `;

    if (!result.length || !result[0].image_data) {
      return new NextResponse("Image not found", {
        status: 404,
      });
    }

    const image = result[0];
    const buffer = Buffer.from(image.image_data);

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": image.mime_type,
        "Content-Length": String(buffer.length),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("Could not load image", {
      status: 500,
    });
  }
}
