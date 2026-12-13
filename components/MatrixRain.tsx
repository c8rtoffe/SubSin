"use client";

import { useEffect, useRef } from "react";

export interface MatrixRainProps {
  background?: string;
  color?: string;
  highlight?: string;
  characters?: string;
  fontSize?: number;
  mobileFontSize?: number;
  density?: number;
  speed?: number;
  trail?: number;
  glow?: number;
  opacity?: number;
  pointerResponse?: boolean;
  className?: string;
}

type Column = {
  head: number;
  seed: number;
  velocity: number;
};

const DEFAULT_CHARACTERS =
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZඅආඉඊඋඌඑඔකගතදනපමයරලවසහ";

const FONT_STACK =
  '"Sinhala Sangam MN", "Noto Sans Sinhala", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(Math.max(value, minimum), maximum);
}

function randomFrom(seed: number) {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
}

function createColumn(index: number): Column {
  const seed = index * 47.17 + 11.3;
  const entryPhase = randomFrom(seed + 2.4);
  return {
    head: 1.5 - entryPhase * 10.5,
    seed,
    velocity: 9 + randomFrom(seed + 5.7) * 11,
  };
}

export function MatrixRain({
  background = "#1C1C1E",
  color = "#3A3A3C",
  highlight = "#636366",
  characters = DEFAULT_CHARACTERS,
  fontSize = 12,
  mobileFontSize = 10,
  density = 0.78,
  speed = 0.85,
  trail = 0.91,
  glow = 5,
  opacity = 0.38,
  pointerResponse = true,
  className = "",
}: MatrixRainProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const context = canvas.getContext("2d", { alpha: false });
    if (!context) return;

    const glyphs = Array.from(characters || DEFAULT_CHARACTERS);
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

    const pointer = { active: false, x: 0, y: 0 };
    let columns: Column[] = [];
    let activeFontSize = fontSize;
    let columnWidth = activeFontSize / density;
    let frame: number | undefined;
    let lastTime = performance.now();
    let elapsed = 0;
    let frameAccumulator = 0;
    let visible = true;
    let reduceMotion = motionPreference.matches;
    let lastCssWidth = 0;
    let lastCssHeight = 0;
    let lastRatio = 0;
    let orientationTimer: number | null = null;

    const characterAt = (seed: number) => {
      const index = Math.floor(randomFrom(seed) * glyphs.length);
      return glyphs[index] ?? glyphs[0] ?? "0";
    };

    const getViewportSize = () => {
      const bounds = root.getBoundingClientRect();
      return {
        width: Math.max(1, Math.round(bounds.width || window.innerWidth)),
        height: Math.max(1, Math.round(bounds.height || window.innerHeight)),
      };
    };

    const resize = (force = false) => {
      const { width: cssWidth, height: cssHeight } = getViewportSize();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      if (
        !force &&
        cssWidth === lastCssWidth &&
        cssHeight === lastCssHeight &&
        ratio === lastRatio &&
        columns.length > 0
      ) {
        return false;
      }

      const width = Math.max(1, Math.round(cssWidth * ratio));
      const height = Math.max(1, Math.round(cssHeight * ratio));

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      const nextFontSize = cssWidth < 640 ? mobileFontSize : fontSize;
      const fontSizeChanged = nextFontSize !== activeFontSize;
      activeFontSize = nextFontSize;
      columnWidth = activeFontSize / density;
      const count = Math.ceil(cssWidth / columnWidth) + 1;
      const rows = Math.ceil(cssHeight / activeFontSize);

      if (columns.length === 0 || fontSizeChanged) {
        columns = Array.from({ length: count }, (_, index) => createColumn(index));
      } else if (count > columns.length) {
        for (let i = columns.length; i < count; i += 1) {
          columns.push(createColumn(i));
        }
      } else if (count < columns.length) {
        columns.length = count;
      }

      for (let i = 0; i < columns.length; i += 1) {
        const col = columns[i];
        if (col && col.head > rows + 4) {
          col.head = -4 - randomFrom(col.seed + 9) * rows * 0.5;
        }
      }

      context.globalAlpha = 1;
      context.shadowBlur = 0;
      context.fillStyle = background;
      context.fillRect(0, 0, cssWidth, cssHeight);

      lastCssWidth = cssWidth;
      lastCssHeight = cssHeight;
      lastRatio = ratio;
      return true;
    };

    const drawStatic = () => {
      const bounds = getViewportSize();
      context.globalAlpha = 1;
      context.fillStyle = background;
      context.fillRect(0, 0, bounds.width, bounds.height);
      context.font = `500 ${activeFontSize}px ${FONT_STACK}`;
      context.textAlign = "center";
      context.textBaseline = "middle";

      for (let i = 0; i < columns.length; i += 1) {
        const column = columns[i];
        if (!column) continue;
        const x = i * columnWidth + columnWidth * 0.5;
        const staticLength = 10 + Math.floor(randomFrom(column.seed + 8) * 16);

        for (let offset = 0; offset < staticLength; offset += 1) {
          const row = Math.floor(column.head) - offset;
          const y = row * activeFontSize;
          if (y < -activeFontSize || y > bounds.height + activeFontSize) continue;
          const progress = offset / Math.max(staticLength - 1, 1);
          context.globalAlpha = Math.pow(1 - progress, 2.2);
          context.fillStyle = offset === 0 ? highlight : color;
          context.shadowColor = color;
          context.shadowBlur = clamp(glow, 0, 18) * (1 - progress);
          context.fillText(characterAt(column.seed + row * 2.73), x, y);
        }
      }

      context.globalAlpha = 1;
      context.shadowBlur = 0;
    };

    const drawRainTick = (deltaSeconds: number) => {
      const bounds = getViewportSize();
      const rows = Math.ceil(bounds.height / activeFontSize);
      const pointerRadius = Math.max(84, activeFontSize * 7.5);

      context.globalAlpha = (1 - trail) * 0.5;
      context.fillStyle = background;
      context.fillRect(0, 0, bounds.width, bounds.height);
      context.font = `500 ${activeFontSize}px ${FONT_STACK}`;
      context.textAlign = "center";
      context.textBaseline = "middle";

      for (let i = 0; i < columns.length; i += 1) {
        const column = columns[i];
        if (!column) continue;

        column.head += column.velocity * speed * deltaSeconds;
        if (column.head > rows + 4) {
          const reset = createColumn(i + Math.floor(elapsed * 0.01));
          column.head = -4 - randomFrom(reset.seed + 9) * rows * 0.5;
          column.seed = reset.seed;
          column.velocity = reset.velocity;
        }

        const x = i * columnWidth + columnWidth * 0.5;
        const y = Math.floor(column.head) * activeFontSize;
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const distance = Math.hypot(dx, dy);
        const influence =
          pointerResponse && pointer.active
            ? Math.max(0, 1 - distance / pointerRadius)
            : 0;
        const displacement = distance > 0 ? (dx / distance) * influence * 7 : 0;
        const glyph = characterAt(
          column.seed + Math.floor(column.head) * 2.73 + elapsed * 0.0041
        );

        context.globalAlpha = 0.82 + influence * 0.18;
        context.fillStyle = color;
        context.shadowColor = color;
        context.shadowBlur = clamp(glow, 0, 18) * (0.7 + influence * 0.5);
        context.fillText(glyph, x + displacement, y);
        context.globalAlpha = 0.62 + influence * 0.38;
        context.fillStyle = highlight;
        context.shadowBlur = clamp(glow, 0, 18) * 0.45;
        context.fillText(glyph, x + displacement, y);
      }

      context.globalAlpha = 1;
      context.shadowBlur = 0;
    };

    const tick = (time: number) => {
      if (document.hidden) {
        lastTime = time;
        frame =
          visible && !reduceMotion
            ? window.requestAnimationFrame(tick)
            : undefined;
        return;
      }
      const deltaSeconds = Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;
      elapsed += deltaSeconds * 1000;
      frameAccumulator += deltaSeconds;
      if (frameAccumulator >= 0.05) {
        drawRainTick(frameAccumulator);
        frameAccumulator = 0;
      }
      frame =
        visible && !reduceMotion
          ? window.requestAnimationFrame(tick)
          : undefined;
    };

    const start = () => {
      if (frame !== undefined || !visible || reduceMotion) return;
      lastTime = performance.now();
      frame = window.requestAnimationFrame(tick);
    };

    const stop = () => {
      if (frame === undefined) return;
      window.cancelAnimationFrame(frame);
      frame = undefined;
    };

    const handlePointerMove = (event: PointerEvent) => {
      const bounds = root.getBoundingClientRect();
      pointer.active = true;
      pointer.x = event.clientX - bounds.left;
      pointer.y = event.clientY - bounds.top;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const handleMotionPreference = () => {
      reduceMotion = motionPreference.matches;
      if (reduceMotion) {
        stop();
        drawStatic();
      } else {
        start();
      }
    };

    const handleResize = () => {
      if (!resize()) return;
      if (reduceMotion) drawStatic();
      else drawRainTick(0);
    };

    const handleOrientationChange = () => {
      if (orientationTimer !== null) {
        window.clearTimeout(orientationTimer);
      }
      orientationTimer = window.setTimeout(() => {
        orientationTimer = null;
        if (!resize(true)) return;
        if (reduceMotion) drawStatic();
        else drawRainTick(0);
      }, 150);
    };

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(handleResize) : null;
    const visibilityObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            visible = Boolean(entry?.isIntersecting);
            if (visible) start();
            else stop();
          })
        : null;

    resize(true);
    if (reduceMotion) drawStatic();
    else drawRainTick(0);
    start();

    const visualViewport = window.visualViewport;
    resizeObserver?.observe(root);
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("orientationchange", handleOrientationChange, { passive: true });
    visualViewport?.addEventListener("resize", handleResize, { passive: true });
    document.addEventListener("fullscreenchange", handleOrientationChange);
    visibilityObserver?.observe(root);
    if (pointerResponse) {
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      document.addEventListener("pointerleave", handlePointerLeave);
    }
    motionPreference.addEventListener("change", handleMotionPreference);

    return () => {
      stop();
      if (orientationTimer !== null) {
        window.clearTimeout(orientationTimer);
      }
      resizeObserver?.disconnect();
      visibilityObserver?.disconnect();
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleOrientationChange);
      visualViewport?.removeEventListener("resize", handleResize);
      document.removeEventListener("fullscreenchange", handleOrientationChange);
      if (pointerResponse) {
        window.removeEventListener("pointermove", handlePointerMove);
        document.removeEventListener("pointerleave", handlePointerLeave);
      }
      motionPreference.removeEventListener("change", handleMotionPreference);
    };
  }, [background, color, highlight, characters, fontSize, mobileFontSize, density, speed, trail, glow, pointerResponse]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={`fixed inset-0 w-full h-full z-0 overflow-hidden pointer-events-none ${className}`}
      style={{ backgroundColor: background }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="block w-full h-full"
        style={{ opacity }}
      />
    </div>
  );
}

export default MatrixRain;
