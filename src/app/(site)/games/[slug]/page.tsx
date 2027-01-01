import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Gamepad2,
  Layers,
  Monitor,
} from "lucide-react";
import { getGameBySlug } from "@/lib/data";
import { GameGallery } from "@/components/games/GameGallery";
import { safeUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function GameDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { game } = await getGameBySlug(decodeURIComponent(slug));

  if (!game) {
    notFound();
  }

  const hasExternalUrl =
    Boolean(game.external_url) && safeUrl(game.external_url) !== "#";

  return (
    <div className="pt-28 sm:pt-32 pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 animate-page-in">
        <Link
          href="/games"
          className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white transition"
        >
          <ArrowRight className="w-4 h-4 accent-text" />
          <span>العودة إلى أعمالنا</span>
        </Link>

        {/* رأس صفحة اللعبة */}
        <div className="hud-card hud-corners rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 relative min-h-[260px] sm:min-h-[360px] bg-[#0c1224]">
            {game.cover_url ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={game.cover_url}
                alt={game.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-500">
                <Gamepad2 className="w-12 h-12 accent-text/60" />
                <span className="text-sm">لم تُرفع صورة غلاف بعد</span>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              {game.release_status && (
                <span
                  className="inline-flex px-3 py-1 rounded-full text-xs font-semibold border"
                  style={{
                    background: "rgb(var(--accent-rgb) / 0.12)",
                    borderColor: "rgb(var(--accent-rgb) / 0.35)",
                    color: "var(--accent-hex)",
                  }}
                >
                  {game.release_status}
                </span>
              )}

              <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">
                {game.title}
              </h1>

              <p className="text-sm sm:text-base text-slate-300/85 leading-relaxed">
                {game.short_description}
              </p>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                  <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    <Monitor className="w-3.5 h-3.5 accent-text" />
                    المنصة
                  </p>
                  <p className="text-sm font-semibold text-white mt-1">
                    {game.platform || "غير محدد"}
                  </p>
                </div>
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                  <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 accent-text" />
                    التصنيف
                  </p>
                  <p className="text-sm font-semibold text-white mt-1">
                    {game.genre || "غير محدد"}
                  </p>
                </div>
              </div>
            </div>

            {hasExternalUrl && (
              <a
                href={safeUrl(game.external_url)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary w-full"
              >
                <span>زيارة رابط اللعبة</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>

        {/* الوصف الكامل والنقاط */}
        {(game.full_description || (game.highlights && game.highlights.length > 0)) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {game.full_description && (
              <div className="lg:col-span-8 hud-card rounded-2xl p-6 sm:p-8 space-y-3">
                <h2 className="text-xl font-bold text-white">عن اللعبة</h2>
                <p className="text-sm sm:text-base text-slate-300/85 leading-loose whitespace-pre-line">
                  {game.full_description}
                </p>
              </div>
            )}

            {game.highlights && game.highlights.length > 0 && (
              <div className="lg:col-span-4 hud-card rounded-2xl p-6 sm:p-8 space-y-4">
                <h2 className="text-xl font-bold text-white">أبرز المميزات</h2>
                <ul className="space-y-2.5">
                  {game.highlights.map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-slate-200"
                    >
                      <CheckCircle2 className="w-4 h-4 accent-text mt-1 shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* معرض الصور */}
        <GameGallery items={game.gallery || []} title={game.title} />
      </div>
    </div>
  );
}
