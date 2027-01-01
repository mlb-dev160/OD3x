import Link from "next/link";
import { FolderPlus, Settings2 } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  compact?: boolean;
}

export function EmptyState({
  title,
  description,
  actionLabel = "إضافة من لوحة الأدمن",
  actionHref = "/admin",
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={`hud-card hud-corners rounded-2xl text-center flex flex-col items-center justify-center gap-4 border-dashed ${
        compact ? "p-8" : "p-12 sm:p-16"
      }`}
    >
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center"
        style={{
          background: "rgb(var(--accent-rgb) / 0.1)",
          border: "1px solid rgb(var(--accent-rgb) / 0.28)",
          color: "var(--accent-hex)",
        }}
      >
        <FolderPlus className="w-6 h-6" />
      </div>
      <div className="max-w-md space-y-2">
        <h3 className="text-lg sm:text-xl font-semibold text-white">{title}</h3>
        <p className="text-sm sm:text-base text-slate-300/80 leading-relaxed">
          {description}
        </p>
      </div>
      {actionHref && (
        <Link href={actionHref} className="btn-secondary text-sm py-2.5 px-4">
          <Settings2 className="w-4 h-4 accent-text" />
          <span>{actionLabel}</span>
        </Link>
      )}
    </div>
  );
}
