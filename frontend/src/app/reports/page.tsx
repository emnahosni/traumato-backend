"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/context/AppContext";

export default function ReportsPage() {
  const { t, user, reports, toggleReportStatus } = useApp();
  const [filter, setFilter] = useState<"all" | "open" | "resolved">("all");

  const isReferent = user?.role === "referent";
  const openCount = reports.filter((r) => r.status === "open").length;
  const resolvedCount = reports.filter((r) => r.status === "resolved").length;

  const filteredReports = useMemo(() => {
    if (filter === "all") return reports;
    return reports.filter((r) => r.status === filter);
  }, [reports, filter]);

  return (
    <AppShell>
      <div className="animate-fade-in-up mx-auto max-w-5xl space-y-6 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-0.5 text-[11px] font-semibold text-sky-800 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t.status.stage2Preview}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {t.reports.title}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {t.reports.subtitle}
            </p>
          </div>

          <div className="flex gap-2">
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-center dark:border-amber-800 dark:bg-amber-950/50">
              <p className="text-lg font-bold text-amber-800 dark:text-amber-300">
                {openCount}
              </p>
              <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                {t.reports.openCount}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-center dark:border-emerald-800 dark:bg-emerald-950/50">
              <p className="text-lg font-bold text-emerald-800 dark:text-emerald-300">
                {resolvedCount}
              </p>
              <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                {t.reports.resolvedCount}
              </p>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
          {(
            [
              { key: "all", label: t.reports.filterAll },
              { key: "open", label: t.reports.filterOpen },
              { key: "resolved", label: t.reports.filterResolved },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
                filter === tab.key
                  ? "bg-teal-700 text-white"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Reports List */}
        {filteredReports.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            {t.reports.empty}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredReports.map((report) => {
              const isOpen = report.status === "open";
              return (
                <div
                  key={report.id}
                  className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-800"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                          isOpen
                            ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800"
                            : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800"
                        }`}
                      >
                        {isOpen ? (
                          <AlertTriangle className="h-3.5 w-3.5" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {isOpen
                            ? t.reports.statusOpen
                            : t.reports.statusResolved}
                        </span>
                      </span>
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {report.conversation_title}
                      </span>
                    </div>

                    {isReferent ? (
                      <button
                        type="button"
                        onClick={() => toggleReportStatus(report.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        {isOpen ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span>{t.reports.markResolved}</span>
                          </>
                        ) : (
                          <>
                            <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
                            <span>{t.reports.reopen}</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <span
                        title={t.reports.referentOnlyHint}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                      >
                        <Lock className="h-3 w-3" />
                        <span>{t.reports.referentOnlyHint}</span>
                      </span>
                    )}
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                        {t.reports.reason}
                      </p>
                      <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">
                        {report.reason}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                        {t.reports.linkedMessage} (#{report.message_id})
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {report.message_excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                    <span>
                      {t.reports.reportedBy}:{" "}
                      <strong className="text-slate-600 dark:text-slate-300">
                        {report.reporter_name}
                      </strong>
                    </span>
                    <span>
                      {new Date(report.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
