import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { createSession, getUserBySessionHash } from "@/lib/gallery-db";

const scryptAsync = promisify(scrypt);
export const sessionCookieName = "gallery-session";
export const sessionDurationSeconds = 60 * 60 * 24 * 30;
const sessionDurationMs = sessionDurationSeconds * 1000;
const dummySalt = "gallery-next-invalid-login";

export function hashSessionToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

export async function hashPassword(
  password,
  salt = randomBytes(16).toString("base64url"),
) {
  const hash = await scryptAsync(password, salt, 64);
  return { salt, hash: Buffer.from(hash).toString("base64url") };
}

export async function verifyPassword(password, user) {
  const salt = user?.password_salt ?? dummySalt;
  const expectedHash = user?.password_hash
    ? Buffer.from(user.password_hash, "base64url")
    : Buffer.alloc(64);
  const candidateHash = Buffer.from(await scryptAsync(password, salt, 64));
  return (
    Boolean(user) &&
    expectedHash.length === candidateHash.length &&
    timingSafeEqual(candidateHash, expectedHash)
  );
}

export async function issueSession(userId) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = Date.now() + sessionDurationMs;
  await createSession(hashSessionToken(token), userId, expiresAt);
  return token;
}

export async function getAuthenticatedUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookieName)?.value;
  return token ? await getUserBySessionHash(hashSessionToken(token)) : null;
}
