"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface FreshnessData {
  activeRelease: {
    releaseId: string;
    label: string;
    verifiedBy: string;
  } | null;
  aiEnabled: boolean;
  sources: {
    id: string;
    publisher: string;
    noticeNumber: string | null;
    officialUrl: string;
    officialPublishedAt: string | null;
    lastMachineCheckedAt: string;
    lastHumanVerifiedAt: string;
    verifiedBy: string;
  }[];
  coverage: {
    entrySlug: string;
    cycleTitle: string;
    status: string;
  }[];
}

interface TelemetryData {
  windowDays: number;
  latestChecksBySource: Record<
    string,
    {
      sourceDocumentId: string;
      httpStatus: number | null;
      reachability: string;
      sha256: string | null;
      note: string | null;
      checkedAt: string;
    }
  >;
  aiMetrics: {
    totalQueries: number;
    llmGrounded: number;
    retrievalFallback: number;
    guardrailAbstention: number;
    llmSharePct: number | null;
    fallbackRatePct: number | null;
    abstentionRatePct: number | null;
    p95LatencyMs: number | null;
  };
}

function reachabilityBadgeClass(status: string): string {
  if (status === "REACHABLE") return "bg-emerald-100 text-emerald-900";
  if (status === "BLOCKED_BY_WAF") return "bg-amber-100 text-amber-950";
  return "bg-rose-100 text-rose-900";
}

export default function StatusPage() {
  const [data, setData] = useState<FreshnessData | null>(null);
  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/v1/status/freshness")
      .then((res) => {
        if (!res.ok) throw new Error("Could not load live freshness status.");
        return res.json();
      })
      .then((json: FreshnessData) => setData(json))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Unexpected error.")
      );

    fetch("/api/v1/status/telemetry")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: TelemetryData | null) => {
        if (json) setTelemetry(json);
      })
      .catch(() => {
        // Keep freshness page usable even if telemetry table is empty
      });
  }, []);

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 text-slate-900">
      <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
        <Link href="/" className="underline hover:text-slate-900">
          Home
        </Link>{" "}
        /{" "}
        <Link href="/nda" className="underline hover:text-slate-900">
          NDA
        </Link>{" "}
        /{" "}
        <Link href="/cds" className="underline hover:text-slate-900">
          CDS
        </Link>{" "}
        / <span className="font-medium text-slate-900">Sources &amp; Data Status</span>
      </nav>

      <header>
        <h1 className="text-2xl font-bold sm:text-3xl">
          Public Sources &amp; Data Freshness Status
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Live status read directly from Neon Postgres. Machine checks, WAF
          blocks, and human verifications are tracked separately.
        </p>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-900"
        >
          {error}
        </div>
      )}

      {!data && !error && (
        <p className="text-sm text-slate-600">Loading live database status...</p>
      )}

      {data && (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold">Active Content Release</h2>
            {data.activeRelease ? (
              <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-slate-600">Release ID</dt>
                  <dd className="font-semibold">{data.activeRelease.releaseId}</dd>
                </div>
                <div>
                  <dt className="text-slate-600">Verified By</dt>
                  <dd className="font-semibold">{data.activeRelease.verifiedBy}</dd>
                </div>
                <div>
                  <dt className="text-slate-600">Notice Reader Mode</dt>
                  <dd className="font-semibold">
                    {data.aiEnabled
                      ? "AI Enabled (Citation-Gated)"
                      : "Retrieval-Only Safe Mode"}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-2 text-sm text-slate-600">No active release.</p>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold">
              Notice Reader Telemetry (Zero-PII Aggregates, Last {telemetry?.windowDays ?? 30} Days)
            </h2>
            {telemetry && telemetry.aiMetrics.totalQueries > 0 ? (
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-5">
                <div className="rounded-lg border border-slate-200 p-3">
                  <dt className="text-xs text-slate-600">Total Queries</dt>
                  <dd className="mt-1 text-lg font-bold">{telemetry.aiMetrics.totalQueries}</dd>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <dt className="text-xs text-slate-600">LLM Grounded</dt>
                  <dd className="mt-1 text-lg font-bold text-emerald-800">
                    {telemetry.aiMetrics.llmSharePct}%
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <dt className="text-xs text-slate-600">Retrieval Fallback</dt>
                  <dd className="mt-1 text-lg font-bold text-amber-800">
                    {telemetry.aiMetrics.fallbackRatePct}%
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <dt className="text-xs text-slate-600">Guardrail Abstain</dt>
                  <dd className="mt-1 text-lg font-bold text-slate-800">
                    {telemetry.aiMetrics.abstentionRatePct}%
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <dt className="text-xs text-slate-600">p95 Latency</dt>
                  <dd className="mt-1 text-lg font-bold">
                    {telemetry.aiMetrics.p95LatencyMs ?? "—"} ms
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-2 text-sm text-slate-600">
                Telemetry schema ready—no query events recorded yet in the last 30
                days. Event capture activates in Day 10 once query-route logging is
                connected.
              </p>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold">Verified Official Sources</h2>
            <ul className="mt-4 space-y-3">
              {data.sources.map((src) => {
                const latest = telemetry?.latestChecksBySource[src.id];
                return (
                  <li
                    key={src.id}
                    className="rounded-lg border border-slate-200 p-4 text-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-slate-900">
                        {src.publisher} — {src.noticeNumber ?? "Official Document"}
                      </p>
                      {latest && (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${reachabilityBadgeClass(latest.reachability)}`}
                        >
                          {latest.reachability}
                          {latest.httpStatus ? ` (${latest.httpStatus})` : ""}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Official Published: {src.officialPublishedAt ?? "Unknown"} •{" "}
                      <strong>Last Human Verified:</strong> {src.lastHumanVerifiedAt}{" "}
                      ({src.verifiedBy}) • Last Reachable Machine Check:{" "}
                      {new Date(src.lastMachineCheckedAt).toLocaleDateString()}
                    </p>
                    {latest && (
                      <p className="mt-1 text-xs text-slate-500">
                        Latest monitor attempt:{" "}
                        {new Date(latest.checkedAt).toLocaleString()}
                        {latest.sha256 ? ` • sha256:${latest.sha256}` : ""}
                        {latest.note ? ` • ${latest.note}` : ""}
                      </p>
                    )}
                    <a
                      href={src.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-block text-xs font-medium text-emerald-800 underline"
                    >
                      Open Official Source Portal ↗
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold">Entry Coverage</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {data.coverage.map((c) => (
                <li
                  key={c.entrySlug}
                  className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2"
                >
                  <span className="font-medium text-slate-900">{c.cycleTitle}</span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                    {c.status}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </main>
  );
}