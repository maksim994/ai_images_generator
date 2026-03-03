import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { uploadReferenceImage } from "@/lib/s3";
import { getEffectiveUserId } from "@/lib/session";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILES = 8;
const MAX_SIZE = 30 * 1024 * 1024; // 30MB

export async function POST(request: NextRequest) {
  const userId = await getEffectiveUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const files = formData.getAll("images").filter((f): f is File => f instanceof File);

    if (!files?.length) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    const toProcess = files
      .filter((f) => f instanceof File && ALLOWED_TYPES.includes(f.type) && f.size <= MAX_SIZE)
      .slice(0, MAX_FILES);

    const urls: string[] = [];

    for (const file of toProcess) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const id = randomUUID();
      const url = await uploadReferenceImage(id, buffer, file.type, userId);
      urls.push(url);
    }

    return NextResponse.json({ urls });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 500 }
    );
  }
}
