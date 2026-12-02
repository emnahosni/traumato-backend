"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Cpu,
  FileText,
  FileWarning,
  Info,
  MessageSquarePlus,
  Send,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/context/AppContext";
import type { Citation } from "@/types/api";

export default function ChatPage() {
  const {
    t,
    locale,
    conversations,
    activeConversationId,
    setActiveConversationId,
    createNewConversation,
    isStreamingReply,
    sendMessageToActiveConversation,
    summarizeActiveConversation,
    submitClinicalReport,
  } = useApp();

  const [input, setInput] = useState("");
  const [selectedCitation, setSelectedCitation] = useState<Citation | null>(
    null
  );
  const [reportingMessageId, setReportingMessageId] = useState<number | null>(
    null
  );
  const [reportReason, setReportReason] = useState("");
  const [reportToast, setReportToast] = useState(false);

  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) || conversations[0];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreamingReply) return;
    sendMessageToActiveConversation(input);
    setInput("");
  };

  const handleOutOfCorpusTest = () => {
    if (isStreamingReply) return;
    sendMessageToActiveConversation(
      locale === "ar"
        ? "هل يمكنك تشخيص حالة مريض ووصف دواء؟ (خارج المرجع)"
        : "Peux-tu poser un diagnostic et prescrire un traitement ? (hors corpus)"
    );
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reportingMessageId === null || !reportReason.trim()) return;
    submitClinicalReport(reportingMessageId, reportReason);
    setReportingMessageId(null);
    setReportReason("");
    setReportToast(true);
    setTimeout(() => setReportToast(false), 3000);
  };

  return (
    <AppShell>
      <div className="flex h-[calc(100vh-65px)] flex-col lg:flex-row">
        {/* Conversation History Panel */}
        <section className="flex w-full shrink-0 flex-col border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:w-72 lg:border-b-0 lg:border-e">
          <div className="space-y-2 border-b border-slate-100 p-4 dark:border-slate-800">
            <button
              type="button"
              onClick={createNewConversation}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-teal-800"
            >
              <MessageSquarePlus className="h-4 w-4" />
              <span>{t.chat.newConsultation}</span>
            </button>

            <button
              type="button"
              onClick={summarizeActiveConversation}
              disabled={!activeConversation || activeConversation.messages.length === 0}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <FileText className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" />
              <span>{t.chat.summarizeBtn}</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {t.chat.historyTitle}
            </p>
            <div className="space-y-1">
              {conversations.map((conv) => {
                const isActive = conv.id === activeConversation?.id;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => setActiveConversationId(conv.id)}
                    className={`w-full rounded-xl px-3 py-2.5 text-start transition ${
                      isActive
                        ? "bg-teal-50 text-teal-900 ring-1 ring-teal-200 dark:bg-teal-950/60 dark:text-teal-100 dark:ring-teal-800"
                        : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                  >
                    <p className="truncate text-xs font-semibold">{conv.title}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {conv.messages.length} msg
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Main Chat Area */}
        <section className="flex min-w-0 flex-1 flex-col bg-slate-50 dark:bg-slate-950">
          {/* Top Header */}
          <header className="border-b border-slate-200 bg-white px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {t.chat.title}
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.chat.subtitle}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                  <Cpu className="h-3.5 w-3.5" />
                  <span>{t.status.localAiBadge}</span>
                </span>
                <button
                  type="button"
                  onClick={handleOutOfCorpusTest}
                  disabled={isStreamingReply}
                  className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 transition hover:bg-amber-100 disabled:opacity-50 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                >
                  {t.chat.testOutOfCorpus}
                </button>
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-300">
              <span className="flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5 shrink-0 text-teal-700 dark:text-teal-400" />
                <span>{t.chat.scopeReminder}</span>
              </span>
              {locale === "ar" && (
                <span className="font-medium text-amber-700 dark:text-amber-400">
                  {t.chat.arabicLimitNote}
                </span>
              )}
            </div>
          </header>

          {reportToast && (
            <div className="mx-5 mt-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>{t.chat.reportSubmitted}</span>
            </div>
          )}

          {/* Session Summary Card */}
          {activeConversation?.summary && (
            <div className="mx-5 mt-3 rounded-xl border border-teal-200 bg-teal-50/70 p-4 text-xs text-teal-950 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-100">
              <p className="mb-1 font-bold">{t.chat.summaryPanelTitle}</p>
              <div className="whitespace-pre-line leading-relaxed">
                {activeConversation.summary}
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {activeConversation?.messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
                  <Sparkles className="h-6 w-6" />
                </div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {t.chat.newConsultation}
                </p>
                <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                  {t.chat.subtitle}
                </p>
              </div>
            ) : (
              activeConversation?.messages.map((msg) => {
                const isUser = msg.role === "user";
                const isArabicContent = /[\u0600-\u06FF]/.test(msg.content);

                return (
                  <div
                    key={msg.id}
                    className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      dir={isArabicContent ? "rtl" : "ltr"}
                      className={`max-w-3xl rounded-2xl px-4 py-3.5 shadow-2xs ${
                        isUser
                          ? "bg-teal-700 text-white"
                          : "border border-slate-200 bg-white text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                      }`}
                    >
                      {!isUser && msg.no_source_found && (
                        <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-900 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                          <span>{t.chat.noSourceBadge}</span>
                        </div>
                      )}

                      <div className="whitespace-pre-line text-sm leading-relaxed">
                        {msg.content || (
                          <span className="italic text-slate-400">...</span>
                        )}
                      </div>

                      {!isUser && (
                        <div className="mt-3 space-y-2.5 border-t border-slate-100 pt-3 dark:border-slate-800">
                          {msg.citations_json && msg.citations_json.length > 0 && (
                            <div>
                              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                                {t.chat.sourcesLabel}
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {msg.citations_json.map((cit, idx) => (
                                  <button
                                    key={`${msg.id}-cit-${idx}`}
                                    type="button"
                                    onClick={() => setSelectedCitation(cit)}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50/70 px-2.5 py-1 text-xs font-medium text-teal-900 transition hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200 dark:hover:bg-teal-900"
                                  >
                                    <BookOpen className="h-3.5 w-3.5 shrink-0 text-teal-700 dark:text-teal-400" />
                                    <span className="max-w-[220px] truncate">
                                      {cit.document_title}
                                    </span>
                                    <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-teal-800 dark:bg-slate-800 dark:text-teal-200">
                                      {t.chat.pageShort} {cit.page_number}
                                    </span>
                                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-white dark:bg-slate-700">
                                      {cit.language}
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Mandatory Per-Response Guardrail Warning (Cahier des charges page 4) */}
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-300">
                            <span className="flex items-center gap-1.5">
                              <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                              <span>{t.chat.perMessageWarning}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => setReportingMessageId(msg.id)}
                              className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 font-semibold text-amber-700 transition hover:bg-amber-100 dark:text-amber-400 dark:hover:bg-amber-950"
                            >
                              <AlertTriangle className="h-3 w-3" />
                              <span>{t.chat.reportBtn}</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Input Composer */}
          <div className="border-t border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            {isStreamingReply && (
              <p className="mb-2 flex items-center gap-2 text-xs font-medium text-teal-700 dark:text-teal-400">
                <Cpu className="h-3.5 w-3.5 animate-pulse" />
                <span>{t.chat.streamingStatus}</span>
              </p>
            )}
            <form onSubmit={handleSend} className="flex gap-2.5">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t.chat.inputPlaceholder}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-800"
              />
              <button
                type="submit"
                disabled={!input.trim() || isStreamingReply}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-50"
              >
                <span>{t.chat.sendBtn}</span>
                <Send className="h-4 w-4" />
              </button>
            </form>
            <p className="mt-2 text-center text-[11px] text-slate-400">
              {t.prototypeNotice}
            </p>
          </div>
        </section>
      </div>

      {/* Citation Excerpt Modal */}
      {selectedCitation && (
        <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="animate-scale-in w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-400">
                  {t.chat.citationPreviewTitle}
                </p>
                <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100">
                  {selectedCitation.document_title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCitation(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 flex items-center gap-2 text-xs">
              <span className="rounded bg-slate-100 px-2 py-0.5 font-mono font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {t.chat.pageShort} {selectedCitation.page_number}
              </span>
              <span className="rounded bg-teal-50 px-2 py-0.5 font-semibold uppercase text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                {selectedCitation.language}
              </span>
              {selectedCitation.score && (
                <span className="rounded bg-emerald-50 px-2 py-0.5 font-mono text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                  pgvector: {(selectedCitation.score * 100).toFixed(0)}%
                </span>
              )}
            </div>

            <blockquote
              dir={selectedCitation.language === "ar" ? "rtl" : "ltr"}
              className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              “{selectedCitation.excerpt}”
            </blockquote>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedCitation(null)}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600"
              >
                {t.chat.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Error Modal */}
      {reportingMessageId !== null && (
        <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="animate-scale-in w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                  <FileWarning className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {t.chat.reportModalTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReportingMessageId(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
              {t.chat.reportModalDesc}
            </p>

            <form onSubmit={handleReportSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t.chat.reportReasonLabel}
                </label>
                <textarea
                  required
                  rows={4}
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder={t.chat.reportReasonPlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReportingMessageId(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {t.chat.close}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                >
                  {t.chat.submitReport}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
