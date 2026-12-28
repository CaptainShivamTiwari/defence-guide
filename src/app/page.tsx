import Link from "next/link";
import { CycleLifecyclePill } from "@/components/CycleLifecycleBanner";
import { VERIFIED_CYCLES } from "@/domain/lifecycle";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col justify-center gap-8 px-4 py-12 text-slate-900">
      <div className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
          Independent Defence Career Navigator • Verified &amp; Upcoming 2027 Cycles
        </p>
        <h1 className="text-3xl font-bold sm:text-4xl">
          Clear, Source-Cited Guidance for Indian Defence Entries
        </h1>
        <p className="max-w-2xl text-base text-slate-700">
          Deterministic multi-entry eligibility checks, citation-gated AI Notice
          Reader answers from Neon Postgres, offline-capable local checklists,
          and direct links to official portals—no login required.
        </p>
      </div>

      <section className="rounded-xl border border-emerald-300 bg-emerald-50 p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-900">
          New • Check 12 Tracks at Once
        </p>
        <h2 className="mt-1 text-2xl font-bold text-slate-900">
          Unified Eligibility Finder (NDA · CDS · AFCAT · Navy SSC)
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-700">
          Enter your DOB, gender, marital status, and education once to see
          every matching track — including <strong>Indian Navy SSC Jan 2028 (ST 28)</strong>{" "}
          (270 posts, no written exam, opening <strong>01 Jan 2027</strong>).
        </p>
        <Link
          href="/finder"
          className="mt-4 inline-flex min-h-[44px] items-center rounded-lg bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900"
        >
          Open Unified Eligibility Finder →
        </Link>
      </section>

      <section
        aria-label="Detailed verified entry guides"
        className="grid gap-4 sm:grid-cols-2"
      >
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
              After Class 12 • UPSC 3/2027 NDA-I
            </p>
            <h2 className="text-xl font-bold">NDA &amp; NA (I), 2027</h2>
            <CycleLifecyclePill cycle={VERIFIED_CYCLES.nda} />
            <p className="pt-1 text-sm text-slate-600">
              Check Army, Air Force &amp; Naval Wing rules, track your local
              checklist, and query verified UPSC clauses.
            </p>
          </div>
          <Link
            href="/nda"
            className="mt-5 inline-flex min-h-[44px] w-fit items-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Open NDA Guide →
          </Link>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
              Graduates &amp; Final Year • UPSC 4/2027-CDS-I
            </p>
            <h2 className="text-xl font-bold">CDS (I), 2027</h2>
            <CycleLifecyclePill cycle={VERIFIED_CYCLES.cds} />
            <p className="pt-1 text-sm text-slate-600">
              Evaluate all 5 academies (IMA, INA, AFA, OTA Men &amp; Women — 451
              vacancies) simultaneously with official citations.
            </p>
          </div>
          <Link
            href="/cds"
            className="mt-5 inline-flex min-h-[44px] w-fit items-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Open CDS Guide →
          </Link>
        </div>
      </section>

      <div>
        <Link
          href="/status"
          className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        >
          View Public Sources, Telemetry &amp; Data Freshness Status →
        </Link>
      </div>
    </main>
  );
}