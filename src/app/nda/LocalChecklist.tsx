"use client";

import { useEffect, useState } from "react";
import {
  clearAllLocalData,
  loadNdaChecklist,
  saveNdaChecklist,
} from "@/pwa/localPlanStore";

const CHECKLIST_ITEMS = [
  {
    id: "elig-check",
    track: "Eligibility",
    label: "Verify DOB (01/07/2008 – 01/07/2011), marital status, and Class 12 stream",
  },
  {
    id: "doc-id",
    track: "Documents",
    label: "Keep Class 10/12 marksheet details and valid photo ID ready (do not upload here)",
  },
  {
    id: "doc-fee-exempt",
    track: "Documents",
    label: "If claiming JCO/NCO/OR ward fee exemption, obtain Principal certificate for SSB",
  },
  {
    id: "app-upsc",
    track: "Application",
    label: "Complete official application on upsconline.nic.in before 22/12/2026 (6:00 PM)",
  },
  {
    id: "prep-exam",
    track: "Preparation",
    label: "Review UPSC NDA syllabus and plan revision before 11/04/2027 exam",
  },
];

export default function LocalChecklist() {
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [isOffline, setIsOffline] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  useEffect(() => {
    loadNdaChecklist()
      .then((saved) => {
        if (saved?.completedIds) setCompletedIds(saved.completedIds);
      })
      .catch(() => {});

    const updateOnline = () => setIsOffline(!navigator.onLine);
    updateOnline();
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    return () => {
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
    };
  }, []);

  async function toggleItem(id: string) {
    const next = completedIds.includes(id)
      ? completedIds.filter((item) => item !== id)
      : [...completedIds, id];
    setCompletedIds(next);
    setStatusNote(null);
    await saveNdaChecklist({
      releaseId: "nda-2027-i-v1",
      updatedAt: new Date().toISOString(),
      completedIds: next,
    });
  }

  function handleExport() {
    const data = {
      entry: "nda-2027-i",
      releaseId: "nda-2027-i-v1",
      exportedAt: new Date().toISOString(),
      completedIds,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "nda-2027-i-checklist.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleClear() {
    await clearAllLocalData();
    setCompletedIds([]);
    setStatusNote("All local checklist data has been cleared from this device.");
  }

  return (
    <section
      aria-labelledby="checklist-heading"
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      {isOffline && (
        <div
          role="status"
          className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"
        >
          <strong>Offline Mode:</strong> Saved content release nda-2027-i-v1
          (18/12/2026). Deadlines and rules may have changed — verify on
          upsc.gov.in when online.
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="checklist-heading" className="text-xl font-bold text-slate-900">
            My Local Application Checklist
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Saved only on this device (IndexedDB). No login required, and nothing
            is sent to our servers.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            Export JSON
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="min-h-[44px] rounded-lg border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-900 hover:bg-rose-100"
          >
            Clear my data from this device
          </button>
        </div>
      </div>

      {statusNote && (
        <p role="status" className="mt-3 text-sm font-medium text-emerald-800">
          {statusNote}
        </p>
      )}

      <ul className="mt-5 space-y-3">
        {CHECKLIST_ITEMS.map((item) => {
          const checked = completedIds.includes(item.id);
          return (
            <li
              key={item.id}
              className="flex items-start gap-3 rounded-lg border border-slate-200 p-3"
            >
              <input
                id={item.id}
                type="checkbox"
                checked={checked}
                onChange={() => toggleItem(item.id)}
                className="mt-1 h-5 w-5 accent-slate-900"
              />
              <label htmlFor={item.id} className="cursor-pointer text-sm text-slate-800">
                <span className="mr-2 inline-block rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                  {item.track}
                </span>
                <span className={checked ? "line-through text-slate-500" : ""}>
                  {item.label}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}