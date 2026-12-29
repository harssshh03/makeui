"use client";

import { cn } from "@/lib/utils";

export interface DotMatrixLoaderProps {
  /** How the light moves over the dots. */
  pattern?: "wave" | "spiral" | "rain" | "ring" | "blink";
  /** Dots on each side. */
  dots?: number;
  /** Size of a dot in pixels. */
  size?: number;
  /** Read out to screen readers. */
  label?: string;
  className?: string;
}

function order(pattern: NonNullable<DotMatrixLoaderProps["pattern"]>, x: number, y: number, n: number) {
  const mid = (n - 1) / 2;
  if (pattern === "wave") return (x + y) / (2 * n - 2);
  if (pattern === "ring") return Math.hypot(x - mid, y - mid) / Math.hypot(mid, mid);
  if (pattern === "rain") return (((y / n + ((x * 7) % 5) / 5) % 1) + 1) % 1;
  if (pattern === "blink") return ((x * 13 + y * 7 + x * y * 3) % 11) / 11;
  // Walk around the edge first, then inward.
  const r = Math.min(x, y, n - 1 - x, n - 1 - y);
  const side = n - 1 - 2 * r;
  const before = Array.from({ length: r }, (_, i) => Math.max(1, 4 * (n - 1 - 2 * i))).reduce((a, b) => a + b, 0);
  const along = y === r ? x - r : x === n - 1 - r ? side + y - r : y === n - 1 - r ? 2 * side + (n - 1 - r - x) : 3 * side + (n - 1 - r - y);
  return (before + along) / (n * n);
}

/** Only opacity and size move, so it stays smooth on a busy page. */
export function DotMatrixLoader({ pattern = "wave", dots = 5, size = 5, label = "Loading", className }: DotMatrixLoaderProps) {
  return (
    <span role="status" data-slot="dot-matrix-loader" className={cn("inline-grid text-fg", className)} style={{ gridTemplateColumns: `repeat(${dots}, ${size}px)`, gap: Math.max(2, size * 0.7) }}>
      <style href="dot-matrix" precedence="low">
        {"@keyframes dot-matrix{0%,55%,100%{opacity:.14;scale:.8}20%{opacity:1;scale:1.08}}"}
      </style>
      <span className="sr-only">{label}</span>
      {Array.from({ length: dots * dots }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="animate-[dot-matrix_1.5s_ease-in-out_infinite] rounded-full bg-current motion-reduce:animate-pulse"
          style={{ width: size, height: size, opacity: 0.14, animationDelay: `${(order(pattern, i % dots, Math.floor(i / dots), dots) * 1.5 - 1.5).toFixed(2)}s` }}
        />
      ))}
    </span>
  );
}
