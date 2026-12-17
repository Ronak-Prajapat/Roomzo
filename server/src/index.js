import dns from "node:dns";
import { execFileSync } from "node:child_process";
import { isIP } from "node:net";
import { pipeline } from "node:stream/promises";
import bcrypt from "bcryptjs";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import jwt from "jsonwebtoken";
import multer from "multer";
import mongoose from "mongoose";
import { fileURLToPath } from "node:url";
import Owner from "./models/Owner.js";
import PGListing from "./models/PGListing.js";

dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)) });

function getClientOrigin() {
  const configuredUrl =
    process.env.CLIENT_URL ||
    (process.env.NODE_ENV === "production" ? "" : "http://localhost:5173");
  if (!configuredUrl) {
    throw new Error("CLIENT_URL must be set to the exact frontend origin in production.");
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(configuredUrl);
  } catch {
    throw new Error("CLIENT_URL must be a valid frontend origin.");
  }

  if (
    parsedUrl.origin !== configuredUrl.replace(/\/$/, "") ||
    (process.env.NODE_ENV === "production" && parsedUrl.protocol !== "https:")
  ) {
    throw new Error("CLIENT_URL must be an origin without a path; production origins must use HTTPS.");
  }

  return parsedUrl.origin;
}

function configureWindowsDnsResolvers() {
  if (process.platform !== "win32") return;

  const command =
    '$active = @(Get-NetAdapter | Where-Object Status -eq "Up" | ForEach-Object { $_.ifIndex }); ' +
    '$servers = @(Get-DnsClientServerAddress -AddressFamily IPv4,IPv6 | ' +
    'Where-Object { $active -contains $_.InterfaceIndex } | ' +
    'ForEach-Object { $_.ServerAddresses } | Where-Object { $_ }); ' +
    '$servers | Select-Object -Unique';

  try {
    const output = execFileSync(
      "powershell.exe",
      ["-NoLogo", "-NoProfile", "-NonInteractive", "-Command", command],
      {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
        timeout: 15000,
        windowsHide: true,
      },
    );
    const servers = [
      ...new Set(
        output
          .split(/\r?\n/)
          .map((server) => server.trim())
          .filter((server) => isIP(server)),
      ),
    ];

    if (servers.length === 0) {
      console.warn("No active Windows DNS servers found; keeping Node.js defaults.");
      return;
    }

    dns.setServers(servers);
    console.log(`Node.js DNS configured from ${servers.length} active Windows resolver(s).`);
  } catch {
    console.warn("Could not read active Windows DNS servers; keeping Node.js defaults.");
  }
}

configureWindowsDnsResolvers();

const clientOrigin = getClientOrigin();
const app = express();
const port = Number(process.env.PORT) || 5000;
const authCookieName = "roomzo_owner";
const authCookieMaxAge = 7 * 24 * 60 * 60 * 1000;
const imageTypes = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

app.use(
  cors({
    origin: (origin, callback) => {
      callback(null, origin === clientOrigin ? origin : false);
    },
    credentials: true,
  }),
);
app.use((request, response, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(request.method)) return next();
  if (request.get("origin") !== clientOrigin) {
    return response.status(403).json({ error: "Request origin is not allowed." });
  }
  return next();
});
app.use(express.json({ limit: "16kb" }));
app.use(cookieParser());

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 1024 * 1024, files: 3 },
  fileFilter: (_request, file, callback) => {
    if (imageTypes.has(file.mimetype)) {
      callback(null, true);
      return;
    }
    callback(new ApiError(400, "Images must be JPG, PNG, or WEBP."));
  },
});

function getImageBucket() {
  if (!mongoose.connection.db) {
    throw new ApiError(503, "Database is not available.");
  }
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: "pgImages",
  });
}

function getObjectId(value) {
  return typeof value === "string" && /^[a-f\d]{24}$/i.test(value)
    ? new mongoose.Types.ObjectId(value)
    : null;
}

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (typeof secret !== "string" || Buffer.byteLength(secret, "utf8") < 32) {
    throw new ApiError(
      503,
      "Authentication is not configured. Add a random JWT_SECRET of at least 32 characters to server/.env.",
    );
  }
  return secret;
}

function getOwnerIdFromToken(token) {
  const secret = getJwtSecret();
  try {
    const payload = jwt.verify(token, secret, {
      algorithms: ["HS256"],
      issuer: "roomzo-api",
      audience: "roomzo-web",
    });
    if (typeof payload !== "object" || typeof payload.sub !== "string" || !getObjectId(payload.sub)) {
      throw new ApiError(401, "Please log in to continue.");
    }
    return payload.sub;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof jwt.JsonWebTokenError) {
      throw new ApiError(401, "Please log in to continue.");
    }
    throw error;
  }
}

function authenticateOwner(request, _response, next) {
  const token = request.cookies?.[authCookieName];
  if (!token) throw new ApiError(401, "Please log in to continue.");

  const ownerId = getOwnerIdFromToken(token);
  return Owner.findById(ownerId)
    .select("name email")
    .then((owner) => {
      if (!owner) throw new ApiError(401, "Please log in to continue.");
      request.owner = owner;
      next();
    });
}

function getAuthCookieOptions() {
  const isProduction = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
  };
}

function setOwnerCookie(response, owner, secret) {
  const token = jwt.sign({ sub: owner._id.toString() }, secret, {
    algorithm: "HS256",
    expiresIn: "7d",
    issuer: "roomzo-api",
    audience: "roomzo-web",
  });
  response.cookie(authCookieName, token, {
    ...getAuthCookieOptions(),
    maxAge: authCookieMaxAge,
  });
}

function clearOwnerCookie(response) {
  response.clearCookie(authCookieName, getAuthCookieOptions());
}

function serializeOwner(owner) {
  return {
    id: owner._id.toString(),
    name: owner.name,
    email: owner.email,
  };
}

function serializeListing(listing) {
  const listingId = listing._id.toString();
  return {
    id: listingId,
    name: listing.name,
    city: listing.city,
    area: listing.area,
    rent: listing.rent,
    gender: listing.gender,
    facilities: listing.facilities,
    description: listing.description,
    images: listing.imageIds.map((imageId) => ({
      id: imageId.toString(),
      url: `/api/listings/${listingId}/images/${imageId}`,
    })),
    createdAt: listing.createdAt,
    updatedAt: listing.updatedAt,
  };
}

function parseListingFields(body, currentListing = null) {
  const name =
    typeof body.name === "string" ? body.name.trim() : currentListing?.name ?? "";
  const city =
    typeof body.city === "string" ? body.city.trim() : currentListing?.city ?? "";
  const area =
    typeof body.area === "string" ? body.area.trim() : currentListing?.area ?? "";
  const gender =
    typeof body.gender === "string" ? body.gender.trim() : currentListing?.gender ?? "";
  const rent = Number(
    body.rent === undefined ? currentListing?.rent ?? NaN : body.rent,
  );
  const description =
    typeof body.description === "string"
      ? body.description.trim()
      : currentListing?.description ?? "";
  const facilitiesValue =
    body.facilities === undefined
      ? currentListing?.facilities ?? ""
      : body.facilities;
  const facilities = (Array.isArray(facilitiesValue)
    ? facilitiesValue
    : [facilitiesValue]
  )
    .flatMap((value) => (typeof value === "string" ? value.split(",") : []))
    .map((value) => value.trim())
    .filter(Boolean);

  if (!name || !city || !area || !gender || !Number.isFinite(rent) || rent < 1) {
    throw new ApiError(
      400,
      "Name, city, area, gender, and a positive monthly rent are required.",
    );
  }
  if (!["For women", "For men", "For everyone"].includes(gender)) {
    throw new ApiError(400, "Gender must be For women, For men, or For everyone.");
  }
  if (facilities.length > 20 || facilities.some((value) => value.length > 60)) {
    throw new ApiError(400, "Provide at most 20 facilities, each 60 characters or fewer.");
  }

  return { name, city, area, rent, gender, facilities, description };
}

function hasValidImageSignature(file) {
  const buffer = file.buffer;
  if (file.mimetype === "image/jpeg") {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (file.mimetype === "image/png") {
    return buffer.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    );
  }
  return (
    file.mimetype === "image/webp" &&
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  );
}

function uploadImage(bucket, listingId, file, index) {
  const extension = imageTypes.get(file.mimetype);
  const uploadStream = bucket.openUploadStream(
    `${listingId}-${index}.${extension}`,
    {
      contentType: file.mimetype,
      metadata: { listingId, contentType: file.mimetype },
    },
  );

  return new Promise((resolve, reject) => {
    uploadStream.once("error", reject);
    uploadStream.once("finish", () => resolve(uploadStream.id));
    uploadStream.end(file.buffer);
  });
}
const dnsErrorCodes = new Set([
  "EAI_AGAIN",
  "EBADNAME",
  "ECONNREFUSED",
  "ECONNRESET",
  "ENODATA",
  "ENOTFOUND",
  "ENOTIMP",
  "ESERVFAIL",
  "ETIMEOUT",
  "ETIMEDOUT",
  "EREFUSED",
  "EFORMERR",
]);

function getErrorCode(error) {
  const code = error?.code;
  if (typeof code === "number" && Number.isFinite(code)) return String(code);
  if (typeof code === "string" && /^[A-Z0-9_-]{1,64}$/i.test(code)) return code;
  return null;
}

function getDnsErrorCode(error) {
  const code = getErrorCode(error)?.toUpperCase();
  if (code && dnsErrorCodes.has(code)) return code;

  const message = error instanceof Error ? error.message : "";
  const match = message.match(
    /\b(EAI_AGAIN|EBADNAME|ECONNREFUSED|ECONNRESET|ENODATA|ENOTFOUND|ENOTIMP|ESERVFAIL|ETIMEOUT|ETIMEDOUT|EREFUSED|EFORMERR)\b/i,
  );
  return match?.[1]?.toUpperCase() ?? null;
}

function redactValue(message, value) {
  if (!value) return message;
  return message.replaceAll(value, "[REDACTED]");
}

function getSanitizedErrorMessage(error, uri) {
  let message = error instanceof Error ? error.message : "Unknown connection error.";

  if (uri) {
    message = redactValue(message, uri);
    try {
      const parsedUri = new URL(uri);
      for (const encodedCredential of [parsedUri.username, parsedUri.password]) {
        message = redactValue(message, encodedCredential);
        try {
          message = redactValue(message, decodeURIComponent(encodedCredential));
        } catch {
          // Keep the encoded credential redaction when it is not valid percent-encoding.
        }
      }
      if (parsedUri.hostname) {
        message = message.replace(
          new RegExp(parsedUri.hostname.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"),
          "[REDACTED_HOSTNAME]",
        );
      }
    } catch {
      // The URI may itself be malformed; the general URI redaction below still applies.
    }
  }

  return message
    .replace(/mongodb(?:\+srv)?:\/\/[^\s"'<>]+/gi, "[REDACTED_MONGODB_URI]")
    .replace(/\b(password|passwd|pwd|username|user)\s*[:=]\s*["']?[^,\s"']+/gi, "$1=[REDACTED]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 400);
}

function logMongoConnectionError(error, uri) {
  const errorName =
    error instanceof Error && /^[A-Za-z][A-Za-z0-9_.-]{0,79}$/.test(error.name)
      ? error.name
      : "UnknownError";
  const diagnostics = {
    errorName,
    errorCode: getErrorCode(error),
    dnsErrorCode: getDnsErrorCode(error),
    message: getSanitizedErrorMessage(error, uri),
  };
  console.error("MongoDB connection diagnostics:", JSON.stringify(diagnostics));
}

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok", service: "roomzo-api" });
});

function requireDatabase(_request, response, next) {
  if (mongoose.connection.readyState !== 1) {
    console.error(`API unavailable; Mongoose connection state is ${mongoose.connection.readyState}.`);
    response.status(503).json({ error: "Database is not available." });
    return;
  }
  next();
}

app.post("/api/auth/register", requireDatabase, async (request, response) => {
  const name = typeof request.body?.name === "string" ? request.body.name.trim() : "";
  const email =
    typeof request.body?.email === "string"
      ? request.body.email.trim().toLowerCase()
      : "";
  const password = request.body?.password;
  const confirmPassword = request.body?.confirmPassword;

  if (!name || name.length > 100) {
    throw new ApiError(400, "Name is required and must be 100 characters or fewer.");
  }
  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    throw new ApiError(400, "Enter a valid email address.");
  }
  if (
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new ApiError(400, "Password must be at least 8 characters and no more than 72 bytes.");
  }
  if (confirmPassword !== undefined && confirmPassword !== password) {
    throw new ApiError(400, "Passwords do not match.");
  }

  const secret = getJwtSecret();
  let owner;
  try {
    owner = await Owner.create({
      name,
      email,
      passwordHash: await bcrypt.hash(password, 12),
    });
  } catch (error) {
    if (error?.code === 11000) {
      throw new ApiError(409, "An account with this email already exists.");
    }
    throw error;
  }

  setOwnerCookie(response, owner, secret);
  response.status(201).json({ owner: serializeOwner(owner) });
});

app.post("/api/auth/login", requireDatabase, async (request, response) => {
  const email =
    typeof request.body?.email === "string"
      ? request.body.email.trim().toLowerCase()
      : "";
  const password = request.body?.password;
  if (
    !email ||
    typeof password !== "string" ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new ApiError(401, "Email or password is incorrect.");
  }

  const secret = getJwtSecret();
  const owner = await Owner.findOne({ email }).select("+passwordHash");
  if (!owner || !(await bcrypt.compare(password, owner.passwordHash))) {
    throw new ApiError(401, "Email or password is incorrect.");
  }

  setOwnerCookie(response, owner, secret);
  response.json({ owner: serializeOwner(owner) });
});

app.post("/api/auth/logout", (_request, response) => {
  clearOwnerCookie(response);
  response.status(204).end();
});

app.get("/api/auth/me", async (request, response) => {
  const token = request.cookies?.[authCookieName];
  if (!token) {
    response.json({ owner: null });
    return;
  }

  let ownerId;
  try {
    ownerId = getOwnerIdFromToken(token);
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error;
    clearOwnerCookie(response);
    response.json({ owner: null });
    return;
  }

  const owner = await Owner.findById(ownerId).select("name email");
  if (!owner) {
    clearOwnerCookie(response);
    response.json({ owner: null });
    return;
  }
  response.json({ owner: serializeOwner(owner) });
});

app.use("/api/listings", requireDatabase);

app.get("/api/listings", async (_request, response) => {
  const listings = await PGListing.find().sort({ createdAt: -1 }).lean();
  response.json({ listings: listings.map(serializeListing) });
});

app.get("/api/my-listings", requireDatabase, authenticateOwner, async (request, response) => {
  const listings = await PGListing.find({ owner: request.owner._id })
    .sort({ createdAt: -1 })
    .lean();
  response.json({ listings: listings.map(serializeListing) });
});

app.get("/api/listings/:listingId", async (request, response) => {
  const listingId = getObjectId(request.params.listingId);
  if (!listingId) throw new ApiError(400, "Invalid listing ID.");

  const listing = await PGListing.findById(listingId);
  if (!listing) throw new ApiError(404, "Listing not found.");
  response.json({ listing: serializeListing(listing) });
});

app.post(
  "/api/listings",
  authenticateOwner,
  imageUpload.array("images", 3),
  async (request, response) => {
    const listing = new PGListing({
      ...parseListingFields(request.body),
      owner: request.owner._id,
    });
    const files = request.files ?? [];

    if (files.some((file) => !hasValidImageSignature(file))) {
      throw new ApiError(400, "Image contents must match their JPG, PNG, or WEBP file type.");
    }

    const bucket = getImageBucket();
    const imageIds = [];
    try {
      for (const [index, file] of files.entries()) {
        imageIds.push(await uploadImage(bucket, listing._id, file, index));
      }
      listing.imageIds = imageIds;
      await listing.save();
    } catch (error) {
      for (const imageId of imageIds) {
        try {
          await bucket.delete(imageId);
        } catch (cleanupError) {
          const errorName =
            cleanupError instanceof Error ? cleanupError.name : "UnknownError";
          console.error(`GridFS upload cleanup failed (${errorName}).`);
        }
      }
      throw error;
    }

    response.status(201).json({ listing: serializeListing(listing) });
  },
);

app.patch(
  "/api/listings/:listingId",
  authenticateOwner,
  imageUpload.array("images", 3),
  async (request, response) => {
    const listingId = getObjectId(request.params.listingId);
    if (!listingId) throw new ApiError(400, "Invalid listing ID.");

    const listing = await PGListing.findOne({
      _id: listingId,
      owner: request.owner._id,
    });
    if (!listing) throw new ApiError(404, "Listing not found.");

    const fields = parseListingFields(request.body, listing);
    const files = request.files ?? [];
    if (files.some((file) => !hasValidImageSignature(file))) {
      throw new ApiError(400, "Image contents must match their JPG, PNG, or WEBP file type.");
    }

    const oldImageIds = files.length ? [...listing.imageIds] : [];
    const bucket = files.length ? getImageBucket() : null;
    const newImageIds = [];
    try {
      if (bucket) {
        for (const [index, file] of files.entries()) {
          newImageIds.push(await uploadImage(bucket, listing._id, file, index));
        }
      }
      listing.set(fields);
      if (files.length) listing.imageIds = newImageIds;
      await listing.save();
    } catch (error) {
      if (bucket) {
        for (const imageId of newImageIds) {
          try {
            await bucket.delete(imageId);
          } catch (cleanupError) {
            const errorName =
              cleanupError instanceof Error ? cleanupError.name : "UnknownError";
            console.error(`GridFS upload cleanup failed (${errorName}).`);
          }
        }
      }
      throw error;
    }

    let warning;
    if (bucket) {
      for (const imageId of oldImageIds) {
        try {
          await bucket.delete(imageId);
        } catch (cleanupError) {
          const errorName =
            cleanupError instanceof Error ? cleanupError.name : "UnknownError";
          console.error(`Replaced GridFS image cleanup failed (${errorName}).`);
          warning = "Listing updated, but a replaced photo could not be removed from storage.";
        }
      }
    }

    response.json({
      listing: serializeListing(listing),
      ...(warning ? { warning } : {}),
    });
  },
);

app.get(
  "/api/listings/:listingId/images/:imageId",
  async (request, response) => {
    const listingId = getObjectId(request.params.listingId);
    const imageId = getObjectId(request.params.imageId);
    if (!listingId || !imageId) throw new ApiError(400, "Invalid listing or image ID.");

    const listing = await PGListing.findById(listingId).select("imageIds").lean();
    if (!listing || !listing.imageIds.some((id) => id.equals(imageId))) {
      throw new ApiError(404, "Image not found.");
    }

    const bucket = getImageBucket();
    const file = await bucket.find({ _id: imageId }).limit(1).next();
    const contentType = file?.metadata?.contentType;
    if (!file || !imageTypes.has(contentType)) {
      throw new ApiError(404, "Image not found.");
    }

    response.set({
      "Content-Type": contentType,
      "Content-Length": file.length,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=3600",
    });
    await pipeline(bucket.openDownloadStream(imageId), response);
  },
);

app.delete(
  "/api/listings/:listingId/images/:imageId",
  authenticateOwner,
  async (request, response) => {
    const listingId = getObjectId(request.params.listingId);
    const imageId = getObjectId(request.params.imageId);
    if (!listingId || !imageId) throw new ApiError(400, "Invalid listing or image ID.");

    const listing = await PGListing.findOne({
      _id: listingId,
      owner: request.owner._id,
    });
    if (!listing || !listing.imageIds.some((id) => id.equals(imageId))) {
      throw new ApiError(404, "Image not found.");
    }

    await getImageBucket().delete(imageId);
    listing.imageIds.pull(imageId);
    await listing.save();
    response.status(204).end();
  },
);

app.delete("/api/listings/:listingId", authenticateOwner, async (request, response) => {
  const listingId = getObjectId(request.params.listingId);
  if (!listingId) throw new ApiError(400, "Invalid listing ID.");

  const listing = await PGListing.findOne({
    _id: listingId,
    owner: request.owner._id,
  });
  if (!listing) throw new ApiError(404, "Listing not found.");

  const bucket = getImageBucket();
  for (const imageId of listing.imageIds) {
    await bucket.delete(imageId);
  }
  await listing.deleteOne();
  response.status(204).end();
});

app.use((error, _request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  if (error instanceof multer.MulterError) {
    const tooLarge = error.code === "LIMIT_FILE_SIZE";
    const tooMany = error.code === "LIMIT_FILE_COUNT";
    response.status(tooLarge ? 413 : 400).json({
      error: tooLarge
        ? "Each image must be 1 MB or smaller."
        : tooMany
          ? "A listing can have at most 3 images."
          : "Upload images using the images field, with at most 3 files.",
    });
    return;
  }

  if (error instanceof ApiError) {
    response.status(error.status).json({ error: error.message });
    return;
  }

  if (error instanceof mongoose.Error.ValidationError) {
    response.status(400).json({ error: "Request details are invalid." });
    return;
  }

  const errorName =
    error instanceof Error ? error.name.replace(/[^A-Za-z0-9_.-]/g, "") : "UnknownError";
  console.error(`API request failed (${errorName}).`);
  response.status(500).json({ error: "The request could not be completed." });
});

app.listen(port, () => {
  console.log(`RoomZo API listening on http://localhost:${port}`);
});

async function connectToDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error("MongoDB connection failed: MONGODB_URI is not set in server/.env.");
    return;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log("MongoDB Atlas connected successfully.");
    mongoose.connection.on("error", (error) => {
      logMongoConnectionError(error, uri);
    });
    mongoose.connection.on("disconnected", () => {
      console.warn("MongoDB connection lost.");
    });
  } catch (error) {
    logMongoConnectionError(error, uri);
  }
}

void connectToDatabase();
