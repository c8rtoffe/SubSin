import type { Metadata } from "next";
import Link from "next/link";
import { LiquidGlassCard } from "@/components/LiquidGlass";
import { MatrixRain } from "@/components/MatrixRain";
import HowItWorksPreview from "@/components/HowItWorksPreview";
import HomeTranslator from "@/components/HomeTranslator";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  return (
    <>
      <MatrixRain />

      {/* Header Card (Liquid Glass) */}
      <header className="relative z-10 max-w-2xl mx-auto w-full safe-x safe-top">
        <LiquidGlassCard
          hoverScale={false}
          className="rounded-2xl px-3.5 py-2 sm:px-5 sm:py-2.5"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="nav-bar__title text-lg sm:text-xl font-bold tracking-tight leading-tight">
                SubSin
              </h1>
            </div>
          </div>
        </LiquidGlassCard>
      </header>

      <main className="page relative z-10 max-w-2xl mx-auto w-full flex-1 flex flex-col safe-x py-2 space-y-2 sm:space-y-2.5">
        {/* 1. How It Works Card */}
        <section aria-labelledby="how-it-works-heading">
          <LiquidGlassCard hoverScale={false} className="p-2.5 sm:p-3">
            <div className="flex flex-col gap-1.5">
              <h2
                id="how-it-works-heading"
                className="group__label text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] dark:text-[#98989D]"
              >
                1. How It Works
              </h2>

              <HowItWorksPreview />
            </div>
          </LiquidGlassCard>
        </section>

        {/* Interactive SRT Upload, Translate & FAQ Client Widget */}
        <HomeTranslator />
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
        <div className="pb-1 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs text-[#6E6E73] dark:text-[#98989D]">
          <span className="font-medium tracking-tight">
            SubSin &copy; 2026
          </span>
          <div className="flex items-center gap-3">
            <a
              href="https://github.com/c8rtoffe/SubKit"
              target="_blank"
              rel="noopener noreferrer"
              className="apple-press font-medium hover:text-[#1D1D1F] dark:hover:text-white transition-colors"
            >
              GitHub
            </a>
            <Link
              href="/about"
              className="apple-press font-medium hover:text-[#1D1D1F] dark:hover:text-white transition-colors"
            >
              About Us
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
