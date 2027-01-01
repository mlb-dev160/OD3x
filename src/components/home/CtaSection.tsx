import Link from "next/link";
import { ArrowLeft, MessageSquare } from "lucide-react";
import type { SiteSection, SiteSettings } from "@/lib/types";
import { Reveal } from "@/components/ui/Reveal";
import { isExternalUrl, safeUrl } from "@/lib/utils";

interface CtaSectionProps {
  section?: SiteSection;
  settings: SiteSettings;
}

export function CtaSection({ section, settings }: CtaSectionProps) {
  if (section && !section.is_visible) return null;

  const title = section?.title || settings.contact_title;
  const subtitle = section?.subtitle || settings.contact_subtitle;
  const primaryLabel = section?.cta_primary_label || settings.contact_cta_label;
  const primaryHref = safeUrl(
    section?.cta_primary_href || settings.contact_cta_url
  );
  const secondaryLabel = section?.cta_secondary_label || "تعرّف علينا";
  const secondaryHref = safeUrl(section?.cta_secondary_href || "/about");

  return (
    <section className="py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="hud-card hud-corners rounded-3xl overflow-hidden relative">
            {/* خلفية banner.png بشكل أنيق مع طبقة تعتيم */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={settings.banner_url}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-screen"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(120deg, rgba(9,12,24,0.92) 15%, rgba(9,12,24,0.72) 55%, rgba(9,12,24,0.92) 100%)",
              }}
            />

            <div className="relative z-10 px-6 py-14 sm:px-12 sm:py-20 text-center space-y-6">
              <p className="text-xs sm:text-sm font-semibold accent-text tracking-wide">
                {section?.eyebrow || "تواصل معنا"}
              </p>
              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white max-w-2xl mx-auto leading-snug">
                {title}
              </h2>
              <p className="text-sm sm:text-base text-slate-200/85 max-w-xl mx-auto leading-relaxed">
                {subtitle}
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                {isExternalUrl(primaryHref) ? (
                  <a
                    href={primaryHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary w-full sm:w-auto"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>{primaryLabel}</span>
                  </a>
                ) : (
                  <Link
                    href={primaryHref}
                    className="btn-primary w-full sm:w-auto"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>{primaryLabel}</span>
                  </Link>
                )}

                {secondaryLabel && (
                  <Link
                    href={secondaryHref}
                    className="btn-secondary w-full sm:w-auto"
                  >
                    <span>{secondaryLabel}</span>
                    <ArrowLeft className="w-4 h-4 accent-text" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
