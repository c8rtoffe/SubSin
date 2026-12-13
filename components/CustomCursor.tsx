"use client";

import { useEffect, useRef } from "react";

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], [role="radio"], [role="tab"], input, select, textarea, label';

export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (reduceMotion.matches || !finePointer.matches) return;

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;
    let rafId: number | null = null;

    document.body.classList.add("has-custom-cursor");

    const updateLoop = () => {
      ringX += (targetX - ringX) * 0.2;
      ringY += (targetY - ringY) * 0.2;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      if (visible) {
        rafId = window.requestAnimationFrame(updateLoop);
      } else {
        rafId = null;
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;

      if (!visible) {
        visible = true;
        ringX = targetX;
        ringY = targetY;
        ring.classList.add("is-visible");
        dot.classList.add("is-visible");
        if (rafId === null) {
          rafId = window.requestAnimationFrame(updateLoop);
        }
      }

      const target = event.target as Element | null;
      const isInteractive = Boolean(target?.closest?.(INTERACTIVE_SELECTOR));
      ring.classList.toggle("is-hover", isInteractive);
    };

    const onPointerLeave = () => {
      visible = false;
      ring.classList.remove("is-visible", "is-hover", "is-down");
      dot.classList.remove("is-visible", "is-down");
    };

    const onPointerDown = () => {
      ring.classList.add("is-down");
      dot.classList.add("is-down");
    };

    const onPointerUp = () => {
      ring.classList.remove("is-down");
      dot.classList.remove("is-down");
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("blur", onPointerLeave);

    return () => {
      document.body.classList.remove("has-custom-cursor");
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("blur", onPointerLeave);
    };
  }, []);

  return (
    <>
      <div
        ref={ringRef}
        className="custom-cursor custom-cursor--ring"
        aria-hidden="true"
      />
      <div
        ref={dotRef}
        className="custom-cursor custom-cursor--dot"
        aria-hidden="true"
      />
    </>
  );
}

export default CustomCursor;
