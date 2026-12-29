"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface OrbitLogosProps {
  /** The thing in the middle. */
  center: React.ReactNode;
  /** The first ones go on the inner path, the rest further out. */
  logos: { name: string; mark: React.ReactNode }[];
  /** How many fit on the inner path. */
  inner?: number;
  /** Seconds for one trip around the inside. The outside takes longer. */
  seconds?: number;
  className?: string;
}

/** Two paths turning against each other. Point at it and everything waits for you. */
export function OrbitLogos({ center, logos, inner = 3, seconds = 26, className }: OrbitLogosProps) {
  const paths = [
    { list: logos.slice(0, inner), at: 29, back: false, time: seconds },
    { list: logos.slice(inner), at: 45, back: true, time: seconds * 1.6 },
  ];
  return (
    <div data-slot="orbit-logos" className={cn("group/orbit relative aspect-square w-full max-w-88 overflow-clip [overflow-clip-margin:24px]", className)}>
      <style href="orbit-logos" precedence="low">
        {"@keyframes orbit-logos{from{rotate:0deg}to{rotate:360deg}}"}
      </style>
      <span aria-hidden="true" className="absolute inset-[5%] rounded-full bg-fg/[0.03]" />
      <span aria-hidden="true" className="absolute inset-[21%] rounded-full bg-fg/[0.04]" />
      {paths.map(({ list, at, back, time }) => {
        const turn = (reverse: boolean) => ({ animation: `orbit-logos ${time}s linear infinite ${reverse ? "reverse" : "normal"}` });
        const still = "group-hover/orbit:[animation-play-state:paused]! motion-reduce:animate-none!";
        return (
          <ul key={at} style={turn(back)} className={cn("absolute inset-0 m-0 list-none p-0", still)}>
            {list.map((logo, i) => {
              const angle = (i / list.length) * Math.PI * 2 + (back ? 0.5 : -0.6);
              return (
                <li key={logo.name} style={{ left: `${(50 + Math.cos(angle) * at).toFixed(3)}%`, top: `${(50 + Math.sin(angle) * at).toFixed(3)}%` }} className="absolute -translate-1/2">
                  {/* Turns the other way at the same speed, so every logo stays upright. */}
                  <span style={turn(!back)} title={logo.name} className={cn("grid size-12 place-items-center rounded-2xl bg-bg text-fg shadow-[var(--shadow-tactile-surface)] [&_svg]:size-5.5", still)}>
                    <span className="sr-only">{logo.name}</span>
                    {logo.mark}
                  </span>
                </li>
              );
            })}
          </ul>
        );
      })}
      <span className="absolute top-1/2 left-1/2 grid -translate-1/2 place-items-center">{center}</span>
    </div>
  );
}
