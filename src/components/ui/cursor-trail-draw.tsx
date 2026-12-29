"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface CursorTrailDrawProps {
  /** Any CSS colour. Leave it out for the brand colour. */
  color?: string;
  /** Thickest part of the line, in pixels. */
  width?: number;
  /** How long a piece of line stays, in milliseconds. */
  life?: number;
  /** Draws slow loops by itself until somebody comes. */
  idle?: boolean;
  /** Sits under the line and stays clickable. */
  children?: React.ReactNode;
  className?: string;
}

/** The line follows the pointer and gets thinner with age until nothing is left. */
export function CursorTrailDraw({ color, width = 14, life = 900, idle = true, children, className }: CursorTrailDrawProps) {
  const reduced = useReducedMotion();
  const box = React.useRef<HTMLDivElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const el = box.current;
    const paper = canvas.current;
    const ctx = paper?.getContext("2d");
    if (!el || !paper || !ctx) return;
    let line: { x: number; y: number; t: number; lift?: boolean }[] = [];
    let frame = 0;
    let visible = false;
    let met = !idle || Boolean(reduced);
    let size = { w: 0, h: 0 };
    let ink = "";

    const draw = (now: number) => {
      frame = 0;
      if (!met) {
        const a = now / 900;
        line.push({ x: size.w / 2 + Math.sin(a) * size.w * 0.3, y: size.h / 2 + Math.sin(a * 2) * size.h * 0.24, t: now });
      }
      line = line.filter((p) => now - p.t < life);
      ctx.clearRect(0, 0, size.w, size.h);
      ctx.strokeStyle = ink;
      ctx.lineCap = "round";
      for (let i = 1; i < line.length; i++) {
        const [a, b, c] = [line[i - 2], line[i - 1]!, line[i]!];
        if (c.lift) continue;
        const left = 1 - (now - c.t) / life;
        ctx.lineWidth = Math.max(0.1, width * left * left * (3 - 2 * left));
        ctx.beginPath();
        // Through the middles, so corners come out round.
        if (a && !b.lift) ctx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2);
        else ctx.moveTo(b.x, b.y);
        ctx.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2);
        ctx.stroke();
      }
      if (visible && (line.length || !met)) frame = requestAnimationFrame(draw);
    };
    const wake = () => {
      if (!frame && visible) frame = requestAnimationFrame(draw);
    };
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      size = { w: el.clientWidth, h: el.clientHeight };
      paper.width = size.w * dpr;
      paper.height = size.h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ink = getComputedStyle(paper).color;
      wake();
    };
    const move = (e: PointerEvent) => {
      if (!met) {
        met = true;
        line = [];
      }
      ink = getComputedStyle(paper).color;
      const r = el.getBoundingClientRect();
      const before = line.at(-1);
      const now = performance.now();
      line.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: now, lift: e.type !== "pointermove" || !before || now - before.t > 160 });
      wake();
    };
    const resize = new ResizeObserver(fit);
    const seen = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      wake();
    });
    resize.observe(el);
    seen.observe(el);
    el.addEventListener("pointerenter", move);
    el.addEventListener("pointerdown", move);
    el.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      el.removeEventListener("pointerenter", move);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointermove", move);
    };
  }, [idle, life, reduced, width]);

  return (
    <div ref={box} data-slot="cursor-trail-draw" className={cn("relative h-72 w-full touch-none overflow-hidden rounded-3xl bg-bg text-fg", className)}>
      {children}
      <canvas ref={canvas} aria-hidden="true" style={color ? { color } : undefined} className="pointer-events-none absolute inset-0 size-full text-brand" />
    </div>
  );
}
