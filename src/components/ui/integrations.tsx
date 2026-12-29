"use client";

import * as React from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

import { still, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface IntegrationsProps {
  title: string;
  text: string;
  /** Your own mark, in the middle. */
  logo: React.ReactNode;
  /** Six or eight work best. `mark` is the logo of the app, `says` what it does with you. */
  apps: { name: string; mark: React.ReactNode; says: string }[];
  className?: string;
}

const W = 640;
const H = 340;
/** Milliseconds for each app, while nobody points at one. */
const STAY = 2600;

/** One app after the other sends you something. Point at one to see what it does. */
export function Integrations({ title, text, logo, apps, className }: IntegrationsProps) {
  const reduced = useReducedMotion();
  const box = React.useRef<HTMLDivElement>(null);
  const seen = useInView(box, { amount: 0.4 });
  const [held, setHeld] = React.useState<number | null>(null);
  const [turn, setTurn] = React.useState(0);
  const over = held ?? turn;
  React.useEffect(() => {
    if (!seen || held !== null) return;
    const timer = setInterval(() => setTurn((i) => (i + 1) % apps.length), STAY);
    return () => clearInterval(timer);
  }, [apps.length, held, seen]);
  const setOver = (i: number | null) => {
    if (i !== null) setTurn(i);
    setHeld(i);
  };
  const half = Math.ceil(apps.length / 2);
  const spot = (i: number) => {
    const left = i < half;
    const row = left ? i : i - half;
    const count = left ? half : apps.length - half;
    const y = ((row + 0.5) / count) * H;
    // The outer rows sit a little closer to the middle, like the edge of a circle.
    const lean = Math.abs((row + 0.5) / count - 0.5) * 130;
    return { x: left ? 44 + lean : W - 44 - lean, y };
  };
  return (
    <section data-slot="integrations" className={cn("@container w-full rounded-4xl bg-bg px-6 py-10 text-fg @3xl:px-12 @3xl:py-14", className)}>
      <div className="mx-auto max-w-md text-center">
        <h2 className="m-0 text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-balance @3xl:text-4xl">{title}</h2>
        <p className="mt-4 mb-0 text-base leading-relaxed text-body">{text}</p>
      </div>
      <div ref={box} className="relative mx-auto mt-10 w-full" style={{ maxWidth: W, aspectRatio: `${W} / ${H}` }} onPointerLeave={() => setOver(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" className="absolute inset-0 size-full">
          {apps.map((app, i) => {
            const { x, y } = spot(i);
            const d = `M${x} ${y}C${(x + W / 2) / 2} ${y} ${(x + W / 2) / 2} ${H / 2} ${W / 2} ${H / 2}`;
            return (
              <g key={app.name}>
                <path d={d} fill="none" stroke="var(--line)" strokeWidth="2" />
                <motion.path d={d} fill="none" stroke="var(--brand)" strokeWidth="2.5" strokeLinecap="round" initial={false} animate={{ pathLength: over === i ? 1 : 0, opacity: over === i ? 1 : 0 }} transition={reduced ? still : { duration: 0.5, ease: [0.3, 0, 0.1, 1] }} />
                {over === i && !reduced ? (
                  <circle r="5" fill="var(--brand)">
                    <animateMotion path={d} dur="1.3s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".4 0 .2 1" />
                  </circle>
                ) : null}
              </g>
            );
          })}
        </svg>
        <motion.span key={over} initial={reduced ? false : { scale: 1 }} animate={{ scale: reduced ? 1 : [1, 1.08, 1] }} transition={{ duration: 0.5, delay: 0.45, ease: [0.3, 0, 0.2, 1] }} className="absolute top-1/2 left-1/2 grid size-[15cqw] max-h-24 max-w-24 -translate-1/2 place-items-center rounded-[26%] bg-fg text-bg shadow-[var(--shadow-tactile-raised)]">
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
              className={cn("absolute grid size-[12.5cqw] max-h-18 max-w-18 -translate-1/2 cursor-pointer place-items-center rounded-[28%] border-0 bg-bg p-0 text-fg shadow-[0_1px_2px_rgb(20_20_50/.1),0_8px_20px_-8px_rgb(20_20_50/.22)] outline-none transition-[scale,box-shadow] duration-300 ease-[cubic-bezier(.3,1.5,.5,1)] focus-visible:bg-accent dark:bg-surface [&_svg]:size-1/2", over === i && "scale-112 shadow-[var(--shadow-tactile-raised)]")}
            >
              {app.mark}
            </button>
          );
        })}
      </div>
      <p className="mx-auto mt-8 mb-0 min-h-6 max-w-sm text-center text-[15px] text-body">
        <Swap id={over}>{apps[over]?.says}</Swap>
      </p>
    </section>
  );
}
