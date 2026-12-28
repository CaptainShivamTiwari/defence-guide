"use client";

import { useState } from "react";
import type { GroundedNoticeResult } from "@/ai/llmNoticeReader";

const SAMPLE_QUESTIONS = [
  "Are OBC or EWS candidates exempted from the application fee?",
  "Can Class 12 appearing students apply for NDA?",
  "Do I need PCM for the Army Wing?",
  "What will be the cutoff and my selection chance?",
];

export default function NoticeReaderBox() {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GroundedNoticeResult | null>(null);

  async function askQuestion(qText: string) {
    const trimmed = qText.trim();
    if (trimmed.length < 3) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/v1/assistant/queries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "notice_reader",
          entrySlug: "nda",
          releaseId: "nda-2027-i-v1",
          question: trimmed,
        }),
      });

      if (!res.ok) {
        throw new Error("Could not query the Notice Reader right now.");
      }

      const data: GroundedNoticeResult = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    askQuestion(question);
  }

  return (
    <section
      aria-labelledby="notice-reader-heading"
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h2
        id="notice-reader-heading"
        className="text-xl font-bold text-slate-900"
      >
        Ask the Verified Notice Reader (NDA &amp; NA I, 2027)
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Answers are strictly grounded in human-verified UPSC clauses from our
        Neon database. It refuses to guess cutoffs, selection odds, or medical
        fitness.
      </p>
      <p className="mt-1 text-xs font-medium text-amber-800">
        Privacy note: Ask only about public UPSC rules — do not enter personal
        info (DOB, name, phone, or IDs).
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {SAMPLE_QUESTIONS.map((sample) => (
          <button
            key={sample}
            type="button"
            onClick={() => {
              setQuestion(sample);
              askQuestion(sample);
            }}
            className="rounded-full border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100"
          >
            {sample}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row">
        <label htmlFor="notice-question" className="sr-only">
          Ask a question about the UPSC NDA notification
        </label>
        <input
          id="notice-question"
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="e.g., What is the age limit or fee exemption rule?"
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900"
        />
        <button
          type="submit"
          disabled={loading || question.trim().length < 3}
          className="min-h-[44px] rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
        >
          {loading ? "Checking Notice..." : "Ask Notice Reader"}
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-900"
        >
          {error}
        </div>
      )}

      {result && (
        <div className="mt-5 space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-800">
              Engine: {result.engineMode}
            </span>
            <span className="text-xs text-slate-500">
              Release: {result.releaseId}
            </span>
          </div>

          <p className="whitespace-pre-line font-medium text-slate-900">
            {result.answer}
          </p>

          {result.citations.length > 0 && (
            <div className="border-t border-slate-200 pt-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Verified Database Citations ({result.releaseId})
              </p>
              <ul className="mt-2 space-y-1 text-xs text-slate-700">
                {result.citations.map((c) => (
                  <li key={c.id}>
                    •{" "}
                    <a
                      href={c.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-slate-900"
                    >
                      {c.publisher} — {c.pageOrSection}
                    </a>{" "}
                    (Human verified: {c.humanVerifiedAt})
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="border-t border-slate-200 pt-3 text-xs text-slate-600">
            <p>
              <strong>Limitations:</strong> {result.limitations}
            </p>
            <p className="mt-1">
              <strong>Official Next Action:</strong> {result.officialNextAction}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}