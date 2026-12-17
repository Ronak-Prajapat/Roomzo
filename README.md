# RoomZo

RoomZo is a lightweight MERN starter with a Vite + React client and an Express
server connected to MongoDB Atlas through Mongoose.

## Requirements

- Node.js 18 or newer
- npm

## Setup

From the project root, install the client and server dependencies:

```bash
npm install
```

Copy `.env.example` to `server/.env`, then set `MONGODB_URI` to your MongoDB
Atlas connection string, replace `JWT_SECRET` with a unique random value of at
least 32 characters, and set `CLIENT_URL` to the exact frontend origin
(`http://localhost:5173` for local development). If `server/.env` already
exists, add the required variables without changing its existing MongoDB URI.
The server loads this file from its own directory when started from the project
root. Keep real credentials out of `.env.example` and never commit `server/.env`.

## Run locally

Start each process in a separate terminal from the project root:

```bash
npm run dev:server
```

```bash
npm run dev:client
```

Open the Vite URL printed in the client terminal. The Vite development server
proxies `/api` requests to the Express server at `http://localhost:5000`.

The health endpoint is available at `http://localhost:5000/api/health`, and
the client displays its response.

## Deployment

- **Vercel:** Set the project root directory to `client`, the build command to
  `npm run build`, and the output directory to `dist`. Set
  `VITE_API_URL=https://roomzo-crsp.onrender.com/api` in the Vercel project
  environment. The client package contains its own build script and
  dependencies; the root npm workspaces remain unchanged.
- **Render:** Set `NODE_ENV=production`, `CLIENT_URL` to the exact deployed
  Vercel origin (without a path), and retain the existing `MONGODB_URI` and
  `JWT_SECRET` environment variables. Render supplies `PORT`.

The API uses credentialed CORS for that single configured frontend origin.
State-changing requests must also carry that exact `Origin`, providing
browser-based CSRF protection. Production auth cookies use `SameSite=None`
and `Secure`; local development uses `SameSite=Lax`.

## PG listings API

- `GET /api/listings` — list PGs, including their image URLs.
- `GET /api/listings/:listingId` — view one PG.
- `POST /api/listings` — create an owner-owned PG using `multipart/form-data`. Include
  `name`, `city`, `area`, `rent`, and `gender`; optionally include
  `description`, comma-separated `facilities`, and up to three `images` files.
- `PATCH /api/listings/:listingId` — update only a PG owned by the logged-in owner.
  Leave `images` empty to keep current photos; uploading photos replaces them.
- `DELETE /api/listings/:listingId` — delete only a PG owned by the logged-in
  owner and its GridFS images.
- `GET /api/my-listings` — list PGs belonging to the logged-in owner.
- `GET /api/listings/:listingId/images/:imageId` — view a stored image.
- `DELETE /api/listings/:listingId/images/:imageId` — delete one image owned by
  the logged-in owner.

Owner accounts can be registered and managed through:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

Authentication uses an HTTP-only cookie and bcrypt-hashed passwords. Listings
created before owner accounts have no owner and are deliberately not editable
or deletable through the owner API. To assign one safely, verify the rightful
owner and listing in MongoDB, then update only that exact listing document's
`owner` field to the verified owner's `_id`. For example, after verifying both
IDs, use a guarded update in `mongosh`:

```javascript
db.pgListings.updateOne(
  {
    _id: ObjectId("<verified-listing-id>"),
    owner: { $exists: false },
  },
  {
    $set: { owner: ObjectId("<verified-owner-id>") },
  },
);
```

Confirm `matchedCount` is `1`. Do not bulk-assign all unowned listings to an
account.

Images are stored in MongoDB GridFS. Each image must be JPG, PNG, or WEBP and
no larger than 1 MB.

Build the client with:

```bash
npm run build
```

## Project layout

- `client/` — Vite, React, and the health-check UI.
- `server/` — Express API, health endpoint, and MongoDB connection.
- `.env.example` — safe local configuration template.
