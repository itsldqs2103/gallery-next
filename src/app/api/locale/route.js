import { cookies } from "next/headers";
import { localeCookieName, parseLocale } from "@/lib/locale-cookie";

export async function GET() {
  const cookieStore = await cookies();
  const locale = parseLocale(cookieStore.get(localeCookieName)?.value);
  return Response.json({ locale });
}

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

  const locale = parseLocale(body?.locale);
  if (!locale) {
    return Response.json({ error: "Unsupported locale." }, { status: 400 });
  }

  const cookieStore = await cookies();
  cookieStore.set(localeCookieName, locale, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });

  return Response.json({ locale });
}
