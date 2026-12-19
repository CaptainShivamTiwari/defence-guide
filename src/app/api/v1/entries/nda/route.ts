import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  contentReleases,
  evidenceSpans,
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

    if (!release) {
      return NextResponse.json(
        { error: "No active verified content release found." },
        { status: 404 }
      );
    }

    const [cycle] = await db
      .select()
      .from(recruitmentCycles)
      .where(
        and(
          eq(recruitmentCycles.releaseId, release.releaseId),
          eq(recruitmentCycles.entrySlug, "nda")
        )
      )
      .limit(1);

    const citations = await db
      .select({
        id: evidenceSpans.id,
        topic: evidenceSpans.topic,
        publisher: sourceDocuments.publisher,
        documentTitle: sourceDocuments.documentTitle,
        officialUrl: sourceDocuments.officialUrl,
        pageOrSection: evidenceSpans.pageOrSection,
        excerpt: evidenceSpans.excerpt,
        officialPublishedAt: sourceDocuments.officialPublishedAt,
        humanVerifiedAt: sourceDocuments.humanVerifiedAt,
      })
      .from(evidenceSpans)
      .innerJoin(
        sourceDocuments,
        eq(evidenceSpans.sourceDocumentId, sourceDocuments.id)
      )
      .where(
        and(
          eq(evidenceSpans.releaseId, release.releaseId),
          eq(evidenceSpans.entrySlug, "nda")
        )
      );

    return NextResponse.json({
      releaseId: release.releaseId,
      asOf: citations[0]?.humanVerifiedAt ?? "unknown",
      verifiedBy: release.verifiedBy,
      cycle: cycle ?? null,
      citations,
    });
  } catch (err) {
    console.error("Failed to read NDA entry from Neon:", err);
    return NextResponse.json(
      { error: "Database read failed." },
      { status: 500 }
    );
  }
}