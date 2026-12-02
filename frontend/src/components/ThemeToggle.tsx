"use client";

import { Moon, Sun } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function ThemeToggle() {
  const { theme, toggleTheme, t } = useApp();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={t.theme.toggleLabel}
      aria-label={t.theme.toggleLabel}
      className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-slate-600 shadow-2xs transition-all duration-150 hover:border-slate-300 hover:bg-slate-50 active:scale-95 dark:border-slate-700/80 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:bg-slate-800"
    >
      {theme === "dark" ? (
        <Sun className="h-4 w-4 text-amber-400 transition-transform duration-200 hover:rotate-12" />
      ) : (
        <Moon className="h-4 w-4 text-slate-600 transition-transform duration-200 hover:-rotate-12" />
      )}
    </button>
  );
}
