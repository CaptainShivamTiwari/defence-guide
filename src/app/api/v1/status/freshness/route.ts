import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  contentReleases,
  recruitmentCycles,
  sourceDocuments,
} from "@/db/schema";

export async function GET() {
  try {
    const [release] = await db
      .select()
      .from(contentReleases)
      .where(eq(contentReleases.isActive, true))
      .limit(1);

    const docs = await db.select().from(sourceDocuments);
    const cycles = await db.select().from(recruitmentCycles);

    return NextResponse.json({
      activeRelease: release ?? null,
      aiEnabled: process.env.AI_ENABLED === "true",
      sources: docs.map((d) => ({
        id: d.id,
        publisher: d.publisher,
        noticeNumber: d.noticeNumber,
        officialUrl: d.officialUrl,
        officialPublishedAt: d.officialPublishedAt,
        lastMachineCheckedAt: d.lastCheckedAt,
        lastHumanVerifiedAt: d.humanVerifiedAt,
        verifiedBy: d.verifiedBy,
      })),
      coverage: cycles.map((c) => ({
        entrySlug: c.entrySlug,
        cycleTitle: c.cycleTitle,
        status: c.status,
      })),
    });
  } catch (err) {
    console.error("Freshness status check failed:", err);
    return NextResponse.json(
      { error: "Could not load freshness status." },
      { status: 500 }
    );
  }
}