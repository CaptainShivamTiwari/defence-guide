"use client";

import { useState } from "react";
import type { CdsEligibilityResponse } from "@/domain/cdsContracts";

export default function CdsEligibilityForm() {
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState("");
  const [maritalStatus, setMaritalStatus] = useState("");
  const [educationStatus, setEducationStatus] = useState("");
  const [degreeStream, setDegreeStream] = useState("");
  const [hasDgcaCpl, setHasDgcaCpl] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CdsEligibilityResponse | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload: Record<string, unknown> = { hasDgcaCpl };
      if (dateOfBirth) payload.dateOfBirth = dateOfBirth;
      if (gender) payload.gender = gender;
      if (maritalStatus) payload.maritalStatus = maritalStatus;
      if (educationStatus) payload.educationStatus = educationStatus;
      if (degreeStream) payload.degreeStream = degreeStream;

      const res = await fetch("/api/v1/eligibility/cds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error("Could not evaluate CDS eligibility rules right now.");
      }

      const data: CdsEligibilityResponse = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      aria-labelledby="cds-elig-heading"
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h2 id="cds-elig-heading" className="text-xl font-bold text-slate-900">
        5-Academy Eligibility Matrix (CDS I, 2027)
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Checked deterministically against UPSC Notice 4/2027-CDS-I across IMA,
        INA, AFA, OTA (Men), and OTA (Women). Your answers are never stored.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cds-dob" className="block text-xs font-semibold text-slate-700">
            Date of Birth
          </label>
          <input
            id="cds-dob"
            type="date"
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="cds-gender" className="block text-xs font-semibold text-slate-700">
            Gender
          </label>
          <select
            id="cds-gender"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          >
            <option value="">-- Select --</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>

        <div>
          <label htmlFor="cds-marital" className="block text-xs font-semibold text-slate-700">
            Marital Status
          </label>
          <select
            id="cds-marital"
            value={maritalStatus}
            onChange={(e) => setMaritalStatus(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          >
            <option value="">-- Select --</option>
            <option value="unmarried">Unmarried</option>
            <option value="married">Married</option>
            <option value="widow_or_divorcee_issueless">
              Issueless Widow / Divorcee (Not Remarried)
            </option>
          </select>
        </div>

        <div>
          <label htmlFor="cds-edu" className="block text-xs font-semibold text-slate-700">
            Graduation Status
          </label>
          <select
            id="cds-edu"
            value={educationStatus}
            onChange={(e) => setEducationStatus(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          >
            <option value="">-- Select --</option>
            <option value="graduate">Completed University Degree</option>
            <option value="final_year_appearing">Final Year / Semester Appearing</option>
            <option value="not_graduate">Not Yet in Final Year</option>
          </select>
        </div>

        <div>
          <label htmlFor="cds-stream" className="block text-xs font-semibold text-slate-700">
            Degree Stream / Class 12 PCM
          </label>
          <select
            id="cds-stream"
            value={degreeStream}
            onChange={(e) => setDegreeStream(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          >
            <option value="">-- Select --</option>
            <option value="engineering">Engineering Degree (B.E. / B.Tech.)</option>
            <option value="bsc_physics_with_12_pcm">B.Sc. (Physics) + Class 12 PCM</option>
            <option value="other_with_12_pcm">Other Degree + Class 12 Physics &amp; Maths</option>
            <option value="other_non_pcm">Other Degree (Non-PCM)</option>
          </select>
        </div>

        <div className="flex items-end pb-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-800">
            <input
              type="checkbox"
              checked={hasDgcaCpl}
              onChange={(e) => setHasDgcaCpl(e.target.checked)}
              className="h-4 w-4 accent-slate-900"
            />
            Hold valid DGCA Commercial Pilot Licence (AFA age relaxation)
          </label>
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className="min-h-[44px] rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {loading ? "Evaluating 5 Academies..." : "Check All 5 CDS Academies"}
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

      {result && (
        <div className="mt-6 space-y-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
            <p className="font-semibold text-slate-900">{result.summary}</p>
            <p className="mt-1 text-xs text-slate-600">
              Release: {result.releaseId} • Verified as of: {result.asOf}
            </p>
          </div>

          <div className="grid gap-3">
            {result.academies.map((academy) => {
              const badge =
                academy.status === "meets_published_rule"
                  ? "bg-emerald-100 text-emerald-900"
                  : academy.status === "does_not_meet_rule"
                  ? "bg-rose-100 text-rose-900"
                  : "bg-amber-100 text-amber-950";
              const label =
                academy.status === "meets_published_rule"
                  ? "✓ Meets published rule"
                  : academy.status === "does_not_meet_rule"
                  ? "✕ Does not meet rule"
                  : "? More info needed";

              return (
                <div
                  key={academy.academyCode}
                  className="rounded-lg border border-slate-200 p-4 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {academy.academyName}
                      </h3>
                      <p className="text-xs text-slate-600">
                        {academy.courseInfo} • Tentative Vacancies: {academy.vacancies}
                      </p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badge}`}>
                      {label}
                    </span>
                  </div>

                  <ul className="mt-2 space-y-1 text-slate-700">
                    {academy.reasons.map((r) => (
                      <li key={r}>• {r}</li>
                    ))}
                  </ul>

                  <p className="mt-2 text-xs text-slate-500">
                    Source: {academy.citations[0]?.publisher} —{" "}
                    {academy.citations[0]?.pageOrSection} (Human verified:{" "}
                    {academy.citations[0]?.humanVerifiedAt})
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}