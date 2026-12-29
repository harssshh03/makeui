"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

const POINTS = 34;
const INKS = ["#ffb199", "#f29ac0", "#a98bf0", "#6c70f1", "#4fb3c8"];

/** Mixes the inks along the ribbon, from tail (0) to head (1). */
function ink(t: number) {
  const at = t * (INKS.length - 1);
  const i = Math.min(INKS.length - 2, Math.floor(at));
  const part = (hex: string, n: number) => parseInt(hex.slice(1 + n * 2, 3 + n * 2), 16);
  const mix = [0, 1, 2].map((n) =>
    Math.round(part(INKS[i]!, n) + (part(INKS[i + 1]!, n) - part(INKS[i]!, n)) * (at - i)),
  );
  return `rgb(${mix.join(" ")})`;
}

/**
 * The muse: a silk ribbon that drifts by itself and comes along when you move.
 * It listens to its parent, so put it inside a positioned box.
 */
export function Muse({ className }: { className?: string }) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  React.useEffect(() => {
    const canvas = ref.current;
    const box = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !box || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let [w, h] = [0, 0];
    let pointer: { x: number; y: number; at: number } | null = null;
    let frame = 0;
    let seen = true;

    /** Where it wanders when nobody is around: a slow figure of eight around the middle. */
    const drift = (now: number) => {
      const t = now / 2600;
      return { x: w / 2 + Math.sin(t) * Math.min(w * 0.36, 430), y: h * 0.36 + Math.sin(t * 2) * h * 0.13 };
    };
    const fit = () => {
      [w, h] = [canvas.clientWidth, canvas.clientHeight];
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    };
    fit();
    const start = drift(0);
    const chain = Array.from({ length: POINTS }, () => ({ ...start }));

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = "round";
      for (let i = chain.length - 1; i > 0; i--) {
        const [a, b] = [chain[i]!, chain[i - 1]!];
        const t = 1 - i / (chain.length - 1);
        ctx.strokeStyle = ink(t);
        ctx.lineWidth = 1 + Math.sin(Math.min(1, t * 1.02) * Math.PI * 0.62) * 15;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    };

    if (reduced) {
      // Holds still: one quiet stroke.
      chain.forEach((p, i) => Object.assign(p, drift(5200 - i * 90)));
      draw();
      return;
    }

    let before = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - before) / 1000);
      before = now;
      const near = pointer && now - pointer.at < 2200;
      const goal = near ? pointer! : drift(now);
      const pull = 1 - Math.exp(-dt * (near ? 13 : 3.2));
      chain[0]!.x += (goal.x - chain[0]!.x) * pull;
      chain[0]!.y += (goal.y - chain[0]!.y) * pull;
      const follow = 1 - Math.exp(-dt * 34);
      for (let i = 1; i < chain.length; i++) {
        chain[i]!.x += (chain[i - 1]!.x - chain[i]!.x) * follow;
        chain[i]!.y += (chain[i - 1]!.y - chain[i]!.y) * follow;
      }
      draw();
      frame = seen ? requestAnimationFrame(step) : 0;
    };
    frame = requestAnimationFrame(step);

    const move = (e: PointerEvent) => {
      const at = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - at.left, y: e.clientY - at.top, at: performance.now() };
    };
    const size = new ResizeObserver(fit);
    size.observe(canvas);
    const watch = new IntersectionObserver(([entry]) => {
      seen = Boolean(entry?.isIntersecting);
      if (seen && !frame) {
        before = performance.now();
        frame = requestAnimationFrame(step);
      }
    });
    watch.observe(canvas);
    box.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      watch.disconnect();
      box.removeEventListener("pointermove", move);
    };
  }, [reduced]);

  return (
    <canvas ref={ref} aria-hidden="true" className={cn("pointer-events-none absolute inset-0 size-full", className)} />
  );
}
