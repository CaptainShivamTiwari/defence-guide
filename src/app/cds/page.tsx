import Link from "next/link";
import {
  CycleLifecycleCta,
  CycleLifecyclePill,
} from "@/components/CycleLifecycleBanner";
import EntryChecklist, {
  type ChecklistItemDef,
} from "@/components/EntryChecklist";
import { VERIFIED_CYCLES } from "@/domain/lifecycle";
import CdsEligibilityForm from "./CdsEligibilityForm";
import CdsNoticeReaderBox from "./CdsNoticeReaderBox";

const CDS_CHECKLIST: ChecklistItemDef[] = [
  {
    id: "cds-elig",
    category: "Eligibility",
    label:
      "Verify academy DOB window, marital status, gender, and degree stream (or DGCA CPL for AFA)",
  },
  {
    id: "cds-docs",
    category: "Documents",
    label:
      "Keep degree/final-year bonafide, Class 10/12 marksheets, and photo ID ready (do not upload here)",
  },
  {
    id: "cds-pattern",
    category: "Exam",
    label:
      "Confirm paper track: 3 papers (IMA/INA/AFA) vs. 2 papers (OTA — English & GK only)",
  },
  {
    id: "cds-admit",
    category: "Application",
    label:
      "Track e-Admit Card and exam centre updates on upsconline.nic.in before 11/04/2027",
  },
  {
    id: "cds-ssb",
    category: "SSB / CPSS",
    label:
      "Plan two-stage SSB preparation (plus CPSS requirement if opting for Air Force Academy)",
  },
];

const CDS_STAGES = [
  {
    step: "1. Multi-Academy Eligibility Check",
    detail:
      "Check age window, marital status, gender, and degree stream across IMA (100), INA (26), AFA (32), OTA Men (275), and OTA Women (18).",
  },
  {
    step: "2. Apply on Official UPSC Portal",
    detail:
      "Submit your application directly at upsconline.nic.in before 22/12/2026 (06:00 PM). Fee: ₹200 (Female, SC, and ST candidates exempted).",
  },
  {
    step: "3. Written Examination (11/04/2027)",
    detail:
      "IMA/INA/AFA: English, General Knowledge, and Elementary Mathematics (300 marks). OTA: English and General Knowledge only (200 marks).",
  },
  {
    step: "4. SSB Interview & CPSS (for AFA)",
    detail:
      "Two-stage Services Selection Board testing. Air Force Academy candidates also undergo the Computerised Pilot Selection System (CPSS).",
  },
  {
    step: "5. Medical Examination & Final Merit",
    detail:
      "Authorised military medical boards verify fitness before joining courses commencing Jan 2028 (IMA/INA/AFA) and Apr 2028 (OTA).",
  },
];

export default function CdsPage() {
  return (
    <main className="mx-auto max-w-4xl space-y-8 px-4 py-8 text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
        <nav aria-label="Breadcrumb">
          <Link href="/" className="underline hover:text-slate-900">
            Home
          </Link>{" "}
          / <span className="font-medium text-slate-900">CDS (I), 2027</span>
        </nav>
        <div className="flex gap-4">
          <Link href="/nda" className="underline hover:text-slate-900">
            Switch to NDA →
          </Link>
          <Link href="/status" className="font-medium underline hover:text-slate-900">
            Sources &amp; Status →
          </Link>
        </div>
      </div>

      <aside
        aria-label="Independence notice"
        className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
      >
        <p className="font-semibold">
          Independent Educational Project — Not Affiliated with Government of India or UPSC
        </p>
        <p className="mt-1">
          We do not accept applications, fees, OTPs, or identity documents.
          Verify all rules against official UPSC Notice 4/2027-CDS-I and apply
          only on official government portals.
        </p>
      </aside>

      <header className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              UPSC Notice 4/2027-CDS-I • 451 Tentative Vacancies
            </p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
              Combined Defence Services Examination (I), 2027
            </h1>
          </div>
          <CycleLifecyclePill cycle={VERIFIED_CYCLES.cds} />
        </div>

        <CycleLifecycleCta cycle={VERIFIED_CYCLES.cds} />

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
            <dt className="text-slate-600">Total Vacancies</dt>
            <dd className="mt-1 font-semibold">451 (5 Academies)</dd>
          </div>
        </dl>

        <p className="mt-4 text-xs text-slate-600">
          Human verified on <strong>21/12/2026</strong> against UPSC{" "}
          <a
            href="https://upsc.gov.in/exam-notification/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-slate-900"
          >
            official examination notifications
          </a>
          . Covers IMA, INA, AFA, OTA (Men), and OTA (Women).
        </p>
      </header>

      <CdsEligibilityForm />

      <CdsNoticeReaderBox />

      <EntryChecklist
        entrySlug="cds"
        heading="My Local CDS Preparation Checklist"
        items={CDS_CHECKLIST}
      />

      <section aria-labelledby="cds-roadmap-heading" className="space-y-4">
        <h2 id="cds-roadmap-heading" className="text-xl font-bold">
          CDS Selection Stage Roadmap
        </h2>
        <ol className="space-y-3">
          {CDS_STAGES.map((stage) => (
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