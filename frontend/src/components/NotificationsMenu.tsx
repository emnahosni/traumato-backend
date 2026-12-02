"use client";

import React, { useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function NotificationsMenu() {
  const { t, locale, notifications, markAllNotificationsRead } = useApp();
  const [open, setOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t.notifications.title}
        className="relative inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-slate-600 shadow-2xs transition-all duration-150 hover:border-slate-300 hover:bg-slate-50 active:scale-95 dark:border-slate-700/80 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="animate-scale-in absolute end-0 top-11 z-50 w-80 rounded-2xl border border-slate-200/90 bg-white/95 p-3 shadow-xl backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-900/95">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
            <div>
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {t.notifications.title}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                {t.notifications.subtitle}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold text-teal-700 transition hover:bg-teal-50 dark:text-teal-400 dark:hover:bg-teal-950/60"
              >
                <CheckCheck className="h-3 w-3" />
                <span>{t.notifications.markAllRead}</span>
              </button>
            )}
          </div>

          <div className="mt-2.5 max-h-72 space-y-2 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                {t.notifications.empty}
              </p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`rounded-xl border p-2.5 text-xs transition ${
                    n.read
                      ? "border-slate-100 bg-slate-50/60 text-slate-600 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400"
                      : "border-teal-200/80 bg-teal-50/70 text-slate-800 dark:border-teal-800/80 dark:bg-teal-950/40 dark:text-slate-100"
                  }`}
                >
                  <p className="font-semibold">
                    {locale === "ar" ? n.title_ar : n.title_fr}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed opacity-90">
                    {locale === "ar" ? n.body_ar : n.body_fr}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
