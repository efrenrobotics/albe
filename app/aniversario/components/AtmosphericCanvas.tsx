"use client";

import { useEffect, useRef } from "react";

export type AtmosphereMood =
  | "obsidian"
  | "envelope"
  | "altitude"
  | "roma"
  | "firenze"
  | "wien"
  | "memories";

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  depth: number;
}

const MOOD_COLORS: Record<
  AtmosphereMood,
  { glow: string; particle: [number, number, number]; fall: boolean }
> = {
  obsidian: { glow: "rgba(212, 175, 55, 0.14)", particle: [232, 197, 110], fall: false },
  envelope: { glow: "rgba(182, 72, 92, 0.18)", particle: [236, 198, 128], fall: false },
  altitude: { glow: "rgba(120, 102, 188, 0.16)", particle: [248, 232, 188], fall: false },
  roma: { glow: "rgba(196, 92, 38, 0.22)", particle: [242, 186, 108], fall: false },
  firenze: { glow: "rgba(223, 141, 126, 0.22)", particle: [255, 224, 168], fall: false },
  wien: { glow: "rgba(74, 112, 178, 0.22)", particle: [244, 241, 232], fall: true },
  memories: { glow: "rgba(212, 175, 55, 0.16)", particle: [246, 224, 164], fall: false },
};

export default function AtmosphericCanvas({
  mood,
  reduced,
}: {
  mood: AtmosphereMood;
  reduced: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const moodRef = useRef<AtmosphereMood>(mood);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = width < 640 ? 44 : 68;
    const particles: Particle[] = Array.from({ length: count }, (_, i) => {
      const depth = 0.35 + ((i * 37) % 100) / 150;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: (0.8 + Math.random() * 2.1) * depth,
        vx: (Math.random() - 0.5) * 0.22 * depth,
        vy: (0.15 + Math.random() * 0.55) * depth,
        alpha: 0.18 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        depth,
      };
    });

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      const cfg = MOOD_COLORS[moodRef.current];
      const grad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.35,
        20,
        width * 0.5,
        height * 0.45,
        Math.max(width, height) * 0.72,
      );
      grad.addColorStop(0, cfg.glow);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    };

    if (reduced) {
      drawStatic();
      window.addEventListener("resize", () => {
        resize();
        drawStatic();
      });
      return;
    }

    let t = 0;
    const tick = () => {
      t += 0.014;
      const cfg = MOOD_COLORS[moodRef.current];
      ctx.clearRect(0, 0, width, height);

      // Ambient drifting skylight glow
      const cx = width * (0.5 + Math.sin(t * 0.22) * 0.06);
      const cy = height * (0.32 + Math.cos(t * 0.18) * 0.04);
      const grad = ctx.createRadialGradient(
        cx,
        cy,
        10,
        cx,
        cy,
        Math.max(width, height) * 0.72,
      );
      grad.addColorStop(0, cfg.glow);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      const [r, g, b] = cfg.particle;
      for (const p of particles) {
        if (cfg.fall) {
          // Soft depth-of-field snow drift for Vienna
          p.x += Math.sin(t * 0.9 + p.phase) * 0.42 * p.depth + 0.18 * p.depth;
          p.y += p.vy * 1.35;
          if (p.y > height + 10) {
            p.y = -10;
            p.x = Math.random() * width;
          }
          if (p.x > width + 10) p.x = -10;
          if (p.x < -10) p.x = width + 10;
        } else {
          // Rising stardust / warm twilight motes
          p.x += p.vx + Math.sin(t * 0.5 + p.phase) * 0.12;
          p.y -= p.vy * 0.34;
          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          if (p.x > width + 10) p.x = -10;
          if (p.x < -10) p.x = width + 10;
        }

        const twinkle = 0.65 + 0.35 * Math.sin(t * 1.6 + p.phase);
        const radius = cfg.fall ? p.r * 1.45 : p.r;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(p.alpha * twinkle).toFixed(3)})`;
        ctx.fill();
      }

      raf = window.requestAnimationFrame(tick);
    };

    window.addEventListener("resize", resize);
    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[1]"
    />
  );
}
