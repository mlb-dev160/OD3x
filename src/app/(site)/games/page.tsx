import type { Metadata } from "next";
import { getSiteBundle } from "@/lib/data";
import { GameCard } from "@/components/games/GameCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Reveal } from "@/components/ui/Reveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "أعمالنا",
  description: "معرض ألعاب ومشاريع OD3x Studio",
};

export default async function GamesPage() {
  const { settings, games } = await getSiteBundle();

  return (
    <div className="pt-28 sm:pt-32 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* بانر ترويسة صفحة أعمالنا */}
        <div className="hud-card hud-corners rounded-3xl overflow-hidden relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={settings.banner_url}
            alt={settings.brand_name}
            className="w-full h-44 sm:h-56 object-cover opacity-55"
          />
          <div
            className="absolute inset-0 flex flex-col justify-end p-6 sm:p-10"
            style={{
              background:
                "linear-gradient(180deg, rgba(9,12,24,0.2) 0%, rgba(9,12,24,0.92) 92%)",
            }}
          >
            <p className="text-xs sm:text-sm font-semibold accent-text">
              معرض الأعمال
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white mt-1">
              أعمالنا ومشاريعنا
            </h1>
            <p className="text-sm sm:text-base text-slate-300/85 mt-2 max-w-2xl">
              كل لعبة لها بطاقة مستقلة وصفحة تفاصيل كاملة مع معرض صور ورابط مباشر.
            </p>
          </div>
        </div>

        {/* شبكة الألعاب أو الحالة الفارغة */}
        {games.length === 0 ? (
          <Reveal>
            <EmptyState
              title="لا توجد ألعاب مضافة حالياً"
              description="أضف ألعاب الاستديو من لوحة الأدمن مع الصورة والوصف والمنصة والرابط ومعرض الصور لتظهر هنا مباشرة."
              actionLabel="إضافة لعبة جديدة"
              actionHref="/admin/games"
            />
          </Reveal>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {games.map((game, index) => (
              <Reveal key={game.id} delayMs={index * 70}>
                <GameCard game={game} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
