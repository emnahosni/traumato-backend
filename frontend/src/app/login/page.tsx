"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Lock,
  Mail,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { ApiError, fetchCurrentUser, loginUser } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import { LanguageToggle } from "@/components/LanguageToggle";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function LoginPage() {
  const router = useRouter();
  const {
    t,
    user,
    isAuthReady,
    backendStatus,
    refreshBackendHealth,
    signInWithToken,
    enterDemoMode,
  } = useApp();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showOfflineFallback, setShowOfflineFallback] = useState(false);

  useEffect(() => {
    if (isAuthReady && user) {
      router.replace("/chat");
    }
  }, [isAuthReady, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setShowOfflineFallback(false);
    setLoading(true);

    try {
      const tokenRes = await loginUser(email, password);
      const profile = await fetchCurrentUser(tokenRes.access_token);
      signInWithToken(tokenRes.access_token, profile);
      router.push("/chat");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.isNetworkError) {
          setShowOfflineFallback(true);
        }
      } else {
        setError("Une erreur inattendue est survenue.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (role: "admin" | "referent" | "medecin") => {
    enterDemoMode(role);
    router.push("/chat");
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950 lg:flex-row">
      {/* Left Clinical Hero Panel */}
      <div className="bg-clinical-grid relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950 p-8 text-white lg:w-[44%] lg:p-12">
        <div className="pointer-events-none absolute -end-24 -top-24 h-72 w-72 rounded-full bg-teal-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -start-24 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl" />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white">
              <Activity className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">
              {t.brandName}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>

        <div className="my-10 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1 text-xs font-semibold text-teal-300">
            <Stethoscope className="h-3.5 w-3.5" />
            <span>{t.hospitalDefault}</span>
          </div>
          <h1 className="text-3xl font-bold leading-tight tracking-tight lg:text-4xl">
            {t.brandTagline}
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-slate-300">
            {t.auth.loginSubtitle}
          </p>

          <div className="grid gap-3 pt-2 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-800/60 p-4">
              <p className="text-xs font-semibold text-teal-400">
                {t.status.stage1Live}
              </p>
              <p className="mt-1 text-xs text-slate-300">
                OAuth2 JWT, CNOM, Invitations &amp; Multi-tenant
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-800/60 p-4">
              <p className="text-xs font-semibold text-sky-400">
                {t.status.localAiBadge}
              </p>
              <p className="mt-1 text-xs text-slate-300">
                RAG pgvector (FR/AR), Résumés, Checklists &amp; Mode Sombre
              </p>
            </div>
          </div>

          <p className="rounded-xl border border-slate-800 bg-slate-800/40 px-3.5 py-2.5 text-[11px] text-slate-300">
            {t.prototypeNotice}
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-slate-800 pt-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                backendStatus === "online"
                  ? "bg-emerald-400"
                  : backendStatus === "checking"
                  ? "bg-amber-400 animate-pulse"
                  : "bg-rose-400"
              }`}
            />
            <span>
              {backendStatus === "online"
                ? t.status.apiOnline
                : t.status.apiOffline}
            </span>
          </div>
          <button
            type="button"
            onClick={refreshBackendHealth}
            className="text-teal-400 hover:text-teal-300"
          >
            /health
          </button>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="animate-fade-in-up w-full max-w-md space-y-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {t.auth.loginTitle}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              {t.auth.loginSubtitle}
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <div className="space-y-2">
                  <p className="font-medium">{error}</p>
                  {showOfflineFallback && (
                    <div className="border-t border-rose-200/80 pt-2 text-xs dark:border-rose-800">
                      <p>{t.auth.offlinePreviewHint}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleDemoLogin("medecin")}
                          className="rounded-lg bg-teal-700 px-3 py-1.5 font-semibold text-white hover:bg-teal-800"
                        >
                          {t.auth.previewAsDoctor}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDemoLogin("referent")}
                          className="rounded-lg bg-sky-700 px-3 py-1.5 font-semibold text-white hover:bg-sky-800"
                        >
                          {t.auth.previewAsReferent}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDemoLogin("admin")}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {t.auth.previewAsAdmin}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t.auth.emailLabel}
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.auth.emailPlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pe-3 ps-9 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t.auth.passwordLabel}
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.auth.passwordPlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pe-3 ps-9 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
            >
              <span>{loading ? t.auth.loggingIn : t.auth.loginBtn}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Seeded Backend Quick-Fill & 3-Actor Offline Preview */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t.auth.quickFillTitle}
              </p>
              <ShieldCheck className="h-4 w-4 text-teal-700 dark:text-teal-400" />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setEmail("dr.amine@traumato.tn");
                  setPassword("Medecin2026!");
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {t.auth.fillDoctor}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail("admin@traumato.tn");
                  setPassword("Admin2026!");
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {t.auth.fillAdmin}
              </button>
            </div>

            {backendStatus === "offline" && (
              <div className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                <p className="mb-2 text-[11px] text-slate-500 dark:text-slate-400">
                  {t.auth.offlinePreviewBtn}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleDemoLogin("medecin")}
                    className="rounded-lg bg-teal-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
                  >
                    {t.auth.previewAsDoctor}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoLogin("referent")}
                    className="rounded-lg bg-sky-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-800"
                  >
                    {t.auth.previewAsReferent}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoLogin("admin")}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {t.auth.previewAsAdmin}
                  </button>
                </div>
              </div>
            )}
          </div>

          <p className="text-center text-sm text-slate-600 dark:text-slate-400">
            {t.auth.noAccount}{" "}
            <Link
              href="/register"
              className="font-semibold text-teal-700 hover:text-teal-800 hover:underline dark:text-teal-400"
            >
              {t.auth.goToRegister}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
