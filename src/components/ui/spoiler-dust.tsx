"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface SpoilerDustProps {
  children: React.ReactNode;
  /** Said to people who cannot see the dust. */
  label?: string;
  className?: string;
}

/** The dust flies away from where you pressed. Press again and it settles back. */
export function SpoilerDust({ children, label = "Hidden. Press to read", className }: SpoilerDustProps) {
  const reduced = useReducedMotion();
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [open, setOpen] = React.useState(false);
  const wind = React.useRef<{ x: number; y: number } | null>(null);

  React.useEffect(() => {
    const el = canvas.current;
    const pen = el?.getContext("2d");
    if (!el || !pen) return;
    const { clientWidth: w, clientHeight: h } = el;
    const dpr = Math.min(2, devicePixelRatio);
    el.width = w * dpr;
    el.height = h * dpr;
    pen.scale(dpr, dpr);
    pen.fillStyle = getComputedStyle(el).color;
    const from = open ? wind.current : null;
    if (open && !from) return;
    const dots = Array.from({ length: Math.min(1400, Math.round((w * h) / 9)) }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, life: Math.random() }));
    if (from)
      for (const d of dots) {
        const [dx, dy] = [d.x - from.x, d.y - from.y];
        const far = Math.hypot(dx, dy) || 1;
        const push = 90 / (far + 24);
        d.vx = (dx / far) * push + d.vx;
        d.vy = (dy / far) * push - 0.3;
      }
    let frame = 0;
    let gone = 0;
    const draw = () => {
      pen.clearRect(0, 0, w, h);
      if (from) gone += 0.03;
      for (const d of dots) {
        d.x += d.vx;
        d.y += d.vy;
        if (!from) {
          d.life += 0.012;
          if (d.x < 0 || d.x > w || d.y < 0 || d.y > h || d.life > 1) {
            d.x = Math.random() * w;
            d.y = Math.random() * h;
            d.life = 0;
          }
        }
        pen.globalAlpha = Math.max(0, from ? 1 - gone : Math.sin(d.life * Math.PI));
        pen.fillRect(d.x, d.y, 1.2, 1.2);
      }
      if (gone < 1 && !reduced) frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [open, reduced]);

  return (
    <button
      type="button"
      data-slot="spoiler-dust"
      aria-expanded={open}
      aria-label={open ? undefined : label}
      onClick={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        wind.current = e.detail ? { x: e.clientX - box.left, y: e.clientY - box.top } : { x: box.width / 2, y: box.height / 2 };
        setOpen(!open);
      }}
      className={cn("relative inline-block cursor-pointer rounded-lg border-0 bg-transparent px-1 py-0 text-left align-baseline [font:inherit] text-inherit outline-none transition-colors focus-visible:bg-brand/12", className)}
    >
      <span aria-hidden={!open} className={cn("transition-[opacity,filter] duration-350", open ? "opacity-100" : "opacity-0 blur-[3px]")}>
        {children}
      </span>
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full text-body" />
    </button>
  );
}
