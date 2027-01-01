import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpLeft, Settings2, User } from "lucide-react";
import { getSiteBundle } from "@/lib/data";
import { Reveal } from "@/components/ui/Reveal";
import { TiltCard } from "@/components/ui/TiltCard";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { EmptyState } from "@/components/ui/EmptyState";
import { safeUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "من نحن",
  description: "التعريف بـ OD3x Studio والفاوندرز والحسابات الرسمية",
};

export default async function AboutPage() {
  const { settings, founders, socialLinks } = await getSiteBundle();

  return (
    <div className="pt-28 sm:pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* غلاف صفحة من نحن باستخدام cover.webp */}
        <Reveal>
          <div className="hud-card hud-corners rounded-3xl overflow-hidden relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={settings.cover_url}
              alt={settings.brand_name}
              className="w-full h-56 sm:h-72 object-cover opacity-50"
            />
            <div
              className="absolute inset-0 flex flex-col justify-end p-6 sm:p-10"
              style={{
                background:
                  "linear-gradient(180deg, rgba(9,12,24,0.2) 0%, rgba(9,12,24,0.92) 90%)",
              }}
            >
              <p className="text-xs sm:text-sm font-semibold accent-text">
                {settings.brand_name}
              </p>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-white mt-1">
                من نحن
              </h1>
              <p className="text-sm sm:text-base text-slate-300/85 mt-2 max-w-2xl">
                {settings.tagline}
              </p>
            </div>
          </div>
        </Reveal>

        {/* نبذة الاستديو */}
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 hud-card rounded-2xl p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl sm:text-2xl font-bold text-white">
                  نبذة عن الاستديو
                </h2>
                {!settings.about_bio && (
                  <Link
                    href="/admin/settings"
                    className="inline-flex items-center gap-1.5 text-xs accent-text hover:underline"
                  >
                    <Settings2 className="w-3.5 h-3.5" />
                    تعديل من الأدمن
                  </Link>
                )}
              </div>

              {settings.about_bio ? (
                <p className="text-sm sm:text-base text-slate-200/90 leading-loose whitespace-pre-line">
                  {settings.about_bio}
                </p>
              ) : (
                <div className="rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-6 text-sm text-slate-400 leading-relaxed">
                  لم تُضَف نبذة الاستديو بعد. يمكنك كتابة قصتك ورؤيتك وتعديل كل النصوص مباشرة من{" "}
                  <Link href="/admin/settings" className="accent-text underline">
                    إعدادات الموقع في لوحة الأدمن
                  </Link>
                  .
                </div>
              )}
            </div>

            <div className="lg:col-span-4 hud-card rounded-2xl p-6 sm:p-8 space-y-4">
              <h2 className="text-xl sm:text-2xl font-bold text-white">رؤيتنا</h2>
              {settings.about_vision ? (
                <p className="text-sm sm:text-base text-slate-200/90 leading-loose whitespace-pre-line">
                  {settings.about_vision}
                </p>
              ) : (
                <p className="text-sm text-slate-400 leading-relaxed">
                  مساحة فارغة جاهزة لإضافة رؤية الاستديو وأهدافه من لوحة التحكم.
                </p>
              )}
            </div>
          </div>
        </Reveal>

        {/* الفاوندرز */}
        <section className="space-y-8">
          <Reveal className="space-y-2">
            <p className="text-xs sm:text-sm font-semibold accent-text">الفريق</p>
            <h2 className="text-2xl sm:text-4xl font-bold text-white">
              الفاوندرز
            </h2>
          </Reveal>

          {founders.length === 0 ? (
            <EmptyState
              title="لا يوجد مؤسسون مضافون بعد"
              description="أضف بطاقات الفريق والفاوندرز بصورهم وأدوارهم وحساباتهم من لوحة الأدمن."
              actionLabel="إدارة الفاوندرز"
              actionHref="/admin/founders"
              compact
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {founders.map((founder, idx) => (
                <Reveal key={founder.id} delayMs={idx * 80}>
                  <TiltCard corners className="h-full p-6 sm:p-7 flex flex-col gap-5">
                    <div className="flex items-center gap-4">
                      {founder.avatar_url ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={founder.avatar_url}
                          alt={founder.name}
                          className="w-20 h-20 rounded-2xl object-cover border"
                          style={{
                            borderColor: "rgb(var(--accent-rgb) / 0.4)",
                            boxShadow: "0 0 28px -8px rgb(var(--accent-rgb) / 0.45)",
                          }}
                        />
                      ) : (
                        <div
                          className="w-20 h-20 rounded-2xl flex items-center justify-center border"
                          style={{
                            background: "rgb(var(--accent-rgb) / 0.1)",
                            borderColor: "rgb(var(--accent-rgb) / 0.35)",
                          }}
                        >
                          <User className="w-8 h-8 accent-text" />
                        </div>
                      )}
                      <div>
                        <h3 className="text-xl font-bold text-white">
                          {founder.name}
                        </h3>
                        <p className="text-sm accent-text font-medium mt-0.5">
                          {founder.role || "عضو فريق"}
                        </p>
                      </div>
                    </div>

                    <p className="text-sm text-slate-300/80 leading-relaxed flex-1">
                      {founder.bio ||
                        "لم تُضَف نبذة للفاوندر بعد — يمكنك تعديلها من لوحة الأدمن."}
                    </p>

                    {Array.isArray(founder.socials) &&
                      founder.socials.length > 0 && (
                        <div className="pt-4 border-t border-white/10 flex flex-wrap gap-2">
                          {founder.socials.map((s, si) => (
                            <a
                              key={si}
                              href={safeUrl(s.url)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/[0.05] border border-white/10 text-slate-200 hover:border-[color:var(--accent-hex)]/50 hover:text-white transition"
                            >
                              <span className="accent-text">
                                <SocialIcon
                                  platform={s.platform}
                                  className="w-3.5 h-3.5"
                                />
                              </span>
                              <span>{s.label}</span>
                            </a>
                          ))}
                        </div>
                      )}
                  </TiltCard>
                </Reveal>
              ))}
            </div>
          )}
        </section>

        {/* الحسابات الرسمية */}
        <section className="space-y-6">
          <Reveal className="space-y-2">
            <p className="text-xs sm:text-sm font-semibold accent-text">
              الحسابات الرسمية
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              تواصل معنا على المنصات
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {socialLinks.map((social, idx) => (
              <Reveal key={social.id} delayMs={idx * 60}>
                <a
                  href={safeUrl(social.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hud-card rounded-2xl p-5 flex items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        background: "rgb(var(--accent-rgb) / 0.12)",
                        border: "1px solid rgb(var(--accent-rgb) / 0.3)",
                      }}
                    >
                      <span className="accent-text">
                        <SocialIcon platform={social.platform} className="w-5 h-5" />
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white truncate">
                        {social.label}
                      </p>
                      <p className="text-xs text-slate-400 truncate">
                        {social.handle || social.platform}
                      </p>
                    </div>
                  </div>
                  <ArrowUpLeft className="w-4 h-4 text-slate-400 group-hover:text-white transition shrink-0" />
                </a>
              </Reveal>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
