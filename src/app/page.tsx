import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 px-4 py-12 text-slate-900">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
        Independent Defence Career Navigator • Milestone 1 Beta
      </p>
      <h1 className="text-3xl font-bold sm:text-4xl">
        Clear, Source-Cited Guidance for Indian Defence Entries
      </h1>
      <p className="text-base text-slate-700">
        Check published eligibility rules, ask the verified Notice Reader, track
        your local checklist, and go straight to official government portals—no
        login required.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/nda"
          className="inline-flex min-h-[44px] items-center rounded-lg bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Explore NDA &amp; NA (I), 2027 →
        </Link>
        <Link
          href="/status"
          className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        >
          Sources &amp; Data Status
        </Link>
      </div>
    </main>
  );
}