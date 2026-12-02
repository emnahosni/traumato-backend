"use client";

import { Globe } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function LanguageToggle() {
  const { locale, setLocale } = useApp();

  return (
    <div
      className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-semibold shadow-2xs"
      role="group"
      aria-label="Language switcher"
    >
      <Globe className="mx-1.5 h-3.5 w-3.5 text-slate-400" />
      <button
        type="button"
        onClick={() => setLocale("fr")}
        className={`rounded-md px-2.5 py-1 transition-colors ${
          locale === "fr"
            ? "bg-teal-700 text-white"
            : "text-slate-600 hover:bg-slate-100"
        }`}
      >
        FR
      </button>
      <button
        type="button"
        onClick={() => setLocale("ar")}
        className={`rounded-md px-2.5 py-1 transition-colors ${
          locale === "ar"
            ? "bg-teal-700 text-white"
            : "text-slate-600 hover:bg-slate-100"
        }`}
      >
        AR
      </button>
    </div>
  );
}
