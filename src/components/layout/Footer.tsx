import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import type { SitePage, SiteSettings, SocialLink } from "@/lib/types";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { safeUrl } from "@/lib/utils";

interface FooterProps {
  settings: SiteSettings;
  pages: SitePage[];
  socialLinks: SocialLink[];
}

export function Footer({ settings, pages, socialLinks }: FooterProps) {
  return (
    <footer className="relative mt-20 border-t border-white/10 bg-[#070a14]/90 backdrop-blur-md">
      <div
        aria-hidden="true"
        className="h-px w-full"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgb(var(--accent-rgb) / 0.55), transparent)",
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* الشعار والوصف */}
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={settings.logo_url}
                alt={settings.brand_name}
                className="h-16 w-auto object-contain"
              />
            </Link>
            <p className="text-sm text-slate-300/80 leading-relaxed max-w-sm">
              {settings.tagline}
            </p>
          </div>

          {/* صفحات الموقع */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="text-sm font-semibold text-white tracking-wide">
              روابط الموقع
            </h3>
            <ul className="space-y-2.5">
              {pages
                .filter((p) => p.is_visible)
                .map((page) => (
                  <li key={page.id}>
                    <Link
                      href={page.href}
                      className="text-sm text-slate-300/80 hover:text-white inline-flex items-center gap-1.5 transition"
                    >
                      <span>{page.title}</span>
                    </Link>
                  </li>
                ))}
              <li>
                <Link
                  href="/admin"
                  className="text-sm text-slate-400 hover:text-white inline-flex items-center gap-1.5 transition"
                >
                  <span>لوحة الأدمن</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* الحسابات الرسمية */}
          <div className="md:col-span-4 space-y-4">
            <h3 className="text-sm font-semibold text-white tracking-wide">
              تابع الاستديو
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {socialLinks.map((social) => (
                <a
                  key={social.id}
                  href={safeUrl(social.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-[color:var(--accent-hex)]/45 hover:bg-white/[0.07] transition"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="accent-text shrink-0">
                      <SocialIcon platform={social.platform} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">
                        {social.label}
                      </p>
                      {social.handle && (
                        <p className="text-[11px] text-slate-400 truncate">
                          {social.handle}
                        </p>
                      )}
                    </div>
                  </div>
                  <ArrowUpLeft className="w-3.5 h-3.5 text-slate-500 group-hover:text-white transition shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>{settings.footer_text}</p>
          <p className="font-mono text-[12px] font-semibold tracking-wider accent-text">
            Made By VOIDXRAY
          </p>
        </div>
      </div>
    </footer>
  );
}
