import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 300;
import { randomUUID } from "crypto";
import { getResultUrlFromStream } from "@/lib/grsai";
import {
  uploadImage,
  getManifest,
  saveManifest,
  getImageKey,
} from "@/lib/s3";
import type { GenerateRequest, GenerationRecord } from "@/lib/types";
import { getEffectiveUserId } from "@/lib/session";
import { MODEL_COSTS } from "@/lib/constants";

function log(msg: string, data?: unknown) {
  const ts = new Date().toISOString();
  console.log(`[${ts}] [Generate API] ${msg}`, data ?? "");
}

export async function POST(request: NextRequest) {
  log("POST request received");

  const userId = await getEffectiveUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as GenerateRequest;
    log("Request body parsed", { prompt: body.prompt?.slice(0, 50), model: body.model, aspectRatio: body.aspectRatio, imageSize: body.imageSize });

    const { prompt, model = "nano-banana-pro", aspectRatio = "auto", imageSize, urls } = body;

    if (!prompt?.trim()) {
      log("Validation failed: empty prompt");
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    log("Calling GRSAI getResultUrlFromStream...");
    const grsaiUrl = await getResultUrlFromStream(prompt, model, aspectRatio, imageSize, urls);
    log("GRSAI returned", { hasUrl: !!grsaiUrl, url: grsaiUrl?.slice(0, 80) });
    if (!grsaiUrl) {
      log("Error: no image URL from GRSAI");
      return NextResponse.json(
        { error: "Generation failed: no image returned" },
        { status: 500 }
      );
    }

    log("Fetching image from GRSAI URL...");
    const imageResponse = await fetch(grsaiUrl);
    log("Image fetch result", { status: imageResponse.status, ok: imageResponse.ok });

    if (!imageResponse.ok) {
      return NextResponse.json(
        { error: "Failed to download generated image" },
        { status: 500 }
      );
    }

    const imageBuffer = Buffer.from(await imageResponse.arrayBuffer());
    const id = randomUUID();
    log("Uploading to S3", { id, size: imageBuffer.length });

    const publicUrl = await uploadImage(id, imageBuffer, userId);
    log("S3 upload done", { publicUrl });

    const creditsCost = MODEL_COSTS[model] ?? 1400;

    const record: GenerationRecord = {
      id,
      userId,
      creditsCost,
      prompt: prompt.trim(),
      model,
      aspectRatio,
      imageSize,
      s3Key: getImageKey(id, userId),
      publicUrl,
      createdAt: new Date().toISOString(),
      request: {
        prompt: prompt.trim(),
        model,
        aspectRatio,
        imageSize,
        urls: urls?.length ? urls : undefined,
      },
    };

    const manifest = await getManifest(userId);
    manifest.generations.unshift(record);
    await saveManifest(manifest, userId);
    log("Manifest saved, returning success");

    return NextResponse.json({
      id: record.id,
      publicUrl: record.publicUrl,
      prompt: record.prompt,
      model: record.model,
      createdAt: record.createdAt,
    });
  } catch (err) {
    log("Error", { error: String(err), stack: err instanceof Error ? err.stack : undefined });
    const message = err instanceof Error ? err.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
