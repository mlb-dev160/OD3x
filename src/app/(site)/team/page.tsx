import type { Metadata } from "next";
import { User } from "lucide-react";
import { getSiteBundle } from "@/lib/data";
import { Reveal } from "@/components/ui/Reveal";
import { TiltCard } from "@/components/ui/TiltCard";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { EmptyState } from "@/components/ui/EmptyState";
import { safeUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "الفريق والمطورين | Team",
  description: "تعرّف على المؤسسين والمطورين في فريق OD3x Studio",
};

export default async function TeamPage() {
  const { settings, founders } = await getSiteBundle();

  return (
    <div className="pt-28 sm:pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <Reveal className="space-y-3 text-center max-w-2xl mx-auto">
          <p className="text-xs sm:text-sm font-semibold accent-text">
            Founders &amp; Developers • {settings.brand_name}
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white">
            الفريق والمطورون
          </h1>
          <p className="text-sm sm:text-base text-slate-300/85 leading-relaxed">
            العقول والأيادي التي تصنع عوالم وتجارب {settings.brand_name}. يمكنك إضافة وتعديل أعضاء الفريق والمطورين مباشرة من لوحة الأدمن.
          </p>
        </Reveal>

        {founders.length === 0 ? (
          <EmptyState
            title="لا يوجد أعضاء فريق مضافون بعد"
            description="أضف بطاقات الفاوندرز والمطورين بصورهم وأدوارهم وحساباتهم من لوحة الأدمن."
            actionLabel="إدارة الفريق"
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
                      <h2 className="text-xl font-bold text-white">
                        {founder.name}
                      </h2>
                      <p className="text-sm accent-text font-medium mt-0.5">
                        {founder.role || "عضو فريق"}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-slate-300/80 leading-relaxed flex-1">
                    {founder.bio ||
                      "لم تُضَف نبذة للعضو بعد — يمكنك تعديلها من لوحة الأدمن."}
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
      </div>
    </div>
  );
}
