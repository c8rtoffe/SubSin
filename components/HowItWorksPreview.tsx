"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Download, Languages, Upload } from "lucide-react";

const STEPS = [
  {
    id: 1,
    percent: 33,
    label: "1. Upload .srt",
    detail: "Drop or browse your English .srt file",
    color: "#0A84FF",
    badgeBg: "bg-[#0A84FF]/18 text-[#0A84FF]",
    icon: Upload,
  },
  {
    id: 2,
    percent: 66,
    label: "2. AI Translate",
    detail: "Natural spoken Sinhala, locked timestamps",
    color: "#7D7AFF",
    badgeBg: "bg-[#5E5CE6]/22 text-[#7D7AFF]",
    icon: Languages,
  },
  {
    id: 3,
    percent: 100,
    label: "3. Download",
    detail: "Ready UTF-8 .si.srt subtitle file",
    color: "#30D158",
    badgeBg: "bg-[#30D158]/18 text-[#30D158]",
    icon: Download,
  },
] as const;

const RING_SIZE = 42;
const STROKE_WIDTH = 4;
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function HowItWorksPreview() {
  const prefersReducedMotion = useReducedMotion();
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setStepIndex((prev) => (prev + 1) % STEPS.length);
      }
    }, 2400);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, stepIndex]);

  const active = STEPS[stepIndex];
  const ActiveIcon = active.icon;
  const dashOffset = CIRCUMFERENCE * (1 - active.percent / 100);

  const spring = prefersReducedMotion
    ? { duration: 0.15 }
    : { type: "spring" as const, bounce: 0, duration: 0.55 };

  return (
    <div className="rounded-xl border border-white/[0.09] bg-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] px-2.5 py-1.5 flex items-center gap-2.5">
      {/* Apple Watch Activity Ring */}
      <div
        className="relative shrink-0 flex items-center justify-center"
        style={{ width: RING_SIZE, height: RING_SIZE }}
      >
        <svg
          width={RING_SIZE}
          height={RING_SIZE}
          viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
          className="-rotate-90"
          aria-hidden="true"
        >
          <circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth={STROKE_WIDTH}
          />
          <motion.circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            fill="none"
            strokeWidth={STROKE_WIDTH}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            initial={false}
            animate={{
              strokeDashoffset: dashOffset,
              stroke: active.color,
            }}
            transition={spring}
            style={{
              filter: `drop-shadow(0 0 6px ${active.color}55)`,
            }}
          />
        </svg>

        {/* Center Active Icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={active.id}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.82 }
              }
              animate={{ opacity: 1, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.82 }
              }
              transition={{ type: "spring", bounce: 0, duration: 0.28 }}
              className="inline-flex items-center justify-center"
              style={{ color: active.color }}
            >
              <ActiveIcon className="w-4 h-4" />
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      {/* Active Step Details + Interactive Step Pills */}
      <div className="min-w-0 flex-1 space-y-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.id}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 4 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -4 }
            }
            transition={{ type: "spring", bounce: 0, duration: 0.28 }}
            className="min-w-0"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-[13.5px] font-semibold tracking-[-0.01em] text-white truncate">
                {active.label}
              </span>
              <span
                className={`text-[10px] font-semibold tabular-nums px-2 py-0.5 rounded-full shrink-0 ${active.badgeBg}`}
              >
                {active.percent}%
              </span>
            </div>
            <p className="text-[10.5px] sm:text-[11px] text-[#98989D] truncate">
              {active.detail}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Interactive Step Selector Pills */}
        <div className="flex items-center gap-1.5" role="tablist">
          {STEPS.map((step, idx) => {
            const isCurrent = idx === stepIndex;
            return (
              <button
                key={step.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                onClick={() => setStepIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  isCurrent
                    ? "flex-1 opacity-100"
                    : "w-5 bg-white/15 hover:bg-white/25"
                }`}
                style={isCurrent ? { backgroundColor: step.color } : undefined}
                aria-label={step.label}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
