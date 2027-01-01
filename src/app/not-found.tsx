import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 hud-grid">
      <div className="hud-card hud-corners rounded-3xl p-10 max-w-md w-full text-center space-y-5">
        <div
          className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center"
          style={{
            background: "rgb(var(--accent-rgb) / 0.12)",
            border: "1px solid rgb(var(--accent-rgb) / 0.35)",
          }}
        >
          <Compass className="w-7 h-7 accent-text" />
        </div>
        <div className="space-y-2">
          <p className="font-mono text-sm accent-text">404</p>
          <h1 className="text-2xl font-extrabold text-white">الصفحة غير موجودة</h1>
          <p className="text-sm text-slate-300/80 leading-relaxed">
            ربما تم نقل هذه الصفحة أو إخفاؤها من لوحة التحكم.
          </p>
        </div>
        <Link href="/" className="btn-primary w-full">
          <ArrowRight className="w-4 h-4" />
          <span>العودة للرئيسية</span>
        </Link>
      </div>
    </div>
  );
}
