# GalleryNext

A small image gallery for saving and deleting images by URL. Users can register and sign in to add images; each signed-in user can delete only images they added. The UI uses shadcn/ui with a dark theme and supports English and Vietnamese. Passwords are stored as salted hashes.

## Run locally

Requires Node.js 22.13 or newer.

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` to your hosted database URL and auth token. The tables and indexes are created automatically when the database is first used. Existing data in `data/gallery.sqlite` is not copied to the hosted database automatically.

Open [http://localhost:3000](http://localhost:3000). The selected locale is saved in an HTTP-only cookie and read on the server before the gallery renders, avoiding a language flash on page load. Only supported locale codes are accepted, so no encryption key is needed.
The selected locale is saved in an HTTP-only cookie and read on the server before the gallery renders, avoiding a language flash on page load. Only supported locale codes are accepted, so no encryption key is needed.

## API

- `GET /api/images` requires a session and returns saved image records.
- `POST /api/auth/login` accepts `{ "username": "...", "password": "..." }` and starts a session.
- `GET /api/auth/session` returns the signed-in user, if any.
- `POST /api/auth/session` ends the current session.
- `POST /api/auth/register` creates an account and starts a session.
- `POST /api/auth/username` changes the signed-in user's username.
- `POST /api/auth/password` changes the signed-in user's password.
- `POST /api/images` requires a session, accepts `{ "image_url": "https://..." }`, and creates a record with a UUID `image_id`.
- `DELETE /api/images/:imageId` requires a session and removes only an image owned by that user.

Only HTTP and HTTPS image URLs are accepted. Existing images without an owner cannot be deleted through the API.
