"use client";

import React, { useSyncExternalStore } from "react";
import { Glass } from "glisse";

const MOBILE_QUERY = "(max-width: 639px), (pointer: coarse)";

function subscribeMobile(callback: () => void) {
  const mq = window.matchMedia(MOBILE_QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getMobileSnapshot(): boolean {
  return window.matchMedia(MOBILE_QUERY).matches;
}

function getServerSnapshot(): boolean {
  return false;
}

/**
 * Liquid Glass Card powered by Glisse's `Glass` primitive on desktop,
 * and a lightweight translucent surface on mobile for 60fps scroll & tap performance.
 */
export function LiquidGlassCard({
  children,
  className = "",
  hoverScale = false,
  onDragOver,
  onDragLeave,
  onDrop,
}: {
  children: React.ReactNode;
  className?: string;
  hoverScale?: boolean;
  onDragOver?: React.DragEventHandler<HTMLDivElement>;
  onDragLeave?: React.DragEventHandler<HTMLDivElement>;
  onDrop?: React.DragEventHandler<HTMLDivElement>;
}) {
  const isMobile = useSyncExternalStore(
    subscribeMobile,
    getMobileSnapshot,
    getServerSnapshot
  );

  if (isMobile) {
    return (
      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        style={{
        backgroundColor: "var(--color-surface)",
        backdropFilter: "none",
        WebkitBackdropFilter: "none",
      }}
        className={`rounded-[20px] sm:rounded-[24px] border border-black/[0.08] dark:border-white/[0.12] shadow-[0_4px_18px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.32)] text-[#1D1D1F] dark:text-white ${className}`}
      >
        {children}
      </div>
    );
  }

  return (
    <Glass
      variant="regular"
      interactive={hoverScale}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      style={{
        backgroundColor: "var(--color-surface)",
        backdropFilter: "none",
        WebkitBackdropFilter: "none",
      }}
      className={`rounded-[20px] sm:rounded-[24px] text-[#1D1D1F] dark:text-white ${className}`}
    >
      {children}
    </Glass>
  );
}
