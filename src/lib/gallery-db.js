import { randomUUID } from "node:crypto";
import { createClient } from "@libsql/client";

const globalForGallery = globalThis;
const sessionCleanupIntervalMs = 60 * 60 * 1000;

function getClient() {
  if (!globalForGallery.galleryDatabase) {
    const url = process.env.TURSO_DATABASE_URL;
    if (!url) {
      throw new Error("TURSO_DATABASE_URL must be set to connect to the libSQL database.");
    }

    globalForGallery.galleryDatabase = createClient({
      url,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
  }
  return globalForGallery.galleryDatabase;
}

async function initializeDatabase(client) {
  await client.batch(
    [
      `CREATE TABLE IF NOT EXISTS users (
        user_id TEXT PRIMARY KEY,
        username TEXT NOT NULL COLLATE NOCASE UNIQUE,
        password_salt TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        created_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS sessions (
        session_hash TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
        expires_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS images (
        image_id TEXT PRIMARY KEY,
        image_url TEXT NOT NULL,
        owner_id TEXT REFERENCES users(user_id) ON DELETE SET NULL
      )`,
      "CREATE INDEX IF NOT EXISTS sessions_expires_at ON sessions(expires_at)",
    ],
    "write",
  );

  const imageColumns = await client.execute("PRAGMA table_info(images)");
  if (!imageColumns.rows.some((column) => column.name === "owner_id")) {
    await client.execute(
      "ALTER TABLE images ADD COLUMN owner_id TEXT REFERENCES users(user_id) ON DELETE SET NULL",
    );
  }

  await deleteExpiredSessions(client);

  if (!globalForGallery.gallerySessionCleanupTimer) {
    globalForGallery.gallerySessionCleanupTimer = setInterval(() => {
      cleanupExpiredSessions().catch((error) => {
        console.error("Failed to clean up expired gallery sessions.", error);
      });
    }, sessionCleanupIntervalMs);
    globalForGallery.gallerySessionCleanupTimer.unref?.();
  }
}

async function getReadyClient() {
  const client = getClient();
  if (!globalForGallery.galleryDatabaseReady) {
    globalForGallery.galleryDatabaseReady = initializeDatabase(client).catch((error) => {
      globalForGallery.galleryDatabaseReady = null;
      throw error;
    });
  }
  await globalForGallery.galleryDatabaseReady;
  return client;
}

async function deleteExpiredSessions(client) {
  await client.execute({
    sql: "DELETE FROM sessions WHERE expires_at <= ?",
    args: [Date.now()],
  });
}

export async function cleanupExpiredSessions() {
  const client = await getReadyClient();
  await deleteExpiredSessions(client);
}

export async function getImages(userId) {
  const client = await getReadyClient();
  const result = await client.execute({
    sql: `
      SELECT image_id, image_url, (owner_id = ?) AS can_delete
      FROM images
      ORDER BY rowid DESC
    `,
    args: [userId],
  });
  return result.rows;
}

export async function addImage(imageUrl, ownerId) {
  const image = { image_id: randomUUID(), image_url: imageUrl };
  const client = await getReadyClient();
  await client.execute({
    sql: "INSERT INTO images (image_id, image_url, owner_id) VALUES (?, ?, ?)",
    args: [image.image_id, image.image_url, ownerId],
  });
  return image;
}

export async function deleteImage(imageId, ownerId) {
  const client = await getReadyClient();
  const result = await client.execute({
    sql: "DELETE FROM images WHERE image_id = ? AND owner_id = ?",
    args: [imageId, ownerId],
  });
  return result.rowsAffected > 0;
}

export async function createUser(username, passwordSalt, passwordHash) {
  const user = { user_id: randomUUID(), username };
  const client = await getReadyClient();
  await client.execute({
    sql: `
      INSERT INTO users (user_id, username, password_salt, password_hash, created_at)
      VALUES (?, ?, ?, ?, ?)
    `,
    args: [user.user_id, user.username, passwordSalt, passwordHash, Date.now()],
  });
  return user;
}

export async function getUserByUsername(username) {
  const client = await getReadyClient();
  const result = await client.execute({
    sql: "SELECT user_id, username, password_salt, password_hash FROM users WHERE username = ?",
    args: [username],
  });
  return result.rows[0] ?? null;
}

export async function updateUsername(userId, username) {
  const client = await getReadyClient();
  const result = await client.execute({
    sql: "UPDATE users SET username = ? WHERE user_id = ?",
    args: [username, userId],
  });
  return result.rowsAffected > 0;
}

export async function updatePassword(userId, passwordSalt, passwordHash) {
  const client = await getReadyClient();
  const result = await client.execute({
    sql: "UPDATE users SET password_salt = ?, password_hash = ? WHERE user_id = ?",
    args: [passwordSalt, passwordHash, userId],
  });
  return result.rowsAffected > 0;
}

export async function createSession(sessionHash, userId, expiresAt) {
  const client = await getReadyClient();
  await deleteExpiredSessions(client);
  await client.execute({
    sql: "INSERT INTO sessions (session_hash, user_id, expires_at) VALUES (?, ?, ?)",
    args: [sessionHash, userId, expiresAt],
  });
}

export async function getUserBySessionHash(sessionHash) {
  const client = await getReadyClient();
  await deleteExpiredSessions(client);
  const result = await client.execute({
    sql: `
      SELECT users.user_id, users.username
      FROM sessions
      JOIN users ON users.user_id = sessions.user_id
      WHERE sessions.session_hash = ? AND sessions.expires_at > ?
    `,
    args: [sessionHash, Date.now()],
  });
  return result.rows[0] ?? null;
}

export async function deleteSession(sessionHash) {
  const client = await getReadyClient();
  await client.execute({
    sql: "DELETE FROM sessions WHERE session_hash = ?",
    args: [sessionHash],
  });
}
