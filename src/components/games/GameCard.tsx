import Link from "next/link";
import { ArrowLeft, Gamepad2, Monitor } from "lucide-react";
import type { Game } from "@/lib/types";
import { TiltCard } from "@/components/ui/TiltCard";

interface GameCardProps {
  game: Game;
}

export function GameCard({ game }: GameCardProps) {
  return (
    <TiltCard corners className="h-full flex flex-col">
      <Link href={`/games/${game.slug}`} className="flex flex-col h-full group">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0c1224]">
          {game.cover_url ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={game.cover_url}
              alt={game.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-slate-500">
              <Gamepad2 className="w-10 h-10 accent-text/60" />
              <span className="text-xs">بدون صورة غلاف</span>
            </div>
          )}

          {game.release_status && (
            <span
              className="absolute top-3 start-3 px-3 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md border"
              style={{
                background: "rgba(9,12,24,0.78)",
                borderColor: "rgb(var(--accent-rgb) / 0.45)",
                color: "var(--accent-hex)",
              }}
            >
              {game.release_status}
            </span>
          )}
        </div>

        <div className="flex flex-col flex-1 p-5 sm:p-6 gap-3">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-lg font-bold text-white group-hover:accent-text transition-colors">
              {game.title}
            </h3>
            {game.status === "draft" && (
              <span className="px-2 py-0.5 rounded-md text-[10px] bg-amber-500/20 text-amber-300 border border-amber-400/30 shrink-0">
                مسودة
              </span>
            )}
          </div>

          <p className="text-sm text-slate-300/80 leading-relaxed line-clamp-2 flex-1">
            {game.short_description || "لم يُضف وصف مختصر بعد."}
          </p>

          <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <Monitor className="w-3.5 h-3.5 accent-text" />
              {game.platform || "غير محدد"}
            </span>
            <span className="inline-flex items-center gap-1 accent-text font-semibold group-hover:gap-2 transition-all">
              التفاصيل
              <ArrowLeft className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </Link>
    </TiltCard>
  );
}
