"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, ShieldCheck, X } from "lucide-react";
import type { SitePage, SiteSettings } from "@/lib/types";
import { cn } from "@/lib/utils";

interface HeaderProps {
  settings: SiteSettings;
  pages: SitePage[];
}

export function Header({ settings, pages }: HeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const navPages = pages.filter((p) => p.is_visible);

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-300",
        scrolled
          ? "py-2.5 bg-[#090c18]/85 backdrop-blur-xl border-b border-white/10 shadow-[0_12px_40px_-20px_rgba(0,0,0,0.8)]"
          : "py-4 bg-transparent"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-3 group shrink-0"
          aria-label={settings.brand_name}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={settings.mark_url}
            alt={settings.brand_name}
            className="w-10 h-10 rounded-xl object-cover transition-transform duration-300 group-hover:scale-105"
            style={{
              border: "1px solid rgb(var(--accent-rgb) / 0.35)",
              boxShadow: "0 0 22px -6px rgb(var(--accent-rgb) / 0.5)",
            }}
          />
          <div className="flex flex-col leading-tight">
            <span className="font-bold text-base sm:text-lg tracking-wide text-white">
              {settings.brand_name}
            </span>
            <span className="text-[11px] accent-text/90 hidden sm:block">
              استديو تصميم ألعاب
            </span>
          </div>
        </Link>

        {/* روابط سطح المكتب */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-1 p-1 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md"
        >
          {navPages.map((page) => {
            const active =
              page.href === "/"
                ? pathname === "/"
                : pathname.startsWith(page.href);
            return (
              <Link
                key={page.id}
                href={page.href}
                className={cn(
                  "px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200",
                  active
                    ? "text-[#06101b] font-semibold shadow-md"
                    : "text-slate-200/85 hover:text-white hover:bg-white/[0.06]"
                )}
                style={
                  active
                    ? {
                        background: "var(--accent-hex)",
                        boxShadow: "0 6px 20px -6px rgb(var(--accent-rgb) / 0.7)",
                      }
                    : undefined
                }
              >
                {page.title}
              </Link>
            );
          })}
        </nav>

        {/* زر الأدمن + قائمة الجوال */}
        <div className="flex items-center gap-2">
          <Link
            href="/admin"
            className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-200 bg-white/[0.05] border border-white/10 hover:border-[color:var(--accent-hex)]/50 hover:text-white transition-all"
          >
            <ShieldCheck className="w-4 h-4 accent-text" />
            <span>الأدمن</span>
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/[0.06] border border-white/10 text-white hover:border-white/25 transition"
            aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* قائمة الجوال */}
      {menuOpen && (
        <div className="md:hidden mt-2 mx-4 hud-card rounded-2xl p-3 space-y-1.5 border border-white/15">
          {navPages.map((page) => {
            const active =
              page.href === "/"
                ? pathname === "/"
                : pathname.startsWith(page.href);
            return (
              <Link
                key={page.id}
                href={page.href}
                className={cn(
                  "block px-4 py-3 rounded-xl text-sm font-medium transition",
                  active
                    ? "text-[#06101b] font-semibold"
                    : "text-slate-100 hover:bg-white/[0.07]"
                )}
                style={active ? { background: "var(--accent-hex)" } : undefined}
              >
                {page.title}
              </Link>
            );
          })}
          <Link
            href="/admin"
            className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium text-slate-200 border-t border-white/10 mt-2 pt-3 hover:bg-white/[0.07]"
          >
            <ShieldCheck className="w-4 h-4 accent-text" />
            <span>لوحة الأدمن</span>
          </Link>
        </div>
      )}
    </header>
  );
}
