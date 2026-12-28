import { NextResponse } from "next/server";
import { desc, gte } from "drizzle-orm";
import { db } from "@/db";
import { noticeQueryEvents, sourceCheckRuns } from "@/db/schema";

interface LatestSourceCheck {
  sourceDocumentId: string;
  httpStatus: number | null;
  reachability: string;
  sha256: string | null;
  note: string | null;
  checkedAt: string;
}

export async function GET() {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [checkRows, queryRows] = await Promise.all([
      db
        .select()
        .from(sourceCheckRuns)
        .orderBy(desc(sourceCheckRuns.checkedAt))
        .limit(50),
      db
        .select()
        .from(noticeQueryEvents)
        .where(gte(noticeQueryEvents.createdAt, thirtyDaysAgo)),
    ]);

    const latestChecksBySource: Record<string, LatestSourceCheck> = {};
    for (const row of checkRows) {
      if (!latestChecksBySource[row.sourceDocumentId]) {
        latestChecksBySource[row.sourceDocumentId] = {
          sourceDocumentId: row.sourceDocumentId,
          httpStatus: row.httpStatus,
          reachability: row.reachability,
          sha256: row.sha256,
          note: row.note,
          checkedAt: row.checkedAt.toISOString(),
        };
      }
    }

    const total = queryRows.length;
    const llmGrounded = queryRows.filter((q) => q.engineMode === "llm_grounded").length;
    const retrievalFallback = queryRows.filter(
      (q) => q.engineMode === "retrieval_fallback"
    ).length;
    const guardrailAbstention = queryRows.filter(
      (q) => q.engineMode === "guardrail_abstention"
    ).length;

    const sortedLatencies = queryRows
      .map((q) => q.latencyMs)
      .sort((a, b) => a - b);
    const p95LatencyMs =
      sortedLatencies.length > 0
        ? sortedLatencies[
            Math.max(0, Math.ceil(0.95 * sortedLatencies.length) - 1)
          ]
        : null;

    const pct = (n: number) =>
      total > 0 ? Math.round((n / total) * 1000) / 10 : null;

    return NextResponse.json(
      {
        windowDays: 30,
        latestChecksBySource,
        aiMetrics: {
          totalQueries: total,
          llmGrounded,
          retrievalFallback,
          guardrailAbstention,
          llmSharePct: pct(llmGrounded),
          fallbackRatePct: pct(retrievalFallback),
          abstentionRatePct: pct(guardrailAbstention),
          p95LatencyMs,
        },
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not load governance telemetry right now." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}