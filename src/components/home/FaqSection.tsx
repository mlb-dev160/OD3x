"use client";

import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { FaqItem, SiteSection } from "@/lib/types";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

interface FaqSectionProps {
  section?: SiteSection;
  faqs: FaqItem[];
}

export function FaqSection({ section, faqs }: FaqSectionProps) {
  const categories = useMemo(() => {
    const unique = Array.from(new Set(faqs.map((f) => f.category || "عام")));
    return ["الكل", ...unique];
  }, [faqs]);

  const [selectedCat, setSelectedCat] = useState("الكل");
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id || null);

  if (!section || !section.is_visible || faqs.length === 0) return null;

  const filtered =
    selectedCat === "الكل"
      ? faqs
      : faqs.filter((f) => (f.category || "عام") === selectedCat);

  return (
    <section className="py-20 sm:py-24 relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center space-y-3 mb-10">
          {section.eyebrow && (
            <p className="text-xs sm:text-sm font-semibold accent-text tracking-wide">
              {section.eyebrow}
            </p>
          )}
          <h2 className="text-2xl sm:text-4xl font-bold text-white leading-snug">
            {section.title}
          </h2>
          {section.subtitle && (
            <p className="text-sm sm:text-base text-slate-300/80 leading-relaxed max-w-2xl mx-auto">
              {section.subtitle}
            </p>
          )}
        </Reveal>

        {categories.length > 2 && (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={cn(
                  "px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition cursor-pointer",
                  selectedCat === cat
                    ? "text-[#06101b] font-semibold"
                    : "bg-white/[0.04] border border-white/10 text-slate-200 hover:bg-white/[0.08]"
                )}
                style={
                  selectedCat === cat
                    ? { background: "var(--accent-hex)" }
                    : undefined
                }
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        <div className="space-y-3">
          {filtered.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className="hud-card rounded-2xl overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-start cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm sm:text-base font-semibold text-white">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={cn(
                      "w-5 h-5 accent-text shrink-0 transition-transform duration-300",
                      isOpen && "rotate-180"
                    )}
                  />
                </button>
                <div
                  className={cn(
                    "grid transition-all duration-300 ease-out",
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 sm:px-6 pb-5 text-sm text-slate-300/85 leading-relaxed border-t border-white/10 pt-4">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
