"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  evaluateAllEntries,
  type AcademicStream,
  type EducationLevel,
  type EntryTrackResult,
} from "@/domain/finder";

type FilterMode = "all" | "eligible" | "open_upcoming";

function statusPill(status: EntryTrackResult["status"]) {
  if (status === "meets_published_rule") {
    return {
      text: "✓ Meets rule",
      cls: "bg-emerald-100 text-emerald-900 border-emerald-200",
    };
  }
  if (status === "does_not_meet_rule") {
    return {
      text: "✕ Not eligible",
      cls: "bg-rose-100 text-rose-900 border-rose-200",
    };
  }
  return {
    text: "? Info needed",
    cls: "bg-amber-100 text-amber-950 border-amber-200",
  };
}

export default function FinderClient() {
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState<"" | "male" | "female">("");
  const [maritalStatus, setMaritalStatus] = useState<
    "" | "unmarried" | "married" | "widow_or_divorcee_issueless"
  >("");
  const [educationStatus, setEducationStatus] = useState<"" | EducationLevel>("");
  const [stream, setStream] = useState<"" | AcademicStream>("");
  const [hasDgcaCpl, setHasDgcaCpl] = useState(false);
  const [filter, setFilter] = useState<FilterMode>("all");

  const summary = useMemo(
    () =>
      evaluateAllEntries({
        dateOfBirth: dateOfBirth || undefined,
        gender: gender || undefined,
        maritalStatus: maritalStatus || undefined,
        educationStatus: educationStatus || undefined,
        stream: stream || undefined,
        hasDgcaCpl,
      }),
    [dateOfBirth, gender, maritalStatus, educationStatus, stream, hasDgcaCpl]
  );

  const visibleTracks = useMemo(() => {
    if (filter === "eligible") {
      return summary.tracks.filter((t) => t.status === "meets_published_rule");
    }
    if (filter === "open_upcoming") {
      return summary.tracks.filter(
        (t) =>
          t.lifecycle.state === "open" ||
          t.lifecycle.state === "closing_soon" ||
          t.lifecycle.state === "upcoming"
      );
    }
    return summary.tracks;
  }, [summary.tracks, filter]);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">
          Your Profile (Runs 100% Locally in Browser)
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Nothing is sent to any server or saved online. Fill the fields below
          to evaluate all 12 officer-entry tracks simultaneously.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="f-dob" className="block text-xs font-semibold text-slate-700">
              Date of Birth
            </label>
            <input
              id="f-dob"
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="f-gender" className="block text-xs font-semibold text-slate-700">
              Gender
            </label>
            <select
              id="f-gender"
              value={gender}
              onChange={(e) => setGender(e.target.value as "" | "male" | "female")}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            >
              <option value="">-- Select --</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>

          <div>
            <label htmlFor="f-marital" className="block text-xs font-semibold text-slate-700">
              Marital Status
            </label>
            <select
              id="f-marital"
              value={maritalStatus}
              onChange={(e) =>
                setMaritalStatus(
                  e.target.value as
                    | ""
                    | "unmarried"
                    | "married"
                    | "widow_or_divorcee_issueless"
                )
              }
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
            <label htmlFor="f-edu" className="block text-xs font-semibold text-slate-700">
              Education Status
            </label>
            <select
              id="f-edu"
              value={educationStatus}
              onChange={(e) =>
                setEducationStatus(e.target.value as "" | EducationLevel)
              }
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            >
              <option value="">-- Select --</option>
              <option value="class12_appearing">Class 12 Appearing</option>
              <option value="class12_passed">Class 12 Passed</option>
              <option value="final_year_degree">Final Year Degree Appearing</option>
              <option value="graduate">Completed Graduation / Degree</option>
            </select>
          </div>

          <div>
            <label htmlFor="f-stream" className="block text-xs font-semibold text-slate-700">
              Stream / Degree Discipline
            </label>
            <select
              id="f-stream"
              value={stream}
              onChange={(e) => setStream(e.target.value as "" | AcademicStream)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            >
              <option value="">-- Select --</option>
              <option value="pcm_12">Class 12 with PCM</option>
              <option value="non_pcm_12">Class 12 (Arts / Commerce / Non-PCM)</option>
              <option value="engineering_ece_elec">
                B.E./B.Tech — ECE / Electrical / Telecom
              </option>
              <option value="engineering_mech_civil">
                B.E./B.Tech — Mechanical / Civil / Aero / Marine
              </option>
              <option value="engineering_other">
                B.E./B.Tech — CS / IT / Other Engineering
              </option>
              <option value="other_with_12_pcm">
                Other Degree + Class 12 Physics &amp; Maths
              </option>
              <option value="other_non_pcm">Other Degree (Non-PCM)</option>
            </select>
          </div>

          <div className="flex items-end pb-2">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-800">
              <input
                type="checkbox"
                checked={hasDgcaCpl}
                onChange={(e) => setHasDgcaCpl(e.target.checked)}
                className="h-4 w-4 accent-slate-900"
              />
              Valid DGCA Commercial Pilot Licence (AFA / AFCAT Flying)
            </label>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs text-slate-600">Tracks Checked</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{summary.totalTracks}</p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm">
          <p className="text-xs text-emerald-900">Tracks You Match</p>
          <p className="mt-1 text-2xl font-bold text-emerald-900">{summary.eligibleCount}</p>
        </div>
        <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 shadow-sm">
          <p className="text-xs text-sky-900">Open / Opening Soon</p>
          <p className="mt-1 text-2xl font-bold text-sky-900">
            {summary.openOrUpcomingEligibleCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs text-slate-600">Need More Info</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{summary.incompleteCount}</p>
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "all", label: `All Tracks (${summary.totalTracks})` },
            { id: "eligible", label: `Matches Me (${summary.eligibleCount})` },
            { id: "open_upcoming", label: "Open / Opening Soon" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`min-h-[40px] rounded-full border px-4 py-1.5 text-xs font-semibold ${
              filter === tab.id
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <section className="space-y-3">
        {visibleTracks.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            No tracks match this filter yet. Fill in your profile fields above
            or switch back to <strong>All Tracks</strong>.
          </div>
        ) : (
          visibleTracks.map((track) => {
            const pill = statusPill(track.status);
            return (
              <article
                key={track.trackId}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                      {track.entryName} • {track.vacanciesLabel}
                    </p>
                    <h3 className="text-lg font-bold text-slate-900">
                      {track.academyOrBranch}
                    </h3>
                    <p className="text-xs text-slate-600">
                      Selection: {track.selectionMode}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${pill.cls}`}
                    >
                      {pill.text}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        track.verificationStatus === "human_verified"
                          ? "bg-slate-100 text-slate-800"
                          : "bg-amber-100 text-amber-950"
                      }`}
                    >
                      {track.verificationStatus === "human_verified"
                        ? "Human Verified"
                        : "Confirm Official PDF"}
                    </span>
                  </div>
                </div>

                <ul className="mt-3 space-y-1 text-sm text-slate-700">
                  {track.reasons.map((r) => (
                    <li key={r}>• {r}</li>
                  ))}
                </ul>

                {track.caveat && (
                  <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-950">
                    {track.caveat}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
                  <span className="font-medium text-slate-700">
                    Cycle: <strong>{track.lifecycle.badgeLabel}</strong>
                  </span>
                  <div className="flex flex-wrap gap-3">
                    {track.internalRoute && (
                      <Link
                        href={track.internalRoute}
                        className="font-semibold text-slate-900 underline"
                      >
                        Open Detailed Guide →
                      </Link>
                    )}
                    <a
                      href={track.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-emerald-800 underline"
                    >
                      Official Portal ↗
                    </a>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>
    </div>
  );
}