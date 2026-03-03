import { NextRequest, NextResponse } from "next/server";
import { getManifest } from "@/lib/s3";
import { getEffectiveUserId } from "@/lib/session";

const BASE_URL = process.env.GRSAI_BASE_URL || "https://grsaiapi.com";
const API_KEY = process.env.GRSAI_API_KEY!;

export async function GET(request: NextRequest) {
  const userId = await getEffectiveUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const res = await fetch(
      `${BASE_URL}/client/common/getCredits?apikey=${encodeURIComponent(API_KEY)}`
    );

    if (!res.ok) {
      return NextResponse.json(
        { error: "Failed to fetch credits" },
        { status: 500 }
      );
    }

    const data = (await res.json()) as {
      code?: number;
      data?: { credits?: number };
      msg?: string;
    };

    if (data.code !== 0) {
      return NextResponse.json(
        { error: data.msg || "Failed to fetch credits" },
        { status: 500 }
      );
    }

    const credits = data.data?.credits ?? 0;

    const manifest = await getManifest(userId);
    const spentByUser = manifest.generations.reduce(
      (sum, g) => sum + (g.creditsCost ?? 0),
      0
    );

    return NextResponse.json({ credits, spentByUser });
  } catch (err) {
    console.error("Credits error:", err);
    return NextResponse.json(
      { error: "Failed to fetch credits" },
      { status: 500 }
    );
  }
}
