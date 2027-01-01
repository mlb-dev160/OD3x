"use client";

import Link from "next/link";
import { Eye, LogOut } from "lucide-react";

export function PreviewBanner() {
  return (
    <div
      className="fixed bottom-4 start-4 z-[90] flex items-center gap-3 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-medium shadow-2xl border backdrop-blur-xl"
      style={{
        backgroundColor: "rgba(9, 12, 24, 0.92)",
        borderColor: "rgb(var(--accent-rgb) / 0.6)",
        boxShadow: "0 12px 36px -12px rgb(var(--accent-rgb) / 0.55)",
      }}
    >
      <span className="inline-flex items-center gap-1.5 accent-text font-semibold">
        <Eye className="w-4 h-4" />
        وضع المعاينة (مسودات)
      </span>
      <Link
        href="/admin"
        className="text-white/90 hover:text-white underline underline-offset-4"
      >
        لوحة الأدمن
      </Link>
      <a
        href="/api/preview?disable=1"
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
      >
        <LogOut className="w-3.5 h-3.5" />
        إنهاء
      </a>
    </div>
  );
}
