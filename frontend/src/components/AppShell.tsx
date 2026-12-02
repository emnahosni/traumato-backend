"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  Building2,
  ChevronDown,
  ClipboardList,
  FileText,
  KeyRound,
  LogOut,
  Menu,
  MessageSquareText,
  RefreshCw,
  ShieldCheck,
  Ticket,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { LanguageToggle } from "@/components/LanguageToggle";
import { ThemeToggle } from "@/components/ThemeToggle";
import { NotificationsMenu } from "@/components/NotificationsMenu";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    t,
    user,
    isDemoMode,
    isAuthReady,
    backendStatus,
    refreshBackendHealth,
    logout,
    toggleTwoFactor,
    reports,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  useEffect(() => {
    if (isAuthReady && !user) {
      router.replace("/login");
    }
  }, [isAuthReady, user, router]);

  if (!isAuthReady || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-600 shadow-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <Activity className="h-4 w-4 animate-pulse text-teal-700 dark:text-teal-400" />
          <span>{t.brandName}...</span>
        </div>
      </div>
    );
  }

  const openReportsCount = reports.filter((r) => r.status === "open").length;

  const navItems = [
    {
      href: "/chat",
      label: t.nav.chat,
      icon: MessageSquareText,
      badge: null,
    },
    {
      href: "/checklists",
      label: t.nav.checklists,
      icon: ClipboardList,
      badge: null,
    },
    {
      href: "/documents",
      label: t.nav.documents,
      icon: FileText,
      badge: null,
    },
    {
      href: "/reports",
      label: t.nav.reports,
      icon: AlertTriangle,
      badge: openReportsCount > 0 ? openReportsCount : null,
    },
    {
      href: "/admin/invitations",
      label: t.nav.invitations,
      icon: Ticket,
      badge: "Live",
    },
  ];

  const roleLabel =
    user.role === "admin"
      ? t.roles.admin
      : user.role === "referent"
      ? t.roles.referent
      : user.role === "interne"
      ? t.roles.interne
      : t.roles.medecin;

  const initials = user.full_name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const handleLogout = () => {
    setProfileMenuOpen(false);
    logout();
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6">
          {/* Left: Brand & Status */}
          <div className="flex items-center gap-3">
            <Link href="/chat" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-teal-800 text-white shadow-xs">
                <Activity className="h-5 w-5" />
              </div>
              <div className="hidden sm:block">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100">
                    {t.brandName}
                  </span>
                  <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-700 dark:bg-teal-950 dark:text-teal-300">
                    FR/AR
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      backendStatus === "online"
                        ? "bg-emerald-500"
                        : backendStatus === "checking"
                        ? "bg-amber-400 animate-pulse"
                        : "bg-rose-500"
                    }`}
                  />
                  <span>
                    {isDemoMode
                      ? t.status.demoMode
                      : backendStatus === "online"
                      ? t.status.apiOnline
                      : t.status.apiOffline}
                  </span>
                </div>
              </div>
            </Link>
          </div>

          {/* Center: Horizontal Navigation Pills (Desktop) */}
          <nav className="hidden items-center gap-1 rounded-2xl border border-slate-200/80 bg-slate-100/70 p-1 dark:border-slate-800 dark:bg-slate-800/60 lg:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-white text-teal-800 shadow-xs ring-1 ring-slate-200/70 dark:bg-slate-900 dark:text-teal-300 dark:ring-slate-700"
                      : "text-slate-600 hover:bg-white/60 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      isActive
                        ? "text-teal-700 dark:text-teal-400"
                        : "text-slate-400"
                    }`}
                  />
                  <span>{item.label}</span>
                  {item.badge !== null && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                        item.badge === "Live"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Controls & User Profile Dropdown */}
          <div className="flex items-center gap-2">
            <NotificationsMenu />
            <ThemeToggle />
            <LanguageToggle />

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-start shadow-2xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-700 text-xs font-bold text-white">
                  {initials || "DR"}
                </div>
                <div className="hidden md:block">
                  <p className="max-w-[130px] truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {user.full_name}
                  </p>
                  <p className="text-[10px] font-medium text-teal-700 dark:text-teal-400">
                    {roleLabel}
                  </p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {profileMenuOpen && (
                <div className="animate-scale-in absolute end-0 top-12 z-50 w-72 rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-xl backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-900/95">
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                        {user.full_name}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {user.email}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                      <ShieldCheck className="h-3 w-3" />
                      {roleLabel}
                    </span>
                  </div>

                  <div className="mt-3 space-y-2 text-xs">
                    <div className="flex items-start gap-2 rounded-lg bg-slate-50 p-2 text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                      <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700 dark:text-teal-400" />
                      <span className="text-[11px] leading-snug">
                        {t.hospitalDefault}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {user.cnom_number && (
                        <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-1 font-mono text-[11px] text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          {t.auth.cnomBadge}: <strong>{user.cnom_number}</strong>
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={toggleTwoFactor}
                        className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition ${
                          user.two_factor_enabled
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:ring-emerald-800"
                            : "bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        <KeyRound className="h-3 w-3" />
                        <span>
                          {user.two_factor_enabled
                            ? t.auth.twoFactorEnabled
                            : t.auth.twoFactorDisabled}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={refreshBackendHealth}
                        className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-1 text-[11px] text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>/health</span>
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:text-slate-200 dark:hover:border-rose-800 dark:hover:bg-rose-950/60 dark:hover:text-rose-300"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{t.nav.logout}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Nav */}
        {mobileMenuOpen && (
          <nav className="border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900 lg:hidden">
            <div className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-teal-50 text-teal-800 ring-1 ring-teal-200/80 dark:bg-teal-950/60 dark:text-teal-200 dark:ring-teal-800"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== null && (
                      <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[11px] font-semibold text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
