import type { Metadata } from "next";
import Link from "next/link";
import { Captions, Languages, ShieldCheck } from "lucide-react";
import { MatrixRain } from "@/components/MatrixRain";
import { LiquidGlassCard } from "@/components/LiquidGlass";

export const metadata: Metadata = {
  title: "About Us | SubSin",
  description:
    "Learn how SubSin translates English .srt subtitles into natural spoken Sinhala while keeping original timecodes intact.",
  alternates: {
    canonical: "/about",
  },
};

export default function AboutPage() {
  return (
    <>
      <MatrixRain />

      {/* Header Card (Liquid Glass) — identical to Home */}
      <header className="relative z-10 max-w-2xl mx-auto w-full safe-x safe-top">
        <LiquidGlassCard
          hoverScale={false}
          className="rounded-2xl px-3.5 py-2 sm:px-5 sm:py-2.5"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <Link
                href="/"
                className="nav-bar__title text-lg sm:text-xl font-bold tracking-tight leading-tight hover:opacity-80 transition-opacity"
              >
                SubSin
              </Link>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/"
                className="inline-flex items-center justify-center min-h-[34px] px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold tracking-[-0.01em] border border-white/[0.14] bg-white/[0.09] shadow-[0_1px_4px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.12)] text-white select-none"
              >
                Home
              </Link>
            </div>
          </div>
        </LiquidGlassCard>
      </header>

      <main className="page relative z-10 max-w-2xl mx-auto w-full flex-1 flex flex-col safe-x py-2 space-y-2 sm:space-y-2.5">
        {/* 1. About SubSin Card */}
        <section aria-labelledby="about-heading">
          <LiquidGlassCard hoverScale={false} className="p-3.5 sm:p-4">
            <div className="flex flex-col gap-2.5">
              <h2
                id="about-heading"
                className="group__label text-[11px] font-semibold uppercase tracking-wider text-[#98989D]"
              >
                1. About SubSin
              </h2>

              <div className="rounded-xl px-3.5 sm:px-4 py-3 flex items-start sm:items-center gap-3 border border-white/[0.09] bg-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                <span className="w-10 h-10 rounded-xl inline-flex items-center justify-center shrink-0 bg-[#0A84FF]/22 text-[#0A84FF]">
                  <Captions className="w-5 h-5" />
                </span>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <h1 className="text-sm font-semibold tracking-[-0.015em] text-white">
                    AI Sinhala Subtitle Translator
                  </h1>
                  <p className="text-[12.5px] sm:text-[13px] leading-[1.55] tracking-[0.005em] text-[#D1D1D6]">
                    Fast, natural English-to-Sinhala .srt subtitle translation
                    while keeping every original timestamp and cue format
                    intact.
                  </p>
                </div>
              </div>
            </div>
          </LiquidGlassCard>
        </section>

        {/* 2. Key Features Card */}
        <section aria-labelledby="features-heading">
          <LiquidGlassCard hoverScale={false} className="p-3.5 sm:p-4">
            <div className="flex flex-col gap-2.5">
              <h2
                id="features-heading"
                className="group__label text-[11px] font-semibold uppercase tracking-wider text-[#98989D]"
              >
                2. Key Features
              </h2>

              <div className="flex flex-col gap-2">
                <div className="rounded-xl px-3.5 sm:px-4 py-2.5 flex items-center gap-3 border border-white/[0.09] bg-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                  <span className="w-10 h-10 rounded-xl inline-flex items-center justify-center shrink-0 bg-[#5E5CE6]/22 text-[#7D7AFF]">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="lucide lucide-wand preview-icon"
                      aria-hidden="true"
                    >
                      <path d="M15 4V2" />
                      <path d="M15 16v-2" />
                      <path d="M8 9h2" />
                      <path d="M20 9h2" />
                      <path d="M17.8 11.8 19 13" />
                      <path d="M15 9h.01" />
                      <path d="M17.8 6.2 19 5" />
                      <path d="m3 21 9-9" />
                      <path d="M12.2 6.2 11 5" />
                    </svg>
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold tracking-[-0.01em] text-white">
                      Natural Sinhala AI
                    </div>
                    <div className="text-[12.5px] leading-[1.45] text-[#98989D]">
                      Context-aware dialogue tuned for movies, series, and
                      educational videos.
                    </div>
                  </div>
                </div>

                <div className="rounded-xl px-3.5 sm:px-4 py-2.5 flex items-center gap-3 border border-white/[0.09] bg-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                  <span className="w-10 h-10 rounded-xl inline-flex items-center justify-center shrink-0 bg-[#0A84FF]/22 text-[#0A84FF]">
                    <Languages className="w-5 h-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold tracking-[-0.01em] text-white">
                      Exact Timecodes
                    </div>
                    <div className="text-[12.5px] leading-[1.45] text-[#98989D]">
                      Every cue index and timestamp stays preserved so your .srt
                      syncs instantly.
                    </div>
                  </div>
                </div>

                <div className="rounded-xl px-3.5 sm:px-4 py-2.5 flex items-center gap-3 border border-white/[0.09] bg-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                  <span className="w-10 h-10 rounded-xl inline-flex items-center justify-center shrink-0 bg-[#30D158]/20 text-[#30D158]">
                    <ShieldCheck className="w-5 h-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold tracking-[-0.01em] text-white">
                      Simple &amp; Free
                    </div>
                    <div className="text-[12.5px] leading-[1.45] text-[#98989D]">
                      Upload your subtitle file, translate in seconds, and
                      download right away.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </LiquidGlassCard>
        </section>
      </main>

      <footer className="relative z-10 max-w-2xl mx-auto w-full safe-x safe-bottom">
        <hr
          className="w-full mb-3"
          style={{
            height: "1px",
            border: "none",
            backgroundColor: "var(--color-separator)",
          }}
        />
        <div className="pb-1 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs text-[#98989D]">
          <span className="font-medium tracking-tight">
            SubSin &copy; 2026
          </span>
          <div className="flex items-center gap-3">
            <a
              href="https://github.com/c8rtoffe/SubKit"
              target="_blank"
              rel="noopener noreferrer"
              className="apple-press font-medium hover:text-white transition-colors"
            >
              GitHub
            </a>
            <Link
              href="/about"
              className="apple-press font-medium hover:text-white transition-colors"
            >
              About Us
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
