import Link from "next/link";
import {
  FileText,
  Gamepad2,
  HelpCircle,
  Layers,
  Settings,
  Share2,
  Users,
} from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const supabase = await createSupabaseServerClient();

  let counts = {
    pages: 0,
    sections: 0,
    games: 0,
    founders: 0,
    socials: 0,
    faqs: 0,
    drafts: 0,
  };

  if (supabase) {
    const [p, s, g, f, soc, fq, dp, ds, dg, df, dsoc, dfq, dset] =
      await Promise.all([
        supabase.from("pages").select("id", { count: "exact", head: true }),
        supabase.from("sections").select("id", { count: "exact", head: true }),
        supabase.from("games").select("id", { count: "exact", head: true }),
        supabase.from("founders").select("id", { count: "exact", head: true }),
        supabase.from("social_links").select("id", { count: "exact", head: true }),
        supabase.from("faqs").select("id", { count: "exact", head: true }),
        supabase.from("pages").select("id", { count: "exact", head: true }).eq("status", "draft"),
        supabase.from("sections").select("id", { count: "exact", head: true }).eq("status", "draft"),
        supabase.from("games").select("id", { count: "exact", head: true }).eq("status", "draft"),
        supabase.from("founders").select("id", { count: "exact", head: true }).eq("status", "draft"),
        supabase.from("social_links").select("id", { count: "exact", head: true }).eq("status", "draft"),
        supabase.from("faqs").select("id", { count: "exact", head: true }).eq("status", "draft"),
        supabase.from("site_settings_draft").select("id", { count: "exact", head: true }),
      ]);

    counts = {
      pages: p.count || 0,
      sections: s.count || 0,
      games: g.count || 0,
      founders: f.count || 0,
      socials: soc.count || 0,
      faqs: fq.count || 0,
      drafts:
        (dp.count || 0) +
        (ds.count || 0) +
        (dg.count || 0) +
        (df.count || 0) +
        (dsoc.count || 0) +
        (dfq.count || 0) +
        (dset.count || 0),
    };
  }

  const cards = [
    { href: "/admin/games", label: "الألعاب", count: counts.games, icon: Gamepad2 },
    { href: "/admin/pages", label: "الصفحات", count: counts.pages, icon: FileText },
    { href: "/admin/sections", label: "الأقسام", count: counts.sections, icon: Layers },
    { href: "/admin/founders", label: "الفاوندرز", count: counts.founders, icon: Users },
    { href: "/admin/socials", label: "الحسابات", count: counts.socials, icon: Share2 },
    { href: "/admin/faqs", label: "الأسئلة الشائعة", count: counts.faqs, icon: HelpCircle },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            مرحباً بك في لوحة التحكم
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            تحكّم بكل الصفحات والأقسام والألعاب والألوان والشعار مع معاينة قبل النشر.
          </p>
        </div>

        <Link href="/admin/settings" className="btn-secondary text-sm py-2.5 px-4">
          <Settings className="w-4 h-4 accent-text" />
          <span>تغيير الشعار والألوان</span>
        </Link>
      </div>

      {counts.drafts > 0 && (
        <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 text-sm text-amber-200 flex flex-wrap items-center justify-between gap-3">
          <span>
            لديك <strong>{counts.drafts}</strong> مسودة غير منشورة. اضغط{" "}
            <strong>«معاينة المسودات»</strong> لمشاهدتها أو{" "}
            <strong>«نشر التغييرات»</strong> لاعتمادها.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="hud-card rounded-2xl p-6 flex items-center justify-between group"
            >
              <div className="space-y-1">
                <p className="text-sm text-slate-300">{card.label}</p>
                <p className="text-3xl font-extrabold text-white">{card.count}</p>
              </div>
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105"
                style={{
                  background: "rgb(var(--accent-rgb) / 0.12)",
                  border: "1px solid rgb(var(--accent-rgb) / 0.3)",
                }}
              >
                <Icon className="w-5 h-5 accent-text" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
