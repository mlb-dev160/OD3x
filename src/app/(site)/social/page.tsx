import type { Metadata } from "next";
import { ArrowUpLeft } from "lucide-react";
import { getSiteBundle } from "@/lib/data";
import { Reveal } from "@/components/ui/Reveal";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { EmptyState } from "@/components/ui/EmptyState";
import { safeUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "التواصل | Social",
  description: "الحسابات الرسمية لاستديو OD3x Studio على جميع المنصات",
};

export default async function SocialPage() {
  const { settings, socialLinks } = await getSiteBundle();

  return (
    <div className="pt-28 sm:pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <Reveal className="space-y-3 text-center max-w-2xl mx-auto">
          <p className="text-xs sm:text-sm font-semibold accent-text">
            Social • {settings.brand_name}
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white">
            حساباتنا الرسمية
          </h1>
          <p className="text-sm sm:text-base text-slate-300/85 leading-relaxed">
            تابع آخر أخبار التطوير، اللقطات الحصرية، وتواصل معنا مباشرة عبر منصاتنا الرسمية.
          </p>
        </Reveal>

        {socialLinks.length === 0 ? (
          <EmptyState
            title="لا توجد حسابات مضافة بعد"
            description="أضف حسابات الاستديو الرسمية وروابطها من لوحة الأدمن."
            actionLabel="إدارة الحسابات"
            actionHref="/admin/socials"
            compact
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {socialLinks.map((social, idx) => (
              <Reveal key={social.id} delayMs={idx * 70}>
                <a
                  href={safeUrl(social.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hud-card hud-corners rounded-2xl p-6 flex items-center justify-between gap-4 group h-full transition-transform duration-300 hover:-translate-y-1"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
                      style={{
                        background: "rgb(var(--accent-rgb) / 0.12)",
                        border: "1px solid rgb(var(--accent-rgb) / 0.35)",
                        boxShadow: "0 0 24px -10px rgb(var(--accent-rgb) / 0.6)",
                      }}
                    >
                      <span className="accent-text">
                        <SocialIcon platform={social.platform} className="w-6 h-6" />
                      </span>
                    </div>
                    <div className="min-w-0 space-y-1">
                      <p className="text-lg font-bold text-white truncate">
                        {social.label}
                      </p>
                      <p className="text-sm text-slate-400 truncate">
                        {social.handle || social.platform}
                      </p>
                    </div>
                  </div>
                  <ArrowUpLeft className="w-5 h-5 text-slate-400 group-hover:text-white transition shrink-0" />
                </a>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
