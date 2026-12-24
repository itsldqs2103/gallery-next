import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { connection } from "next/server";

const globalForGallery = globalThis;

function getClient() {
  if (!globalForGallery.galleryDatabase) {
    const url = process.env.DATABASE_URL;

    if (!url) {
      throw new Error(
        "DATABASE_URL must be set to connect to the Neon database.",
      );
    }

    globalForGallery.galleryDatabase = neon(url);
  }

  return globalForGallery.galleryDatabase;
}

let databaseReady;

async function initializeDatabase(sql) {
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      user_id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      password_salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at BIGINT NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS sessions (
      session_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      expires_at BIGINT NOT NULL
    )
  `;

  await sql`
  CREATE TABLE IF NOT EXISTS images (
    image_id TEXT PRIMARY KEY,
    image_url TEXT,
    image_data BYTEA,
    mime_type TEXT,
    file_name TEXT,
    owner_id TEXT REFERENCES users(user_id) ON DELETE SET NULL
  )
`;

  await sql`
  ALTER TABLE images
  ADD COLUMN IF NOT EXISTS image_data BYTEA
`;

  await sql`
  ALTER TABLE images
  ADD COLUMN IF NOT EXISTS mime_type TEXT
`;

  await sql`
  ALTER TABLE images
  ADD COLUMN IF NOT EXISTS file_name TEXT
`;

  await sql`
  ALTER TABLE images
  ALTER COLUMN image_url DROP NOT NULL
`;

  await sql`
    CREATE INDEX IF NOT EXISTS sessions_expires_at
    ON sessions(expires_at)
  `;

  await sql`
    DELETE FROM sessions WHERE expires_at <= ${Date.now()}
  `;
}

async function getReadyClient() {
  const sql = getClient();

  if (!databaseReady) {
    databaseReady = initializeDatabase(sql).catch((error) => {
      databaseReady = null;
      throw error;
    });
  }

  await databaseReady;
  return sql;
}

export async function cleanupExpiredSessions() {
  const sql = await getReadyClient();

  await sql`
    DELETE FROM sessions
    WHERE expires_at <= ${Date.now()}
  `;
}

export async function getImages(userId) {
  const sql = await getReadyClient();

  const result = await sql`
    SELECT
      image_id,
      CASE
        WHEN image_data IS NOT NULL
          THEN '/api/images/' || image_id || '/file'
        ELSE image_url
      END AS image_url,
      (owner_id = ${userId}) AS can_delete
    FROM images
    ORDER BY image_id DESC
  `;

  return result;
}

export async function addImage(file, ownerId) {
  const imageId = randomUUID();
  const sql = await getReadyClient();

  await sql`
    INSERT INTO images (
      image_id,
      image_data,
      mime_type,
      file_name,
      owner_id
    )
    VALUES (
      ${imageId},
      decode(${Buffer.from(file.buffer).toString("hex")}, 'hex'),
      ${file.mimeType},
      ${file.fileName},
      ${ownerId}
    )
  `;

  return {
    image_id: imageId,
    image_url: `/api/images/${imageId}/file`,
  };
}

export async function deleteImage(imageId, ownerId) {
  const sql = await getReadyClient();

  const result = await sql`
    DELETE FROM images
    WHERE image_id = ${imageId}
      AND owner_id = ${ownerId}
    RETURNING image_id
  `;

  return result.length > 0;
}

export async function createUser(username, passwordSalt, passwordHash) {
  const user = {
    user_id: randomUUID(),
    username,
  };

  const sql = await getReadyClient();

  await sql`
    INSERT INTO users (
      user_id,
      username,
      password_salt,
      password_hash,
      created_at
    )
    VALUES (
      ${user.user_id},
      ${user.username},
      ${passwordSalt},
      ${passwordHash},
      ${Date.now()}
    )
  `;

  return user;
}

export async function getUserByUsername(username) {
  const sql = await getReadyClient();

  const result = await sql`
    SELECT
      user_id,
      username,
      password_salt,
      password_hash
    FROM users
    WHERE LOWER(username) = LOWER(${username})
    LIMIT 1
  `;

  return result[0] ?? null;
}

export async function updateUsername(userId, username) {
  const sql = await getReadyClient();

  const result = await sql`
    UPDATE users
    SET username = ${username}
    WHERE user_id = ${userId}
    RETURNING user_id
  `;

  return result.length > 0;
}

export async function updatePassword(userId, passwordSalt, passwordHash) {
  const sql = await getReadyClient();

  const result = await sql`
    UPDATE users
    SET
      password_salt = ${passwordSalt},
      password_hash = ${passwordHash}
    WHERE user_id = ${userId}
    RETURNING user_id
  `;

  return result.length > 0;
}

export async function createSession(sessionHash, userId, expiresAt) {
  const sql = await getReadyClient();

  await sql`
    DELETE FROM sessions
    WHERE expires_at <= ${Date.now()}
  `;

  await sql`
    INSERT INTO sessions (
      session_hash,
      user_id,
      expires_at
    )
    VALUES (
      ${sessionHash},
      ${userId},
      ${expiresAt}
    )
  `;
}

export async function getUserBySessionHash(sessionHash) {
  await connection();

  const sql = await getReadyClient();

  const result = await sql`
    SELECT
      users.user_id,
      users.username
    FROM sessions
    JOIN users ON users.user_id = sessions.user_id
    WHERE sessions.session_hash = ${sessionHash}
      AND sessions.expires_at > ${Date.now()}
    LIMIT 1
  `;

  return result[0] ?? null;
}

export async function deleteSession(sessionHash) {
  const sql = await getReadyClient();

  await sql`
    DELETE FROM sessions
    WHERE session_hash = ${sessionHash}
  `;
}
