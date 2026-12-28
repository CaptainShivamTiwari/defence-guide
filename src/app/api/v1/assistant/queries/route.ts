import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { AssistantQueryRequestSchema } from "@/domain/contracts";
import { db } from "@/db";
import {
  evidenceSpans,
  noticeQueryEvents,
  sourceDocuments,
} from "@/db/schema";
import { type IndexedEvidence } from "@/ai/noticeReader";
import { answerNoticeQuestionWithLlmGate } from "@/ai/llmNoticeReader";

export async function POST(request: Request) {
  const startedAt = Date.now();

  try {
    const body = await request.json();
    const parsed = AssistantQueryRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid assistant query", details: parsed.error.flatten() },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const rows: IndexedEvidence[] = await db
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
          eq(evidenceSpans.releaseId, parsed.data.releaseId),
          eq(evidenceSpans.entrySlug, parsed.data.entrySlug)
        )
      );

    const asOf = rows[0]?.humanVerifiedAt ?? "unknown";
    const result = await answerNoticeQuestionWithLlmGate(parsed.data, rows, asOf);
    const latencyMs = Math.max(1, Date.now() - startedAt);

    // Log strictly zero-PII aggregate metrics (never store question text, IP, or user data)
    try {
      await db.insert(noticeQueryEvents).values({
        entrySlug: parsed.data.entrySlug,
        releaseId: parsed.data.releaseId,
        engineMode: result.engineMode,
        fallbackReason: result.fallbackReason ?? null,
        citationCount: result.citations.length,
        latencyMs,
      });
    } catch {
      // Never block or fail a user response if telemetry insert fails
    }

    return NextResponse.json(result, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "Could not process assistant query right now." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}