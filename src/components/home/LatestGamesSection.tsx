import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Game, SiteSection } from "@/lib/types";
import { Reveal } from "@/components/ui/Reveal";
import { GameCard } from "@/components/games/GameCard";
import { EmptyState } from "@/components/ui/EmptyState";

interface LatestGamesSectionProps {
  section?: SiteSection;
  games: Game[];
}

export function LatestGamesSection({ section, games }: LatestGamesSectionProps) {
  if (!section || !section.is_visible) return null;

  const displayed = games.slice(0, 3);

  return (
    <section className="py-20 sm:py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <Reveal className="max-w-2xl space-y-3">
            {section.eyebrow && (
              <p className="text-xs sm:text-sm font-semibold accent-text tracking-wide">
                {section.eyebrow}
              </p>
            )}
            <h2 className="text-2xl sm:text-4xl font-bold text-white leading-snug">
              {section.title}
            </h2>
            {section.subtitle && (
              <p className="text-sm sm:text-base text-slate-300/80 leading-relaxed">
                {section.subtitle}
              </p>
            )}
          </Reveal>

          {section.cta_primary_label && (
            <Link
              href={section.cta_primary_href || "/games"}
              className="btn-secondary shrink-0 self-start sm:self-auto text-sm py-2.5 px-4"
            >
              <span>{section.cta_primary_label}</span>
              <ArrowLeft className="w-4 h-4 accent-text" />
            </Link>
          )}
        </div>

        {displayed.length === 0 ? (
          <Reveal>
            <EmptyState
              title="لم تُضَف ألعاب بعد"
              description="المساحة جاهزة لعرض أعمال الاستديو فور إضافتها من لوحة التحكم — بدون أي بيانات أو ألعاب وهمية."
              actionLabel="أضف أول لعبة من الأدمن"
              actionHref="/admin/games"
            />
          </Reveal>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayed.map((game, index) => (
              <Reveal key={game.id} delayMs={index * 90}>
                <GameCard game={game} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
