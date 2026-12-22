"use client";

import * as React from "react";

type Flake = {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  drift: number;
  opacity: number;
};

/**
 * Listens for the "snowstorm" window event and renders a short, non-blocking
 * canvas snow burst. Never stacks concurrent storms or intercepts pointer events.
 */
export function SantaSnow() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const runningRef = React.useRef(false);

  React.useEffect(() => {
    let rafId = 0;

    const startStorm = () => {
      if (runningRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      runningRef.current = true;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const flakes: Flake[] = Array.from({ length: 110 }).map(() => ({
        x: Math.random() * width,
        y: -Math.random() * height * 0.6,
        r: 1.5 + Math.random() * 3.2,
        vy: 1.8 + Math.random() * 2.8,
        vx: (Math.random() - 0.5) * 1.2,
        drift: Math.random() * Math.PI * 2,
        opacity: 0.55 + Math.random() * 0.45,
      }));

      const started = performance.now();
      const duration = 4200;

      const tick = (now: number) => {
        const elapsed = now - started;
        ctx.clearRect(0, 0, width, height);

        const fadeOut =
          elapsed > duration - 1000
            ? Math.max(0, (duration - elapsed) / 1000)
            : 1;

        for (const f of flakes) {
          f.drift += 0.03;
          f.y += f.vy;
          f.x += f.vx + Math.sin(f.drift) * 0.6;
          if (f.y > height + 10) {
            if (elapsed < duration - 1200) {
              f.y = -10;
              f.x = Math.random() * width;
            }
          }

          ctx.globalAlpha = f.opacity * fadeOut;
          ctx.fillStyle = document.documentElement.classList.contains("dark")
            ? "#f8fafc"
            : "#cbd5e1";
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }

        if (elapsed < duration) {
          rafId = requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, width, height);
          runningRef.current = false;
        }
      };

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("snowstorm", startStorm);
    return () => {
      window.removeEventListener("snowstorm", startStorm);
      cancelAnimationFrame(rafId);
      runningRef.current = false;
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
}
