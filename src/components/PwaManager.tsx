"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function PwaManager() {
  const [isOffline, setIsOffline] = useState(false);
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    setIsOffline(!navigator.onLine);

    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Ignore registration errors in restricted browser contexts
      });
    }

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  async function handleInstall() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  }

  if (!isOffline && !installPrompt) return null;

  return (
    <div className="sticky top-0 z-50 border-b border-slate-200 bg-slate-900 px-4 py-2 text-xs text-white">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2">
        <p className="font-medium">
          {isOffline
            ? "Offline mode active — saved guides and local checklists remain available. Live AI & Neon checks need internet."
            : "Install DefenceGuide for instant offline access to saved guides and checklists."}
        </p>
        {installPrompt && (
          <button
            type="button"
            onClick={handleInstall}
            className="rounded-md bg-emerald-600 px-3 py-1 font-semibold text-white hover:bg-emerald-500"
          >
            Install App
          </button>
        )}
      </div>
    </div>
  );
}
