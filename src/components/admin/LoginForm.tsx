"use client";

import { useActionState, useEffect, useState } from "react";
import { KeyRound, Loader2, Lock, ShieldAlert } from "lucide-react";
import { loginWithInviteAction } from "@/app/admin/invite-actions";

export function LoginForm({
  configured,
  errorParam,
}: {
  configured: boolean;
  errorParam?: string;
}) {
  const [state, action, isPending] = useActionState(loginWithInviteAction, null);
  const [showInvite, setShowInvite] = useState(false);

  useEffect(() => {
    if (state?.ok) {
      window.location.assign("/admin");
    }
  }, [state]);

  return (
    <div className="space-y-5">
      {!configured && (
        <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 p-4 text-xs text-amber-200 leading-relaxed flex gap-2.5">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <strong>Supabase غير مُعدّ بعد:</strong> انسخ{" "}
            <code className="px-1 py-0.5 rounded bg-black/40">.env.example</code>{" "}
            إلى{" "}
            <code className="px-1 py-0.5 rounded bg-black/40">.env.local</code>{" "}
            وأضف رابط المشروع والمفتاح العام، ثم شغّل ملف{" "}
            <code className="px-1 py-0.5 rounded bg-black/40">
              supabase/migrations/0001_init.sql
            </code>
            .
          </div>
        </div>
      )}

      {errorParam === "unauthorized" && (
        <div className="rounded-xl bg-red-500/15 border border-red-400/35 p-3 text-xs text-red-200">
          هذا الحساب غير مُضاف في جدول <code>admins</code> بقاعدة البيانات.
        </div>
      )}

      {state?.message && (
        <div className="rounded-xl bg-red-500/15 border border-red-400/35 p-3 text-xs text-red-200">
          {state.message}
        </div>
      )}

      <form action={action} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="email"
            className="block text-xs font-semibold text-slate-200"
          >
            البريد الإلكتروني
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            dir="ltr"
            autoComplete="email"
            placeholder="admin@od3x.studio"
            className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[color:var(--accent-hex)]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="password"
            className="block text-xs font-semibold text-slate-200"
          >
            كلمة المرور
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            dir="ltr"
            autoComplete="current-password"
            placeholder="••••••••"
            className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[color:var(--accent-hex)]"
          />
        </div>

        <div>
          <button
            type="button"
            onClick={() => setShowInvite((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs accent-text hover:underline cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>{showInvite ? "إخفاء خانة رمز الدعوة" : "لدي رمز دعوة لمرة واحدة"}</span>
          </button>
          {showInvite && (
            <input
              id="invite_code"
              name="invite_code"
              type="text"
              dir="ltr"
              placeholder="OD3X-XXXX-XXXX"
              className="mt-2 w-full rounded-xl bg-white/[0.05] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[color:var(--accent-hex)] font-mono uppercase"
            />
          )}
        </div>

        <button
          type="submit"
          disabled={isPending || !configured}
          className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Lock className="w-4 h-4" />
          )}
          <span>{isPending ? "جاري التحقق..." : "تسجيل الدخول الآمن"}</span>
        </button>
      </form>
    </div>
  );
}
