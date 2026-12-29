"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { hue } from "@/components/ui/chart-kit";
import { still } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ActivityRing {
  label: string;
  /** How far you are. */
  value: number;
  goal: number;
  unit: string;
}

export interface ActivityRingsProps {
  /** Up to three, the most important first. */
  rings: ActivityRing[];
  size?: number;
  className?: string;
}

/** Past the goal the ring keeps going and laps itself, so a good day looks like one. */
export function ActivityRings({ rings, size = 176, className }: ActivityRingsProps) {
  const reduced = useReducedMotion();
  const [on, setOn] = React.useState<number | null>(null);
  return (
    <div data-slot="activity-rings" className={cn("flex w-full flex-wrap items-center justify-center gap-x-7 gap-y-5 text-sm text-fg", className)}>
      <svg viewBox="-50 -50 100 100" width={size} height={size} aria-hidden="true" className="-rotate-90 overflow-visible">
        {rings.map((ring, i) => {
          const r = 44 - i * 12.5;
          const share = ring.value / ring.goal;
          const spring = reduced ? still : ({ type: "spring", duration: 1.1, bounce: 0.12, delay: i * 0.08 } as const);
          const dim = on !== null && on !== i;
          return (
            <motion.g key={ring.label} initial={false} animate={{ opacity: dim ? 0.3 : 1 }} transition={{ duration: 0.15 }} stroke={hue(i)} fill="none" strokeWidth="10.500">
              <circle r={r} opacity="0.18" />
              <motion.circle r={r} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: Math.min(1, share) }} transition={spring} />
              {share > 1 ? (
                <>
                  {/* A dark edge under the second lap, so its round end stays readable. */}
                  <motion.circle r={r} stroke="rgb(0 0 0 / 0.3)" strokeLinecap="round" strokeWidth="13" initial={{ pathLength: 0 }} animate={{ pathLength: Math.min(1, share - 1) }} transition={{ ...spring, delay: 0.7 }} style={{ filter: "blur(1.500px)" }} />
                  <motion.circle r={r} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: Math.min(1, share - 1) }} transition={{ ...spring, delay: 0.7 }} />
                </>
              ) : null}
            </motion.g>
          );
        })}
      </svg>
      <dl className="m-0 flex flex-col gap-1">
        {rings.map((ring, i) => (
          <div key={ring.label} onPointerEnter={() => setOn(i)} onPointerLeave={() => setOn(null)} className="rounded-xl px-3 py-1.5 transition-colors hover:bg-accent">
            <dt className="flex items-center gap-2 text-[13px] text-muted-foreground">
              <span className="size-2.5 rounded-full" style={{ background: hue(i) }} />
              {ring.label}
            </dt>
            <dd className="m-0 text-lg leading-tight font-semibold tabular-nums">
              {ring.value}
              <span className="text-sm font-normal text-muted-foreground">
                {" "}
                of {ring.goal} {ring.unit}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
