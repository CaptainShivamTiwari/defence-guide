"use client";

import { useEffect, useState } from "react";
import {
  evaluateCycleLifecycle,
  type CycleLifecycleResult,
  type CycleLifecycleState,
  type CycleSchedule,
} from "@/domain/lifecycle";

function pillColors(state: CycleLifecycleState): string {
  switch (state) {
    case "open":
      return "bg-emerald-100 text-emerald-900 border-emerald-200";
    case "closing_soon":
      return "bg-amber-100 text-amber-950 border-amber-300";
    case "closed_exam_upcoming":
      return "bg-slate-200 text-slate-900 border-slate-300";
    case "exam_day":
      return "bg-sky-100 text-sky-900 border-sky-300";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export function CycleLifecyclePill({ cycle }: { cycle: CycleSchedule }) {
  const [lifecycle, setLifecycle] = useState<CycleLifecycleResult | null>(null);

  useEffect(() => {
    setLifecycle(evaluateCycleLifecycle(cycle, new Date()));
  }, [cycle]);

  if (!lifecycle) {
    return (
      <span className="inline-flex rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
        Checking cycle status...
      </span>
    );
  }

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${pillColors(lifecycle.state)}`}
    >
      {lifecycle.badgeLabel}
    </span>
  );
}

export function CycleLifecycleCta({ cycle }: { cycle: CycleSchedule }) {
  const [lifecycle, setLifecycle] = useState<CycleLifecycleResult | null>(null);

  useEffect(() => {
    setLifecycle(evaluateCycleLifecycle(cycle, new Date()));
  }, [cycle]);

  if (!lifecycle) {
    return (
      <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
        Loading live cycle status...
      </div>
    );
  }

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
      <div className="space-y-0.5">
        <p className="text-sm font-semibold text-slate-900">{lifecycle.headline}</p>
        <p className="text-xs text-slate-600">{lifecycle.detail}</p>
      </div>
      <a
        href={lifecycle.ctaUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex min-h-[44px] items-center rounded-lg px-5 py-2.5 text-sm font-semibold text-white ${
          lifecycle.showApplyButton
            ? "bg-emerald-700 hover:bg-emerald-800"
            : "bg-slate-800 hover:bg-slate-900"
        }`}
      >
        {lifecycle.ctaLabel}
      </a>
    </div>
  );
}