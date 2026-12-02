"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Info,
  Lock,
  Plus,
  Search,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/context/AppContext";
import type { DocumentLanguage, MedicalDocument } from "@/types/api";

export default function DocumentsPage() {
  const { t, user, documents, addPreviewDocument, toggleDocumentValidation } =
    useApp();

  const [search, setSearch] = useState("");
  const [langFilter, setLangFilter] = useState<"all" | DocumentLanguage>("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "validated" | "pending"
  >("all");

  const [uploadOpen, setUploadOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newLang, setNewLang] = useState<DocumentLanguage>("fr");
  const [newFileName, setNewFileName] = useState("");
  const [summaryDoc, setSummaryDoc] = useState<MedicalDocument | null>(null);

  const isReferent = user?.role === "referent";

  const filteredDocs = useMemo(() => {
    return documents.filter((doc) => {
      const matchesSearch = doc.title
        .toLowerCase()
        .includes(search.trim().toLowerCase());
      const matchesLang = langFilter === "all" || doc.language === langFilter;
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "validated" && doc.is_validated) ||
        (statusFilter === "pending" && !doc.is_validated);
      return matchesSearch && matchesLang && matchesStatus;
    });
  }, [documents, search, langFilter, statusFilter]);

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addPreviewDocument(newTitle, newLang, newFileName || "protocole.pdf");
    setNewTitle("");
    setNewFileName("");
    setUploadOpen(false);
  };

  return (
    <AppShell>
      <div className="animate-fade-in-up mx-auto max-w-6xl space-y-6 p-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-0.5 text-[11px] font-semibold text-sky-800 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t.status.stage2Preview}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {t.documents.title}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {t.documents.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
          >
            <Plus className="h-4 w-4" />
            <span>{t.documents.uploadBtn}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <Info className="h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400" />
          <span>{t.documents.stage2Banner}</span>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.documents.searchPlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pe-3 ps-9 text-sm text-slate-900 outline-none focus:border-teal-600 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={langFilter}
              onChange={(e) =>
                setLangFilter(e.target.value as "all" | DocumentLanguage)
              }
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="all">{t.documents.allLanguages}</option>
              <option value="fr">FR</option>
              <option value="ar">AR</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as "all" | "validated" | "pending"
                )
              }
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="all">{t.documents.allStatus}</option>
              <option value="validated">{t.documents.validated}</option>
              <option value="pending">{t.documents.pendingValidation}</option>
            </select>
          </div>
        </div>

        {/* Documents Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          {filteredDocs.map((doc) => {
            const isArabic = doc.language === "ar";
            return (
              <div
                key={doc.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-800"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[11px] font-bold uppercase text-white dark:bg-slate-700">
                        {doc.language}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          doc.is_validated
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800"
                            : "bg-amber-50 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800"
                        }`}
                      >
                        {doc.is_validated ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        <span>
                          {doc.is_validated
                            ? t.documents.validated
                            : t.documents.pendingValidation}
                        </span>
                      </span>
                    </div>
                  </div>

                  <h2
                    dir={isArabic ? "rtl" : "ltr"}
                    className="mt-3 text-base font-bold leading-snug text-slate-900 dark:text-slate-100"
                  >
                    {doc.title}
                  </h2>
                  <p className="mt-1.5 truncate font-mono text-xs text-slate-400">
                    {doc.file_path}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {doc.chunk_count} {t.documents.chunks}
                    </span>
                    <span>
                      {t.documents.tenantLabel}
                      {doc.tenant_id}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSummaryDoc(doc)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <BookOpen className="h-3 w-3 text-teal-700 dark:text-teal-400" />
                      <span>{t.documents.summaryBtn}</span>
                    </button>

                    {isReferent ? (
                      <button
                        type="button"
                        onClick={() => toggleDocumentValidation(doc.id)}
                        className="rounded-lg bg-teal-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-teal-800"
                      >
                        {doc.is_validated
                          ? t.documents.unvalidateBtn
                          : t.documents.validateBtn}
                      </button>
                    ) : (
                      <span
                        title={t.documents.referentOnlyHint}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                      >
                        <Lock className="h-3 w-3" />
                        <span>{t.roles.referent}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Document Summary Modal */}
      {summaryDoc && (
        <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="animate-scale-in w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-400">
                  {t.documents.summaryModalTitle}
                </p>
                <h3
                  dir={summaryDoc.language === "ar" ? "rtl" : "ltr"}
                  className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100"
                >
                  {summaryDoc.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSummaryDoc(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p
              dir={summaryDoc.language === "ar" ? "rtl" : "ltr"}
              className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {summaryDoc.summary}
            </p>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSummaryDoc(null)}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-700"
              >
                {t.chat.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Protocol Modal */}
      {uploadOpen && (
        <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="animate-scale-in w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {t.documents.uploadModalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleUpload} className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t.documents.uploadTitleLabel}
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={t.documents.uploadTitlePlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-600 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t.documents.uploadLangLabel}
                </label>
                <select
                  value={newLang}
                  onChange={(e) =>
                    setNewLang(e.target.value as DocumentLanguage)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="fr">Français (FR)</option>
                  <option value="ar">العربية (AR)</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t.documents.uploadFileLabel}
                </label>
                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3.5 py-3 text-xs text-slate-600 hover:border-teal-500 hover:bg-teal-50/30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  <Upload className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                  <span>{newFileName || "Sélectionner un fichier .pdf"}</span>
                  <input
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setNewFileName(file.name);
                    }}
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUploadOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {t.chat.close}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                >
                  {t.documents.uploadSubmit}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
