import { getSection, getSiteBundle } from "@/lib/data";
import { HeroSection } from "@/components/home/HeroSection";
import { ProcessSection } from "@/components/home/ProcessSection";
import { ServicesSection } from "@/components/home/ServicesSection";
import { LatestGamesSection } from "@/components/home/LatestGamesSection";
import { FaqSection } from "@/components/home/FaqSection";
import { CtaSection } from "@/components/home/CtaSection";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { settings, sections, games, faqs } = await getSiteBundle();

  const homeSections = sections
    .filter((s) => s.page_slug === "home" && s.is_visible)
    .sort((a, b) => a.sort_order - b.sort_order);

  const heroSection = getSection(homeSections, "home", "hero");

  return (
    <div className="flex flex-col">
      {heroSection && <HeroSection section={heroSection} settings={settings} />}

      {homeSections.map((section) => {
        switch (section.section_key) {
          case "process":
            return <ProcessSection key={section.id} section={section} />;
          case "services":
            return <ServicesSection key={section.id} section={section} />;
          case "latest_games":
            return (
              <LatestGamesSection
                key={section.id}
                section={section}
                games={games}
              />
            );
          case "faq":
            return <FaqSection key={section.id} section={section} faqs={faqs} />;
          case "cta":
            return (
              <CtaSection
                key={section.id}
                section={section}
                settings={settings}
              />
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
