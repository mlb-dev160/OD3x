import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getSiteBundle } from "@/lib/data";
import { hexToRgbTuple } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteBundle();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${settings.brand_name} — استديو تصميم ألعاب`,
      template: `%s | ${settings.brand_name}`,
    },
    description: settings.tagline,
    openGraph: {
      type: "website",
      locale: "ar_SA",
      title: settings.brand_name,
      description: settings.tagline,
      images: [
        {
          url: "/images/og-cover.jpg",
          width: 1200,
          height: 630,
          alt: settings.brand_name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: settings.brand_name,
      description: settings.tagline,
      images: ["/images/og-cover.jpg"],
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#090c18",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { settings } = await getSiteBundle();
  const accentRgb = hexToRgbTuple(settings.accent_color);

  const themeVars = {
    "--bg-hex": settings.bg_color,
    "--accent-hex": settings.accent_color,
    "--accent-rgb": accentRgb,
  } as React.CSSProperties;

  return (
    <html
      lang="ar"
      dir="rtl"
      style={themeVars}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Alexandria:wght@300;400;500;600;700;800&display=swap"
        />
      </head>
      <body className="antialiased selection:bg-cyan-400/30">
        {children}
      </body>
    </html>
  );
}
