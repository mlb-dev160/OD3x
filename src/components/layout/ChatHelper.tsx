"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageCircle, X, ArrowUpLeft } from "lucide-react";
import type { SocialLink } from "@/lib/types";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { safeUrl } from "@/lib/utils";

interface QuickAssistantProps {
  brandName: string;
  socialLinks: SocialLink[];
}

export function QuickAssistant({ brandName, socialLinks }: QuickAssistantProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-5 end-5 z-40">
      {open && (
        <div className="mb-3 w-72 sm:w-80 hud-card hud-corners rounded-2xl p-4 space-y-3 shadow-2xl border border-white/15 animate-page-in">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
            <div>
              <p className="text-sm font-bold text-white">{brandName}</p>
              <p className="text-[11px] accent-text">مساعد التواصل السريع</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300"
              aria-label="إغلاق"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-slate-300/85 leading-relaxed">
            كيف يمكننا مساعدتك؟ تصفّح الأعمال أو تواصل معنا مباشرة عبر حساباتنا الرسمية:
          </p>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/games"
              onClick={() => setOpen(false)}
              className="px-3 py-2 rounded-xl text-xs font-medium bg-white/[0.06] hover:bg-white/[0.12] text-white text-center transition"
            >
              أعمالنا
            </Link>
            <Link
              href="/about"
              onClick={() => setOpen(false)}
              className="px-3 py-2 rounded-xl text-xs font-medium bg-white/[0.06] hover:bg-white/[0.12] text-white text-center transition"
            >
              من نحن
            </Link>
          </div>

          <div className="space-y-1.5 pt-1">
            {socialLinks.slice(0, 4).map((social) => (
              <a
                key={social.id}
                href={safeUrl(social.url)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-xs text-slate-100 transition"
              >
                <span className="flex items-center gap-2">
                  <span className="accent-text">
                    <SocialIcon platform={social.platform} className="w-3.5 h-3.5" />
                  </span>
                  {social.label}
                </span>
                <ArrowUpLeft className="w-3.5 h-3.5 text-slate-400" />
              </a>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-13 h-13 rounded-2xl flex items-center justify-center shadow-2xl transition-transform duration-200 hover:scale-105 cursor-pointer"
        style={{
          background: "var(--accent-hex)",
          color: "#06101b",
          boxShadow: "0 12px 32px -8px rgb(var(--accent-rgb) / 0.75)",
        }}
        aria-label={open ? "إغلاق مساعد التواصل" : "فتح مساعد التواصل"}
        aria-expanded={open}
      >
        {open ? <X className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
      </button>
    </div>
  );
}
