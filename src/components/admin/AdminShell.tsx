"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import {
  Eye,
  FileText,
  Gamepad2,
  HelpCircle,
  LayoutDashboard,
  Layers,
  LogOut,
  Rocket,
  Settings,
  Share2,
  ShieldCheck,
  Users,
  ExternalLink,
} from "lucide-react";
import { logoutAdminAction, publishAllDraftsAction } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/admin", label: "نظرة عامة", icon: LayoutDashboard, exact: true },
  { href: "/admin/settings", label: "الهوية والألوان", icon: Settings },
  { href: "/admin/pages", label: "الصفحات", icon: FileText },
  { href: "/admin/sections", label: "الأقسام", icon: Layers },
  { href: "/admin/games", label: "الألعاب", icon: Gamepad2 },
  { href: "/admin/founders", label: "الفاوندرز", icon: Users },
  { href: "/admin/socials", label: "الحسابات", icon: Share2 },
  { href: "/admin/faqs", label: "الأسئلة الشائعة", icon: HelpCircle },
  { href: "/admin/admins", label: "الأدمن والدعوات", icon: ShieldCheck },
];

export function AdminShell({
  children,
  adminEmail,
  brandName,
}: {
  children: React.ReactNode;
  adminEmail: string;
  brandName: string;
}) {
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const handlePublishAll = () => {
    setStatusMsg(null);
    startTransition(async () => {
      const res = await publishAllDraftsAction();
      setStatusMsg({ ok: res.ok, text: res.message });
    });
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#070a14]">
      {/* الشريط الجانبي */}
      <aside className="lg:w-64 lg:min-h-screen border-b lg:border-b-0 lg:border-e border-white/10 bg-[#090d1b]/95 flex flex-col">
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <Link href="/admin" className="space-y-0.5">
            <p className="text-base font-extrabold text-white">{brandName}</p>
            <p className="text-[11px] accent-text font-medium">لوحة التحكم</p>
          </Link>
          <Link
            href="/"
            target="_blank"
            className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-300"
            title="عرض الموقع"
          >
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition whitespace-nowrap",
                  active
                    ? "text-[#06101b] font-semibold"
                    : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                )}
                style={active ? { background: "var(--accent-hex)" } : undefined}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto p-4 border-t border-white/10 hidden lg:block space-y-3">
          <p className="text-[11px] text-slate-400 truncate" dir="ltr">
            {adminEmail}
          </p>
          <form action={logoutAdminAction}>
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium bg-white/[0.05] border border-white/10 text-slate-200 hover:bg-red-500/20 hover:border-red-400/40 hover:text-red-200 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>تسجيل الخروج</span>
            </button>
          </form>
        </div>
      </aside>

      {/* المحتوى الرئيسي */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#090d1b]/90 backdrop-blur-xl px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>متصل بقاعدة البيانات (RLS مفعّل)</span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/api/preview?path=/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/[0.06] border border-white/15 text-white hover:bg-white/[0.12] transition"
            >
              <Eye className="w-3.5 h-3.5 accent-text" />
              <span>معاينة المسودات</span>
            </a>
            <button
              type="button"
              onClick={handlePublishAll}
              disabled={isPending}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-[#06101b] transition disabled:opacity-60 cursor-pointer"
              style={{ background: "var(--accent-hex)" }}
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>{isPending ? "جاري النشر..." : "نشر التغييرات"}</span>
            </button>
          </div>
        </header>

        {statusMsg && (
          <div
            className={cn(
              "mx-4 sm:mx-8 mt-4 px-4 py-3 rounded-xl text-sm border",
              statusMsg.ok
                ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-200"
                : "bg-red-500/15 border-red-400/35 text-red-200"
            )}
          >
            {statusMsg.text}
          </div>
        )}

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full">{children}</main>
      </div>
    </div>
  );
}
