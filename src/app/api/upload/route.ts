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
    // Avoid instanceof File - File may not be defined in Node.js environment
    const isFileLike = (f: FormDataEntryValue): boolean =>
      f != null && typeof f === "object" && "arrayBuffer" in f && typeof (f as Blob).arrayBuffer === "function";

    const allEntries = formData.getAll("images").filter(isFileLike) as Blob[];

    if (!allEntries.length) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    const toProcess = allEntries
      .filter((f) => ALLOWED_TYPES.includes((f as Blob & { type?: string }).type || "") && (f as Blob).size <= MAX_SIZE)
      .slice(0, MAX_FILES);

    const urls: string[] = [];

    for (const file of toProcess) {
      const blob = file as Blob & { type?: string };
      const buffer = Buffer.from(await blob.arrayBuffer());
      const id = randomUUID();
      const contentType = blob.type || "image/png";
      const url = await uploadReferenceImage(id, buffer, contentType, userId);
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
