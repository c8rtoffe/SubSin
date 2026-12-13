"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export interface MatrixRain3DProps {
  background?: string;
  trailColor?: string;
  headColor?: string;
  characters?: string;
  streamCount?: number;
  trailLength?: number;
  opacity?: number;
  parallax?: boolean;
  className?: string;
}

const DEFAULT_CHARACTERS =
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZඅආඉඊඋඌඑඔකගතදනපමයරලවසහ";

const DEFAULT_FONT_STACK =
  '"Sinhala Sangam MN", "Noto Sans Sinhala", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

type Stream = {
  sprites: THREE.Sprite[];
  x: number;
  z: number;
  headY: number;
  speed: number;
  baseScale: number;
  swapTimer: number;
};

export function MatrixRain3D({
  background = "#1C1C1E",
  trailColor = "#525257",
  headColor = "#98989D",
  characters = DEFAULT_CHARACTERS,
  streamCount = 68,
  trailLength = 8,
  opacity = 0.38,
  parallax = true,
  className = "",
}: MatrixRain3DProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: "low-power",
      });
    } catch {
      return;
    }

    const glyphs = Array.from(characters || DEFAULT_CHARACTERS);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(background);
    scene.fog = new THREE.FogExp2(background, 0.022);

    const getSize = () => ({
      width: Math.max(1, Math.round(window.innerWidth || root.clientWidth || 1280)),
      height: Math.max(1, Math.round(window.innerHeight || root.clientHeight || 720)),
    });

    const initialSize = getSize();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initialSize.width, initialSize.height, false);

    const camera = new THREE.PerspectiveCamera(
      58,
      initialSize.width / initialSize.height,
      0.1,
      120
    );
    camera.position.set(0, 0, 26);

    const glyphTextures = glyphs.map((ch) => {
      const tile = document.createElement("canvas");
      tile.width = 64;
      tile.height = 64;
      const ctx = tile.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, 64, 64);
        ctx.font = `600 40px ${DEFAULT_FONT_STACK}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(ch, 32, 34);
      }
      const texture = new THREE.CanvasTexture(tile);
      texture.needsUpdate = true;
      return texture;
    });

    const spreadX = 64;
    const spreadY = 38;
    const minZ = -26;
    const maxZ = 14;
    const trailCol = new THREE.Color(trailColor);
    const headCol = new THREE.Color(headColor);
    const materials: THREE.SpriteMaterial[] = [];
    const streams: Stream[] = [];

    for (let s = 0; s < streamCount; s += 1) {
      const x = (Math.random() - 0.5) * spreadX;
      const z = minZ + Math.random() * (maxZ - minZ);
      const headY = (Math.random() - 0.5) * spreadY;
      const speed = 4.2 + Math.random() * 6.5;
      const depthNorm = (z - minZ) / (maxZ - minZ);
      const baseScale = 0.72 + depthNorm * 0.52;
      const sprites: THREE.Sprite[] = [];

      for (let t = 0; t < trailLength; t += 1) {
        const progress = t / Math.max(trailLength - 1, 1);
        const mat = new THREE.SpriteMaterial({
          map: glyphTextures[Math.floor(Math.random() * glyphTextures.length)],
          color: t === 0 ? headCol : trailCol,
          transparent: true,
          opacity: Math.max(0.08, (1 - progress * 0.85) * (0.45 + depthNorm * 0.55)),
          depthWrite: false,
        });
        materials.push(mat);

        const sprite = new THREE.Sprite(mat);
        sprite.position.set(x, headY + t * (1.28 * baseScale), z);
        sprite.scale.set(baseScale, baseScale, 1);
        scene.add(sprite);
        sprites.push(sprite);
      }

      streams.push({
        sprites,
        x,
        z,
        headY,
        speed,
        baseScale,
        swapTimer: Math.random() * 0.35,
      });
    }

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionPreference.matches;
    let rafId: number | null = null;
    let lastTime = performance.now();
    let targetCamX = 0;
    let targetCamY = 0;

    const onPointerMove = (event: PointerEvent) => {
      if (!parallax) return;
      const size = getSize();
      targetCamX = (event.clientX / size.width - 0.5) * 4.5;
      targetCamY = -(event.clientY / size.height - 0.5) * 3.0;
    };

    const onPointerLeave = () => {
      targetCamX = 0;
      targetCamY = 0;
    };

    const onResize = () => {
      const size = getSize();
      camera.aspect = size.width / size.height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(size.width, size.height, false);
      if (reduceMotion) renderer.render(scene, camera);
    };

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      if (document.hidden) {
        lastTime = now;
        return;
      }
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (parallax) {
        camera.position.x += (targetCamX - camera.position.x) * 0.05;
        camera.position.y += (targetCamY - camera.position.y) * 0.05;
      }
      camera.lookAt(0, 0, -4);

      for (let i = 0; i < streams.length; i += 1) {
        const stream = streams[i];
        stream.headY -= stream.speed * dt;
        stream.swapTimer -= dt;

        if (stream.swapTimer <= 0) {
          const idx = Math.floor(Math.random() * stream.sprites.length);
          stream.sprites[idx].material.map =
            glyphTextures[Math.floor(Math.random() * glyphTextures.length)];
          stream.swapTimer = 0.12 + Math.random() * 0.25;
        }

        if (stream.headY < -spreadY * 0.68) {
          stream.headY = spreadY * 0.62 + Math.random() * 8;
          stream.x = (Math.random() - 0.5) * spreadX;
        }

        for (let t = 0; t < stream.sprites.length; t += 1) {
          const sprite = stream.sprites[t];
          sprite.position.x = stream.x;
          sprite.position.y = stream.headY + t * (1.28 * stream.baseScale);
        }
      }

      renderer.render(scene, camera);
    };

    const onMotionChange = () => {
      reduceMotion = motionPreference.matches;
      if (reduceMotion) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        renderer.render(scene, camera);
      } else if (rafId === null) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(animate);
      }
    };

    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("fullscreenchange", onResize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    motionPreference.addEventListener("change", onMotionChange);

    renderer.render(scene, camera);
    if (!reduceMotion) {
      rafId = window.requestAnimationFrame(animate);
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("fullscreenchange", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      motionPreference.removeEventListener("change", onMotionChange);
      materials.forEach((mat) => mat.dispose());
      glyphTextures.forEach((tex) => tex.dispose());
      renderer.dispose();
    };
  }, [background, trailColor, headColor, characters, streamCount, trailLength, parallax]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={`fixed inset-0 w-screen h-screen z-0 overflow-hidden pointer-events-none ${className}`}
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

export default MatrixRain3D;
