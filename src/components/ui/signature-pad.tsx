"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { Btn } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface SignaturePadProps {
  /** Runs after each stroke, with the drawing as SVG path data. Empty when cleared. */
  onChange?: (paths: string[]) => void;
  /** Who is signing. */
  name?: string;
  className?: string;
}

type Dot = { x: number; y: number; w: number };

/** Fast strokes run thin and slow ones thick, like a real pen. */
function ink(dots: Dot[]) {
  if (dots.length < 2) {
    const d = dots[0];
    return d ? `M${d.x - 1.6} ${d.y}a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0Z` : "";
  }
  const left: string[] = [];
  const right: string[] = [];
  dots.forEach((dot, i) => {
    const a = dots[Math.max(0, i - 1)]!;
    const b = dots[Math.min(dots.length - 1, i + 1)]!;
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const nx = (-(b.y - a.y) / len) * dot.w;
    const ny = ((b.x - a.x) / len) * dot.w;
    left.push(`${(dot.x + nx).toFixed(1)} ${(dot.y + ny).toFixed(1)}`);
    right.unshift(`${(dot.x - nx).toFixed(1)} ${(dot.y - ny).toFixed(1)}`);
  });
  return `M${left.join("L")}L${right.join("L")}Z`;
}

export function SignaturePad({ onChange, name, className }: SignaturePadProps) {
  const [strokes, setStrokes] = React.useState<Dot[][]>([]);
  const live = React.useRef(false);
  const time = React.useRef(0);
  const paths = strokes.map(ink);

  const add = (e: React.PointerEvent<SVGSVGElement>, first: boolean) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 400;
    const y = ((e.clientY - box.top) / box.height) * 160;
    const now = e.timeStamp;
    setStrokes((all) => {
      if (first) return [...all, [{ x, y, w: 1.1 }]];
      const stroke = all.at(-1) ?? [];
      const last = stroke.at(-1);
      if (!last) return all;
      const far = Math.hypot(x - last.x, y - last.y);
      if (far < 1.6) return all;
      const speed = far / Math.max(1, now - time.current);
      time.current = now;
      const goal = Math.max(0.55, 2.3 - speed * 1.1);
      return [...all.slice(0, -1), [...stroke, { x: last.x + (x - last.x) * 0.75, y: last.y + (y - last.y) * 0.75, w: last.w + (goal - last.w) * 0.25 }]];
    });
  };
  const end = () => {
    if (!live.current) return;
    live.current = false;
    onChange?.(paths);
  };
  const change = (next: Dot[][]) => {
    setStrokes(next);
    onChange?.(next.map(ink));
  };

  return (
    <div data-slot="signature-pad" className={cn("w-full text-sm text-fg", className)}>
      <div className="relative overflow-hidden rounded-2xl bg-surface">
        <svg
          viewBox="0 0 400 160"
          role="img"
          aria-label={strokes.length ? "Your signature" : "Empty signature field"}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            live.current = true;
            time.current = e.timeStamp;
            add(e, true);
          }}
          onPointerMove={(e) => live.current && add(e, false)}
          onPointerUp={end}
          onPointerCancel={end}
          className="block w-full cursor-crosshair touch-none"
        >
          <path d="M28 122H372" stroke="var(--line-strong)" strokeWidth="1" />
          <path d="M28 104l8 8m0 -8l-8 8" stroke="var(--muted)" strokeWidth="1.5" strokeLinecap="round" />
          {paths.map((d, i) => (
            <path key={i} d={d} fill="var(--fg)" stroke="var(--fg)" strokeWidth="0.7" strokeLinejoin="round" />
          ))}
        </svg>
        <AnimatePresence>
          {strokes.length === 0 ? (
            <motion.span exit={{ opacity: 0 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pointer-events-none absolute inset-0 grid place-items-center text-muted-foreground">
              Sign here
            </motion.span>
          ) : null}
        </AnimatePresence>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span className="flex-1 truncate text-left text-muted-foreground">{name}</span>
        <Btn tone="quiet" disabled={!strokes.length} onClick={() => change(strokes.slice(0, -1))}>
          Undo
        </Btn>
        <Btn disabled={!strokes.length} onClick={() => change([])}>
          Clear
        </Btn>
      </div>
    </div>
  );
}
