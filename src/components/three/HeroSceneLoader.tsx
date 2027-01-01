"use client";

import dynamic from "next/dynamic";

const HeroScene = dynamic(
  () => import("./HeroScene").then((m) => m.HeroScene),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center">
        <div
          className="w-48 h-48 sm:w-64 sm:h-64 rounded-full animate-pulse"
          style={{
            background: "radial-gradient(circle, rgb(var(--accent-rgb) / 0.16), transparent 68%)",
            border: "1px solid rgb(var(--accent-rgb) / 0.25)",
          }}
        />
      </div>
    ),
  }
);

interface HeroSceneLoaderProps {
  accentColor: string;
  markUrl: string;
}

export function HeroSceneLoader({ accentColor, markUrl }: HeroSceneLoaderProps) {
  return <HeroScene accentColor={accentColor} markUrl={markUrl} />;
}
