"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  KeyRound,
  Lock,
  Ticket,
  UserCheck,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ApiError, createInvitation } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import type { InvitationResponse } from "@/types/api";

export default function AdminInvitationsPage() {
  const {
    t,
    user,
    token,
    isDemoMode,
    generatedInvites,
    addGeneratedInvite,
    managedAccounts,
    toggleAccountActivation,
  } = useApp();

  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"admin" | "medecin" | "interne">("medecin");
  const [tenantId, setTenantId] = useState<number>(user?.tenant_id ?? 1);
  const [expiresInDays, setExpiresInDays] = useState<number>(7);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const isAdmin = user?.role === "admin";

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isDemoMode || !token) {
        const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        let suffix = "";
        for (let i = 0; i < 8; i++) {
          suffix += chars[Math.floor(Math.random() * chars.length)];
        }
        const expires = new Date();
        expires.setDate(expires.getDate() + expiresInDays);

        const simulated: InvitationResponse = {
          id: Date.now(),
          code: `INV-TUN-${suffix}`,
          email: email.trim() ? email.trim().toLowerCase() : null,
          role,
          tenant_id: tenantId,
          is_used: false,
          expires_at: expires.toISOString(),
        };
        addGeneratedInvite(simulated);
        setEmail("");
        return;
      }

      const created = await createInvitation(token, {
        email: email.trim() ? email.trim() : null,
        role,
        tenant_id: tenantId,
        expires_in_days: expiresInDays,
      });
      addGeneratedInvite(created);
      setEmail("");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Impossible de générer le code d'invitation.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <div className="animate-fade-in-up mx-auto max-w-5xl space-y-6 p-6">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-[11px] font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            <KeyRound className="h-3.5 w-3.5" />
            <span>
              {isDemoMode ? t.status.demoMode : t.status.stage1Live}
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t.invitations.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t.invitations.subtitle}
          </p>
        </div>

        <div className="rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-3 text-xs font-medium text-teal-900 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-200">
          {t.invitations.defaultSeedHint}
        </div>

        {!isAdmin ? (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" />
            <div>
              <h2 className="text-base font-bold">
                {t.invitations.adminRequiredTitle}
              </h2>
              <p className="mt-1 text-sm opacity-90">
                {t.invitations.adminRequiredDesc}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-5">
              {/* Generate Form */}
              <form
                onSubmit={handleGenerate}
                className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-2"
              >
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {t.invitations.formTitle}
                </h2>

                {error && (
                  <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t.invitations.targetEmailLabel}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.invitations.targetEmailPlaceholder}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-600 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t.invitations.roleLabel}
                  </label>
                  <select
                    value={role}
                    onChange={(e) =>
                      setRole(
                        e.target.value as "admin" | "medecin" | "interne"
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="medecin">{t.roles.medecin}</option>
                    <option value="interne">{t.roles.interne}</option>
                    <option value="admin">{t.roles.admin}</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {t.invitations.tenantIdLabel}
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={tenantId}
                      onChange={(e) =>
                        setTenantId(Math.max(1, Number(e.target.value) || 1))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-600 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {t.invitations.expiresDaysLabel}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={90}
                      required
                      value={expiresInDays}
                      onChange={(e) =>
                        setExpiresInDays(
                          Math.min(
                            90,
                            Math.max(1, Number(e.target.value) || 7)
                          )
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-600 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
                >
                  <Ticket className="h-4 w-4" />
                  <span>
                    {loading
                      ? t.invitations.generating
                      : t.invitations.generateBtn}
                  </span>
                </button>
              </form>

              {/* Generated Codes List */}
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-3">
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {t.invitations.recentGenerated}
                </h2>

                {generatedInvites.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-400">
                    INV-TUN-XXXXXXXX
                  </div>
                ) : (
                  <div className="space-y-3">
                    {generatedInvites.map((inv) => (
                      <div
                        key={inv.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-700 dark:bg-slate-800/60"
                      >
                        <div>
                          <p className="font-mono text-sm font-bold text-teal-800 dark:text-teal-300">
                            {inv.code}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                            {inv.role} • {inv.email || t.invitations.anyEmail}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-400">
                            {t.invitations.expiresAt}{" "}
                            {new Date(inv.expires_at).toLocaleDateString()}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopy(inv.code)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          {copiedCode === inv.code ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              <span>{t.invitations.copied}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>{t.invitations.copyCode}</span>
                            </>
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Manual Professional ID Verification & Account Activation Queue (Cahier des charges page 6) */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex items-center gap-2.5">
                <UserCheck className="h-5 w-5 text-teal-700 dark:text-teal-400" />
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {t.invitations.accountsTitle}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.invitations.accountsSubtitle}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {managedAccounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {acc.full_name}
                        </span>
                        <span className="rounded bg-slate-200 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                          {acc.role}
                        </span>
                        {acc.cnom_number && (
                          <span className="inline-flex items-center gap-1 rounded bg-teal-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                            <BadgeCheck className="h-3 w-3" />
                            <span>{acc.cnom_number}</span>
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {acc.email}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          acc.is_active
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800"
                            : "bg-amber-50 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800"
                        }`}
                      >
                        {acc.is_active ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        <span>
                          {acc.is_active
                            ? t.invitations.accountActive
                            : t.invitations.accountInactive}
                        </span>
                      </span>

                      <button
                        type="button"
                        onClick={() => toggleAccountActivation(acc.id)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          acc.is_active
                            ? "border border-slate-200 bg-white text-slate-700 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                            : "bg-teal-700 text-white hover:bg-teal-800"
                        }`}
                      >
                        {acc.is_active
                          ? t.invitations.suspendAccountBtn
                          : t.invitations.activateAccountBtn}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
