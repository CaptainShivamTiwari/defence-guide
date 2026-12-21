import Link from "next/link";
import EligibilityForm from "./EligibilityForm";
import LocalChecklist from "./LocalChecklist";
import NoticeReaderBox from "./NoticeReaderBox";

const STAGES = [
  {
    step: "1. Preliminary Eligibility",
    detail:
      "Check DOB window (01/07/2008 – 01/07/2011), unmarried status, and Class 12 stream (any stream for Army Wing; PCM for Air Force & Naval Wings).",
  },
  {
    step: "2. Apply on Official UPSC Portal",
    detail:
      "Submit your form directly on upsconline.nic.in before 22/12/2026 (06:00 PM). Fee: ₹100 (exempt for Female, SC, ST, and eligible JCO/NCO/OR wards in Military/Sainik Schools).",
  },
  {
    step: "3. Written Examination",
    detail:
      "Scheduled for 11/04/2027 (One Day). Conducted by UPSC across notified exam centres.",
  },
  {
    step: "4. SSB Interview",
    detail:
      "Shortlisted written-exam candidates appear for Services Selection Board (SSB) intelligence and personality testing.",
  },
  {
    step: "5. Medical Examination & Final Merit",
    detail:
      "Authorised military medical boards assess fitness. Final selection depends on merit and notified vacancies for the 159th NDA / 121st INAC course starting 01/01/2028.",
  },
];

export default function NdaPage() {
  return (
    <main className="mx-auto max-w-4xl space-y-8 px-4 py-8 text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
        <nav aria-label="Breadcrumb">
          <Link href="/" className="underline hover:text-slate-900">
            Home
          </Link>{" "}
          / <span className="font-medium text-slate-900">NDA &amp; NA (I), 2027</span>
        </nav>
        <Link href="/status" className="font-medium underline hover:text-slate-900">
          Sources &amp; Data Status →
        </Link>
      </div>

      {/* Mandatory Independence & Anti-Scam Notice */}
      <aside
        aria-label="Independence notice"
        className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
      >
        <p className="font-semibold">
          Independent Educational Project — Not Affiliated with Government of India or UPSC
        </p>
        <p className="mt-1">
          We do not accept applications, recruitment payments, OTPs, or identity
          documents. Always verify details against the official UPSC notification
          and apply only on official government portals.
        </p>
      </aside>

      {/* Verified Overview Card */}
      <header className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              UPSC Notice 3/2027 NDA-I • Verified against Official PDF
            </p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
              National Defence Academy &amp; Naval Academy (I), 2027
            </h1>
          </div>
          <a
            href="https://upsconline.nic.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Apply on Official UPSC Portal ↗
          </a>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-200 pt-5 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-slate-600">Notification Date</dt>
            <dd className="mt-1 font-semibold">02/12/2026</dd>
          </div>
          <div>
            <dt className="text-slate-600">Last Date to Apply</dt>
            <dd className="mt-1 font-semibold">22/12/2026 (6:00 PM)</dd>
          </div>
          <div>
            <dt className="text-slate-600">Exam Date</dt>
            <dd className="mt-1 font-semibold">11/04/2027</dd>
          </div>
          <div>
            <dt className="text-slate-600">Course Start</dt>
            <dd className="mt-1 font-semibold">01/01/2028</dd>
          </div>
        </dl>

        <p className="mt-4 text-xs text-slate-600">
          Human verified on <strong>18/12/2026</strong> against UPSC{" "}
          <a
            href="https://upsc.gov.in/exam-notification/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-slate-900"
          >
            official examination notifications
          </a>
          . Course: 159th NDA Course / 121st INAC.
        </p>
      </header>

      {/* Interactive Eligibility Pre-Check */}
      <EligibilityForm />

      {/* Grounded Notice Reader (Reads Verified Clauses from Neon) */}
      <NoticeReaderBox />

      {/* Guest-First Local Checklist (IndexedDB) */}
      <LocalChecklist />

      {/* Accessible Stage-List Roadmap */}
      <section aria-labelledby="roadmap-heading" className="space-y-4">
        <h2 id="roadmap-heading" className="text-xl font-bold">
          Selection Stage Roadmap
        </h2>
        <ol className="space-y-3">
          {STAGES.map((stage) => (
            <li
              key={stage.step}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <h3 className="font-semibold text-slate-900">{stage.step}</h3>
              <p className="mt-1 text-sm text-slate-700">{stage.detail}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}