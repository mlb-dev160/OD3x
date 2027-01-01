import { getSiteBundle } from "@/lib/data";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Preloader } from "@/components/layout/Preloader";
import { PreviewBanner } from "@/components/layout/PreviewBanner";
import { QuickAssistant } from "@/components/layout/ChatHelper";

export const dynamic = "force-dynamic";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { settings, pages, socialLinks, isPreview } = await getSiteBundle();

  return (
    <>
      <Preloader
        markUrl={settings.mark_url}
        brandName={settings.brand_name}
        text={settings.preloader_text}
      />
      <Header settings={settings} pages={pages} />
      <main className="min-h-screen">{children}</main>
      <Footer settings={settings} pages={pages} socialLinks={socialLinks} />
      <QuickAssistant brandName={settings.brand_name} socialLinks={socialLinks} />
      {isPreview && <PreviewBanner />}
    </>
  );
}
