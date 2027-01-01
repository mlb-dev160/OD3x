import { BookOpen, Box, Code2, Gamepad2, Layers, Sparkles } from "lucide-react";
import type { ServiceItem, SiteSection } from "@/lib/types";
import { Reveal } from "@/components/ui/Reveal";
import { TiltCard } from "@/components/ui/TiltCard";

function ServiceIcon({ name }: { name: string }) {
  const cls = "w-6 h-6 accent-text";
  switch (name) {
    case "book":
      return <BookOpen className={cls} />;
    case "box":
      return <Box className={cls} />;
    case "sparkles":
      return <Sparkles className={cls} />;
    case "code":
      return <Code2 className={cls} />;
    case "layers":
      return <Layers className={cls} />;
    default:
      return <Gamepad2 className={cls} />;
  }
}

interface ServicesSectionProps {
  section?: SiteSection;
}

export function ServicesSection({ section }: ServicesSectionProps) {
  if (!section || !section.is_visible) return null;

  const items: ServiceItem[] = Array.isArray(section.meta?.items)
    ? section.meta.items
    : [];

  return (
    <section className="py-20 sm:py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl space-y-3 mb-12">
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((item, index) => (
            <Reveal key={item.title || index} delayMs={index * 70}>
              <TiltCard className="h-full p-6">
                <div className="flex flex-col gap-4 h-full">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{
                      background: "rgb(var(--accent-rgb) / 0.1)",
                      border: "1px solid rgb(var(--accent-rgb) / 0.25)",
                    }}
                  >
                    <ServiceIcon name={item.icon} />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-300/80 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
