"use client";

import { useEffect, useState } from "react";

export interface ChecklistItemDef {
  id: string;
  category: string;
  label: string;
}

interface Props {
  entrySlug: string;
  heading: string;
  items: ChecklistItemDef[];
}

export default function EntryChecklist({ entrySlug, heading, items }: Props) {
  const storageKey = `defence-guide-checklist:${entrySlug}:v1`;
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [wipedMsg, setWipedMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setCheckedIds(parsed.filter((v): v is string => typeof v === "string"));
        }
      }
    } catch {
      // Ignore unavailable/corrupted localStorage gracefully
    }
  }, [storageKey]);

  function toggleItem(id: string) {
    setWipedMsg(null);
    setCheckedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }

  function exportJson() {
    const payload = {
      entrySlug,
      exportedAt: new Date().toISOString(),
      completedCount: checkedIds.length,
      totalCount: items.length,
      items: items.map((item) => ({
        ...item,
        completed: checkedIds.includes(item.id),
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${entrySlug}-checklist.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function clearData() {
    setCheckedIds([]);
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // Ignore
    }
    setWipedMsg("All local checklist data for this entry has been cleared from this device.");
  }

  return (
    <section
      aria-labelledby={`${entrySlug}-checklist-heading`}
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id={`${entrySlug}-checklist-heading`} className="text-xl font-bold text-slate-900">
            {heading}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Saved only on this device (local browser storage). No login required,
            and nothing is sent to our servers.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-800">
          {checkedIds.length} / {items.length} done
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={exportJson}
          className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
        >
          Export JSON
        </button>
        <button
          type="button"
          onClick={clearData}
          className="min-h-[40px] rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
        >
          Clear my data from this device
        </button>
      </div>

      {wipedMsg && (
        <p className="mt-3 text-xs font-medium text-emerald-800">{wipedMsg}</p>
      )}

      <ul className="mt-4 space-y-2">
        {items.map((item) => {
          const checked = checkedIds.includes(item.id);
          return (
            <li key={item.id}>
              <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleItem(item.id)}
                  className="h-4 w-4 accent-slate-900"
                />
                <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                  {item.category}
                </span>
                <span className={checked ? "text-slate-500 line-through" : "text-slate-900"}>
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