"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { still } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface IntegrationsProps {
  title: string;
  text: string;
  /** Your own mark, in the middle. */
  logo: React.ReactNode;
  /** Six or eight work best. */
  apps: { name: string; icon: { path: string; hex: string }; says: string }[];
  className?: string;
}

const W = 560;
const H = 300;

/** Point at an app and its line to you wakes up. */
export function Integrations({ title, text, logo, apps, className }: IntegrationsProps) {
  const reduced = useReducedMotion();
  const [over, setOver] = React.useState<number | null>(null);
  const half = Math.ceil(apps.length / 2);
  const spot = (i: number) => {
    const left = i < half;
    const row = left ? i : i - half;
    const count = left ? half : apps.length - half;
    const y = ((row + 0.5) / count) * H;
    // The outer rows sit a little closer to the middle, like the edge of a circle.
    const lean = Math.abs((row + 0.5) / count - 0.5) * 110;
    return { x: left ? 40 + lean : W - 40 - lean, y };
  };
  return (
    <section data-slot="integrations" className={cn("@container w-full rounded-4xl bg-bg px-6 py-10 text-fg @3xl:px-12 @3xl:py-14", className)}>
      <div className="mx-auto max-w-md text-center">
        <h2 className="m-0 text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-balance @3xl:text-4xl">{title}</h2>
        <p className="mt-4 mb-0 text-base leading-relaxed text-body">{text}</p>
      </div>
      <div className="relative mx-auto mt-8 w-full" style={{ maxWidth: W, aspectRatio: `${W} / ${H}` }} onPointerLeave={() => setOver(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" className="absolute inset-0 size-full">
          {apps.map((app, i) => {
            const { x, y } = spot(i);
            const d = `M${x} ${y}C${(x + W / 2) / 2} ${y} ${(x + W / 2) / 2} ${H / 2} ${W / 2} ${H / 2}`;
            return (
              <g key={app.name}>
                <path d={d} fill="none" stroke="var(--line-strong)" strokeWidth="1.5" />
                <motion.path d={d} fill="none" stroke="var(--brand)" strokeWidth="2.5" strokeLinecap="round" initial={false} animate={{ pathLength: over === i ? 1 : 0, opacity: over === i ? 1 : 0 }} transition={reduced ? still : { duration: 0.35, ease: [0.2, 0, 0, 1] }} />
              </g>
            );
          })}
        </svg>
        <motion.span animate={{ scale: over === null || reduced ? 1 : 1.06 }} transition={{ type: "spring", duration: 0.4, bounce: 0.3 }} className="absolute top-1/2 left-1/2 grid size-[14cqw] max-h-20 max-w-20 -translate-1/2 place-items-center rounded-[26%] bg-fg text-bg shadow-[var(--shadow-tactile-raised)]">
          {logo}
        </motion.span>
        {apps.map((app, i) => {
          const { x, y } = spot(i);
          return (
            <button
              key={app.name}
              type="button"
              aria-label={`${app.name}: ${app.says}`}
              onPointerEnter={() => setOver(i)}
              onFocus={() => setOver(i)}
              onBlur={() => setOver(null)}
              onClick={() => setOver(i)}
              style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` }}
              className={cn("absolute grid size-[11cqw] max-h-14 max-w-14 -translate-1/2 cursor-pointer place-items-center rounded-[28%] border-0 bg-surface p-0 outline-none transition-[scale,box-shadow] duration-200 ease-[cubic-bezier(.2,0,0,1)]", over === i && "scale-110 shadow-[var(--shadow-tactile-raised)]")}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-[46%]", app.icon.hex === "000000" || app.icon.hex === "181717" ? "text-fg" : "")} fill={app.icon.hex === "000000" || app.icon.hex === "181717" ? "currentColor" : `#${app.icon.hex}`}>
                <path d={app.icon.path} />
              </svg>
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="mx-auto mt-6 mb-0 min-h-6 max-w-sm text-center text-sm text-muted-foreground">
        {over === null ? "Point at one to see what it does with your notes." : apps[over]?.says}
      </p>
    </section>
  );
}
