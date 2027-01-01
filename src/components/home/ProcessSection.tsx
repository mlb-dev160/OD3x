import type { ProcessStep, SiteSection } from "@/lib/types";
import { Reveal } from "@/components/ui/Reveal";
import { TiltCard } from "@/components/ui/TiltCard";

interface ProcessSectionProps {
  section?: SiteSection;
}

export function ProcessSection({ section }: ProcessSectionProps) {
  if (!section || !section.is_visible) return null;

  const steps: ProcessStep[] = Array.isArray(section.meta?.steps)
    ? section.meta.steps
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((step, index) => (
            <Reveal key={step.number || index} delayMs={index * 90}>
              <TiltCard corners className="h-full p-7">
                <div className="flex flex-col h-full gap-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-3xl sm:text-4xl font-bold accent-text-glow">
                      {step.number}
                    </span>
                    <span
                      className="h-px flex-1 ms-4"
                      style={{
                        background:
                          "linear-gradient(270deg, rgb(var(--accent-rgb) / 0.55), transparent)",
                      }}
                    />
                  </div>
                  <div className="space-y-2.5">
                    <h3 className="text-lg sm:text-xl font-bold text-white">
                      {step.title}
                    </h3>
                    <p className="text-sm text-slate-300/80 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
