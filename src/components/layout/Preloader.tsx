"use client";

import { useEffect, useState } from "react";

interface PreloaderProps {
  markUrl: string;
  brandName: string;
  text: string;
}

export function Preloader({ markUrl, brandName, text }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    // لا نُكرر شاشة التحميل في نفس الجلسة حتى يبقى التنقل سريعاً
    if (sessionStorage.getItem("od3x_loaded") === "1") {
      setDone(true);
      setHidden(true);
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      sessionStorage.setItem("od3x_loaded", "1");
      setDone(true);
      setHidden(true);
      return;
    }

    const start = performance.now();
    const duration = 1050;
    let frameId = 0;

    const tick = (now: number) => {
      const ratio = Math.min(1, (now - start) / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - ratio, 3);
      setProgress(Math.round(eased * 100));

      if (ratio < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        sessionStorage.setItem("od3x_loaded", "1");
        setTimeout(() => setDone(true), 120);
        setTimeout(() => setHidden(true), 520);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, []);

  if (hidden) return null;

  return (
    <div
      aria-live="polite"
      aria-label={text}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center transition-all duration-500 ${
        done ? "opacity-0 pointer-events-none scale-[1.03]" : "opacity-100"
      }`}
      style={{ backgroundColor: "var(--bg-hex)" }}
    >
      <div className="relative flex flex-col items-center gap-6 px-6">
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center">
          <div
            className="absolute inset-0 rounded-full border animate-pulse-ring"
            style={{ borderColor: "rgb(var(--accent-rgb) / 0.45)" }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={markUrl}
            alt={brandName}
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover shadow-2xl"
            style={{
              boxShadow: "0 0 42px -6px rgb(var(--accent-rgb) / 0.55)",
              border: "1px solid rgb(var(--accent-rgb) / 0.35)",
            }}
          />
        </div>

        <div className="text-center space-y-1.5">
          <p className="text-lg font-bold tracking-wide text-white">{brandName}</p>
          <p className="text-xs sm:text-sm text-slate-300/80">{text}</p>
        </div>

        <div className="w-56 sm:w-64 space-y-2">
          <div className="h-1.5 w-full rounded-full overflow-hidden bg-white/10">
            <div
              className="h-full rounded-full transition-[width] duration-75"
              style={{
                width: `${progress}%`,
                background: "var(--accent-hex)",
                boxShadow: "0 0 18px rgb(var(--accent-rgb) / 0.85)",
              }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>BOOT.SYS</span>
            <span className="accent-text font-semibold">{progress}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
