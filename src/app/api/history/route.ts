import { NextRequest, NextResponse } from "next/server";
import { getManifest, getLegacyManifest, migrateLegacyToUser } from "@/lib/s3";
import { getEffectiveUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const userId = await getEffectiveUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  console.log(`[${new Date().toISOString()}] [History API] GET request for user ${userId}`);
  try {
    let manifest = await getManifest(userId);

    // Migrate legacy manifest to first admin if user has empty history
    if (manifest.generations.length === 0) {
      const legacy = await getLegacyManifest();
      if (legacy?.generations?.length) {
        const firstAdmin = await prisma.user.findFirst({
          where: { role: "admin" },
          orderBy: { createdAt: "asc" },
        });
        if (firstAdmin?.id === userId) {
          const migrated = await migrateLegacyToUser(userId);
          if (migrated > 0) {
            console.log(`[History API] Migrated ${migrated} legacy generations to user ${userId}`);
            manifest = await getManifest(userId);
          }
        }
      }
    }

    console.log(`[${new Date().toISOString()}] [History API] Loaded ${manifest.generations.length} generations`);
    return NextResponse.json({
      generations: manifest.generations,
    });
  } catch (err) {
    console.error("History error:", err);
    return NextResponse.json(
      { error: "Failed to load history" },
      { status: 500 }
    );
  }
}
