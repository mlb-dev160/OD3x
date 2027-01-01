import Link from "next/link";
import { ArrowLeft, Compass, MessageSquare, Terminal } from "lucide-react";
import type { SiteSection, SiteSettings } from "@/lib/types";
import { HeroSceneLoader } from "@/components/three/HeroSceneLoader";
import { isExternalUrl, safeUrl } from "@/lib/utils";

interface HeroSectionProps {
  section?: SiteSection;
  settings: SiteSettings;
}

export function HeroSection({ section, settings }: HeroSectionProps) {
  const eyebrow = section?.eyebrow || "استديو تصميم ألعاب مستقل";
  const title = section?.title || "نصنع عوالم تُروى… لا تُنسى";
  const subtitle =
    section?.subtitle ||
    settings.tagline;
  const primaryLabel = section?.cta_primary_label || "استعرض أعمالنا";
  const primaryHref = safeUrl(section?.cta_primary_href || "/games");
  const secondaryLabel = section?.cta_secondary_label || "انضم لمجتمعنا";
  const secondaryHref = safeUrl(
    section?.cta_secondary_href || settings.contact_cta_url
  );
  const badgeStatus = section?.meta?.badge_status || "قيد البناء";

  return (
    <section className="relative min-h-[92vh] pt-28 pb-16 sm:pt-32 sm:pb-20 flex items-center overflow-hidden hud-grid">
      {/* هالات إضاءة خلفية */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 -start-24 w-[28rem] h-[28rem] rounded-full blur-[120px] opacity-25"
        style={{ background: "var(--accent-hex)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 -end-24 w-[24rem] h-[24rem] rounded-full blur-[130px] opacity-20 bg-blue-600"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* النصوص والأزرار */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-start animate-page-in">
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/[0.04] border border-white/10 backdrop-blur-md">
              <span
                className="w-2 h-2 rounded-full"
                style={{
                  background: "var(--accent-hex)",
                  boxShadow: "0 0 12px var(--accent-hex)",
                }}
              />
              <span className="text-xs sm:text-sm font-medium text-slate-200">
                {eyebrow}
              </span>
              <span className="text-[11px] font-mono accent-text px-2 py-0.5 rounded-full bg-white/[0.06]">
                {badgeStatus}
              </span>
            </div>

            <div className="space-y-4">
              <p className="text-sm sm:text-base font-semibold tracking-wider accent-text uppercase">
                {settings.brand_name}
              </p>
              <h1 className="text-4xl sm:text-5xl xl:text-6xl font-extrabold leading-[1.18] text-white">
                {title}
              </h1>
              <p className="text-base sm:text-lg text-slate-300/85 leading-relaxed max-w-xl mx-auto lg:mx-0">
                {subtitle}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
              {isExternalUrl(primaryHref) ? (
                <a
                  href={primaryHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary w-full sm:w-auto"
                >
                  <span>{primaryLabel}</span>
                  <ArrowLeft className="w-4 h-4" />
                </a>
              ) : (
                <Link href={primaryHref} className="btn-primary w-full sm:w-auto">
                  <span>{primaryLabel}</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              )}

              {isExternalUrl(secondaryHref) ? (
                <a
                  href={secondaryHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary w-full sm:w-auto"
                >
                  <MessageSquare className="w-4 h-4 accent-text" />
                  <span>{secondaryLabel}</span>
                </a>
              ) : (
                <Link
                  href={secondaryHref}
                  className="btn-secondary w-full sm:w-auto"
                >
                  <Compass className="w-4 h-4 accent-text" />
                  <span>{secondaryLabel}</span>
                </Link>
              )}
            </div>

            {/* شريط إشارة تفاعلي */}
            <div className="hidden lg:flex items-center gap-3 pt-4 text-xs text-slate-400">
              <span className="inline-flex h-7 w-4 items-start justify-center rounded-full border border-white/25 p-1">
                <span
                  className="h-1.5 w-1.5 rounded-full animate-bounce"
                  style={{ background: "var(--accent-hex)" }}
                />
              </span>
              <span>حرّك المؤشر أو مرّر لاستكشاف المشهد ثلاثي الأبعاد</span>
            </div>
          </div>

          {/* المشهد ثلاثي الأبعاد + بطاقات HUD عائمة (بدون أرقام وهمية) */}
          <div className="lg:col-span-6 relative h-[360px] sm:h-[440px] lg:h-[520px] w-full">
            <HeroSceneLoader
              accentColor={settings.accent_color}
              markUrl={settings.mark_url}
            />

            {/* بطاقة عائمة: نافذة أوامر مستوحاة من المرجع */}
            <div className="hidden sm:flex flex-col gap-1.5 absolute top-4 start-2 lg:start-0 w-52 hud-card hud-corners rounded-xl p-3 animate-float-slow pointer-events-none">
              <div className="flex items-center gap-2 text-[11px] font-mono accent-text">
                <Terminal className="w-3.5 h-3.5" />
                <span>od3x-engine</span>
              </div>
              <p className="text-[11px] font-mono text-slate-300 leading-relaxed">
                scene: interactive-3d
                <br />
                mode: story-driven
              </p>
            </div>

            {/* بطاقة عائمة: رسالة ديسكورد */}
            <div className="hidden sm:flex items-center gap-2.5 absolute bottom-6 end-2 lg:end-0 hud-card rounded-xl px-3.5 py-2.5 animate-float-delayed pointer-events-none">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{
                  background: "var(--accent-hex)",
                  boxShadow: "0 0 10px var(--accent-hex)",
                }}
              />
              <div className="leading-tight">
                <p className="text-xs font-semibold text-white">مجتمع ديسكورد</p>
                <p className="text-[11px] text-slate-400">تابع كواليس التطوير</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
