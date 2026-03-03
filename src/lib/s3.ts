import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  CopyObjectCommand,
} from "@aws-sdk/client-s3";
import type { Manifest, GenerationRecord } from "./types";
import { MODEL_COSTS } from "./constants";

const s3Client = new S3Client({
  endpoint: process.env.S3_ENDPOINT!,
  region: process.env.S3_REGION || "ru1",
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID!,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
  },
  forcePathStyle: true,
});

const BUCKET = process.env.S3_BUCKET!;
const PREFIX = process.env.S3_PREFIX || "grsai";
const PUBLIC_URL = process.env.S3_PUBLIC_URL!;
const OMIT_BUCKET = process.env.S3_PUBLIC_OMIT_BUCKET === "true";

function getUserPrefix(userId: string): string {
  return `${PREFIX}/users/${userId}`;
}

export function getImageKey(id: string, userId: string): string {
  return `${getUserPrefix(userId)}/images/${id}.png`;
}

export function getReferenceKey(id: string, ext: string, userId: string): string {
  return `${getUserPrefix(userId)}/references/${id}.${ext}`;
}

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function uploadReferenceImage(
  id: string,
  buffer: Buffer,
  contentType: string,
  userId: string
): Promise<string> {
  const ext = MIME_TO_EXT[contentType] || "png";
  const key = getReferenceKey(id, ext, userId);
  await s3Client.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    })
  );
  return getPublicUrl(key);
}

export function getPublicUrl(key: string): string {
  if (OMIT_BUCKET) {
    return `${PUBLIC_URL.replace(/\/$/, "")}/${key}`;
  }
  return `${PUBLIC_URL.replace(/\/$/, "")}/${BUCKET}/${key}`;
}

export async function uploadImage(id: string, buffer: Buffer, userId: string): Promise<string> {
  const key = getImageKey(id, userId);
  await s3Client.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: buffer,
      ContentType: "image/png",
    })
  );
  return getPublicUrl(key);
}

export async function getManifest(userId: string): Promise<Manifest> {
  const manifestKey = `${getUserPrefix(userId)}/manifest.json`;
  try {
    const response = await s3Client.send(
      new GetObjectCommand({
        Bucket: BUCKET,
        Key: manifestKey,
      })
    );
    const body = await response.Body?.transformToString();
    if (!body) return { generations: [] };
    return JSON.parse(body) as Manifest;
  } catch {
    return { generations: [] };
  }
}

export async function saveManifest(manifest: Manifest, userId: string): Promise<void> {
  const manifestKey = `${getUserPrefix(userId)}/manifest.json`;
  await s3Client.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: manifestKey,
      Body: JSON.stringify(manifest, null, 2),
      ContentType: "application/json",
    })
  );
}

const LEGACY_MANIFEST_KEY = `${PREFIX}/manifest.json`;

function getLegacyImageKey(id: string): string {
  return `${PREFIX}/images/${id}.png`;
}

/** Read legacy manifest from grsai/manifest.json (no userId) */
export async function getLegacyManifest(): Promise<Manifest | null> {
  try {
    const response = await s3Client.send(
      new GetObjectCommand({
        Bucket: BUCKET,
        Key: LEGACY_MANIFEST_KEY,
      })
    );
    const body = await response.Body?.transformToString();
    if (!body) return null;
    return JSON.parse(body) as Manifest;
  } catch {
    return null;
  }
}

/** Migrate legacy manifest and images to a user. Call when user has empty manifest and legacy exists. */
export async function migrateLegacyToUser(userId: string): Promise<number> {
  const legacy = await getLegacyManifest();
  if (!legacy?.generations?.length) return 0;

  const migrated: GenerationRecord[] = [];

  for (const rec of legacy.generations) {
    const legacyKey = getLegacyImageKey(rec.id);
    const newKey = getImageKey(rec.id, userId);
    const creditsCost = rec.creditsCost ?? MODEL_COSTS[rec.model] ?? 1400;

    try {
      await s3Client.send(
        new CopyObjectCommand({
          Bucket: BUCKET,
          CopySource: `/${BUCKET}/${legacyKey}`,
          Key: newKey,
        })
      );
    } catch {
      continue;
    }

    migrated.push({
      ...rec,
      userId,
      creditsCost,
      s3Key: newKey,
      publicUrl: getPublicUrl(newKey),
    });
  }

  const manifest: Manifest = { generations: migrated };
  await saveManifest(manifest, userId);
  return migrated.length;
}
