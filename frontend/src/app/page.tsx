"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Activity } from "lucide-react";
import { useApp } from "@/context/AppContext";

export default function HomePage() {
  const router = useRouter();
  const { user, isAuthReady } = useApp();

  useEffect(() => {
    if (!isAuthReady) return;
    if (user) {
      router.replace("/chat");
    } else {
      router.replace("/login");
    }
  }, [isAuthReady, user, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-600 shadow-xs">
        <Activity className="h-4 w-4 animate-pulse text-teal-700" />
        <span>TraumatoTN...</span>
      </div>
    </div>
  );
}
