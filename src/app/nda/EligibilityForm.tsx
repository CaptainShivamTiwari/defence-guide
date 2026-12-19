"use client";

import { useState } from "react";
import type { EligibilityResponse } from "@/domain/contracts";

const OUTCOME_BADGE: Record<
  EligibilityResponse["results"][number]["outcome"],
  { label: string; style: string }
> = {
  meets: {
    label: "✓ Meets published rule",
    style: "bg-emerald-100 text-emerald-900 border-emerald-300",
  },
  does_not_meet: {
    label: "✕ Does not meet rule",
    style: "bg-rose-100 text-rose-900 border-rose-300",
  },
  more_information_needed: {
    label: "? More information needed",
    style: "bg-amber-100 text-amber-900 border-amber-300",
  },
  requires_official_verification: {
    label: "! Requires official verification",
    style: "bg-blue-100 text-blue-900 border-blue-300",
  },
  not_applicable: {
    label: "— Not applicable",
    style: "bg-slate-100 text-slate-800 border-slate-300",
  },
};

export default function EligibilityForm() {
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [educationStatus, setEducationStatus] = useState("");
  const [hasPcm, setHasPcm] = useState<string>("");
  const [maritalStatus, setMaritalStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<EligibilityResponse | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = {
        entrySlug: "nda" as const,
        cycleId: "nda-2027-i",
        dateOfBirth: dateOfBirth || undefined,
        educationStatus: educationStatus || undefined,
        hasPhysicsAndMaths:
          hasPcm === "yes" ? true : hasPcm === "no" ? false : undefined,
        maritalStatus: maritalStatus || undefined,
      };

      const res = await fetch("/api/v1/eligibility/evaluations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error("Could not evaluate eligibility right now.");
      }

      const data: EligibilityResponse = await res.json();
      setResponse(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      aria-labelledby="eligibility-heading"
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h2 id="eligibility-heading" className="text-xl font-bold text-slate-900">
        Preliminary Eligibility Pre-Check (NDA &amp; NA I, 2027)
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Checked deterministically against UPSC Notice 3/2027 NDA-I. Your answers
        are not saved on any server and never appear in the URL.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="dob"
            className="block text-sm font-medium text-slate-800"
          >
            Date of Birth
          </label>
          <input
            id="dob"
            type="date"
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900"
          />
        </div>

        <div>
          <label
            htmlFor="marital"
            className="block text-sm font-medium text-slate-800"
          >
            Marital Status
          </label>
          <select
            id="marital"
            value={maritalStatus}
            onChange={(e) => setMaritalStatus(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900"
          >
            <option value="">-- Select --</option>
            <option value="unmarried">Unmarried</option>
            <option value="married">Married</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="education"
            className="block text-sm font-medium text-slate-800"
          >
            Education Status
          </label>
          <select
            id="education"
            value={educationStatus}
            onChange={(e) => setEducationStatus(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900"
          >
            <option value="">-- Select --</option>
            <option value="class_10">Class 10 / Class 11</option>
            <option value="class_12_appearing">Appearing in Class 12</option>
            <option value="class_12_passed">Passed Class 12</option>
            <option value="graduate">Graduate / Higher</option>
            <option value="other">Other / Equivalent</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="pcm"
            className="block text-sm font-medium text-slate-800"
          >
            Physics, Chemistry &amp; Maths (PCM) in Class 12?
          </label>
          <select
            id="pcm"
            value={hasPcm}
            onChange={(e) => setHasPcm(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900"
          >
            <option value="">-- Select --</option>
            <option value="yes">Yes (PCM)</option>
            <option value="no">No (Non-PCM)</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className="min-h-[44px] rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {loading ? "Checking rules..." : "Check Published Rules"}
          </button>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-900"
        >
          {error}
        </div>
      )}

      {response && (
        <div className="mt-6 space-y-4 border-t border-slate-200 pt-5">
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="font-semibold text-slate-900">
              {response.overallMessage}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Release: {response.releaseId} • Verified as of: {response.asOf}
            </p>
          </div>

          <ul className="space-y-3">
            {response.results.map((rule) => {
              const badge = OUTCOME_BADGE[rule.outcome];
              const citation = response.citations.find(
                (c) => c.id === rule.citationId
              );
              return (
                <li
                  key={rule.ruleId}
                  className="rounded-lg border border-slate-200 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-slate-900">
                      {rule.label}
                    </h3>
                    <span
                      className={`inline-block rounded-full border px-3 py-1 text-xs font-semibold ${badge.style}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-700">
                    {rule.explanation}
                  </p>
                  {citation && (
                    <p className="mt-2 text-xs text-slate-600">
                      Source:{" "}
                      <a
                        href={citation.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-slate-900"
                      >
                        {citation.publisher} — {citation.pageOrSection}
                      </a>{" "}
                      (Human verified: {citation.humanVerifiedAt})
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}