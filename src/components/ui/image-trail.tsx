"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface ImageTrailProps {
  /** They come up in this order, then again from the start. */
  images: string[];
  /** Pixels the pointer travels before the next one falls. */
  gap?: number;
  /** How long one stays, in milliseconds. */
  life?: number;
  /** Width of a picture in pixels. */
  size?: number;
  children?: React.ReactNode;
  className?: string;
}

/** Every few steps the pointer drops a picture. Three lie there from the start, so it never looks empty. */
export function ImageTrail({ images, gap = 64, life = 750, size = 116, children, className }: ImageTrailProps) {
  const reduced = useReducedMotion();
  const [drops, setDrops] = React.useState<{ n: number; x: number; y: number; turn: number }[]>([]);
  const [met, setMet] = React.useState(false);
  const count = React.useRef(0);
  const last = React.useRef<{ x: number; y: number } | null>(null);
  const timers = React.useRef(new Set<ReturnType<typeof setTimeout>>());
  React.useEffect(() => {
    const all = timers.current;
    return () => all.forEach(clearTimeout);
  }, []);
  const look = (src: string) => ({ width: size, height: size * 1.25, marginLeft: -size / 2, marginTop: -size * 0.625, backgroundImage: `url(${src})` });
  const picture = "pointer-events-none absolute rounded-2xl bg-accent bg-cover bg-center shadow-[var(--shadow-tactile-raised)]";
  return (
    <div
      data-slot="image-trail"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const [x, y] = [e.clientX - r.left, e.clientY - r.top];
        setMet(true);
        const before = last.current;
        if (before && Math.hypot(x - before.x, y - before.y) < gap) return;
        last.current = { x, y };
        const n = count.current++;
        // It leans the way the pointer was going.
        const turn = before ? Math.max(-14, Math.min(14, (x - before.x) / 6)) : -6;
        setDrops((all) => [...all.slice(-9), { n, x, y, turn }]);
        const timer = setTimeout(() => {
          timers.current.delete(timer);
          setDrops((all) => all.filter((d) => d.n !== n));
        }, life);
        timers.current.add(timer);
      }}
      onPointerLeave={() => (last.current = null)}
      className={cn("relative grid h-80 w-full touch-none place-items-center overflow-hidden rounded-3xl bg-bg text-fg select-none", className)}
    >
      <AnimatePresence>
        {met
          ? null
          : [-1, 1, 0].map((i, n) => (
              <motion.span
                key={i}
                aria-hidden="true"
                exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.25, delay: n * 0.04 } }}
                style={{ ...look(images[n % images.length]!), left: `calc(50% + ${i * size * 0.7}px)`, top: "44%", rotate: i * 9, y: Math.abs(i) * 12 }}
                className={picture}
              />
            ))}
      </AnimatePresence>
      <AnimatePresence>
        {drops.map((d) => (
          <motion.span
            key={d.n}
            aria-hidden="true"
            initial={{ opacity: 0, scale: reduced ? 1 : 0.55, rotate: 0 }}
            animate={{ opacity: 1, scale: 1, rotate: reduced ? 0 : d.turn }}
            exit={{ opacity: 0, scale: reduced ? 1 : 0.7, y: reduced ? 0 : 40, transition: { duration: 0.35, ease: [0.4, 0, 1, 1] } }}
            transition={{ type: "spring", duration: 0.4, bounce: 0.3 }}
            style={{ ...look(images[d.n % images.length]!), left: d.x, top: d.y }}
            className={picture}
          />
        ))}
      </AnimatePresence>
      <div className="pointer-events-none relative z-10 self-end pb-5">{children}</div>
    </div>
  );
}
