import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LoginForm } from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const configured = isSupabaseConfigured();

  return (
    <div className="min-h-screen flex items-center justify-center p-4 hud-grid relative">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/mark.webp"
            alt="OD3x Studio"
            className="w-16 h-16 rounded-2xl mx-auto object-cover border"
            style={{
              borderColor: "rgb(var(--accent-rgb) / 0.45)",
              boxShadow: "0 0 36px -8px rgb(var(--accent-rgb) / 0.55)",
            }}
          />
          <div>
            <h1 className="text-2xl font-extrabold text-white">دخول لوحة الأدمن</h1>
            <p className="text-xs text-slate-400 mt-1">
              تحقق أمني من جهة السيرفر مع سياسات RLS في قاعدة البيانات
            </p>
          </div>
        </div>

        <div className="hud-card hud-corners rounded-3xl p-6 sm:p-8">
          <LoginForm configured={configured} errorParam={error} />
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span>العودة للموقع</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
