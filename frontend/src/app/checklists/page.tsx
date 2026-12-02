"use client";

import React from "react";
import {
  CheckSquare,
  ClipboardList,
  RotateCcw,
  Square,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/context/AppContext";

export default function ChecklistsPage() {
  const { t, locale, checklists, toggleChecklistItem, resetChecklist } =
    useApp();

  return (
    <AppShell>
      <div className="animate-fade-in-up mx-auto max-w-6xl space-y-6 p-6">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-0.5 text-[11px] font-semibold text-teal-800 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
            <ClipboardList className="h-3.5 w-3.5" />
            <span>{t.status.stage2Preview}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t.checklists.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t.checklists.subtitle}
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {checklists.map((chk) => {
            const total = chk.items.length;
            const completed = chk.items.filter((i) => i.checked).length;
            const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

            return (
              <div
                key={chk.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-800"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-md bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-teal-800 dark:bg-teal-950/70 dark:text-teal-300">
                      {locale === "ar" ? chk.category_ar : chk.category_fr}
                    </span>
                    <button
                      type="button"
                      onClick={() => resetChecklist(chk.id)}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>{t.checklists.resetBtn}</span>
                    </button>
                  </div>

                  <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-slate-100">
                    {locale === "ar" ? chk.title_ar : chk.title_fr}
                  </h2>

                  <div className="mt-3">
                    <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      <span>{t.checklists.progressLabel}</span>
                      <span>
                        {completed}/{total} ({percent}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-teal-600 transition-all"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>

                  <ul className="mt-4 space-y-2">
                    {chk.items.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => toggleChecklistItem(chk.id, item.id)}
                          className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-start text-xs transition ${
                            item.checked
                              ? "border-emerald-200 bg-emerald-50/60 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
                              : "border-slate-200/80 bg-slate-50/50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:bg-slate-800"
                          }`}
                        >
                          {item.checked ? (
                            <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                          )}
                          <span
                            className={
                              item.checked ? "line-through opacity-80" : ""
                            }
                          >
                            {locale === "ar" ? item.label_ar : item.label_fr}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="mt-4 border-t border-slate-100 pt-3 text-[11px] font-medium text-slate-400 dark:border-slate-800">
                  {t.checklists.sourcePrefix} {chk.source_ref}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
