"use client";

import * as React from "react";
import { motion } from "motion/react";

import { Face, pop, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface AvatarProps {
  /** Used for the initials and read out loud. */
  name: string;
  /** Falls back to initials when it is missing or does not load. */
  src?: string;
  /** Width in pixels. */
  size?: number;
  /** Adds a dot. */
  state?: "online" | "away" | "busy" | "offline";
  /** Fills a line around the face, 0 to 1. For uploads or a profile that is not finished. */
  progress?: number;
  className?: string;
}

const DOTS = { online: "bg-success", away: "bg-chart-2", busy: "bg-destructive", offline: "bg-[color-mix(in_srgb,var(--fg)_30%,var(--bg))]" } as const;
const WORDS = { online: "here", away: "away", busy: "busy", offline: "not here" } as const;

/** The picture fades in over the initials, so there is never an empty circle. */
export function Avatar({ name, src, size = 40, state, progress, className }: AvatarProps) {
  const spring = useSettle();
  const [ready, setReady] = React.useState<string | null>(null);
  const [broken, setBroken] = React.useState<string | null>(null);
  const dot = Math.max(8, Math.round(size * 0.27));
  const cut = dot / 2 + Math.max(2, size * 0.045);
  const at = `${(size * 0.86).toFixed(1)}px ${(size * 0.86).toFixed(1)}px`;
  return (
    <span data-slot="avatar" role="img" aria-label={state ? `${name}, ${WORDS[state]}` : name} style={{ width: size, height: size }} className={cn("relative inline-block shrink-0 align-middle", className)}>
      {/* The dot sits in a bite taken out of the picture, so it works on any background. */}
      <span className="absolute inset-0 overflow-hidden rounded-full transition-[scale] duration-300 ease-[cubic-bezier(.2,0,0,1)]" style={{ maskImage: state ? `radial-gradient(circle ${cut.toFixed(1)}px at ${at}, #0000 97%, #000)` : undefined, scale: progress === undefined ? 1 : 0.84 }}>
        <Face name={name} className="size-full" />
        {src && broken !== src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" draggable={false} ref={(el) => void (el?.complete && el.naturalWidth && ready !== src && setReady(src))} onLoad={() => setReady(src)} onError={() => setBroken(src)} className={cn("absolute inset-0 size-full object-cover transition-opacity duration-300", ready !== src && "opacity-0")} />
        ) : null}
      </span>
      {progress === undefined ? null : (
        <svg viewBox="0 0 40 40" aria-hidden="true" fill="none" className="absolute inset-0 -rotate-90" strokeWidth="2" strokeLinecap="round">
          <circle cx="20" cy="20" r="19" className="stroke-accent" />
          <motion.circle cx="20" cy="20" r="19" className="stroke-brand" initial={false} animate={{ pathLength: Math.min(1, Math.max(0.001, progress)) }} transition={spring} />
        </svg>
      )}
      {state ? <motion.span key={state} aria-hidden="true" initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={pop} style={{ width: dot, height: dot, left: size * 0.86 - dot / 2, top: size * 0.86 - dot / 2 }} className={cn("absolute rounded-full", DOTS[state])} /> : null}
    </span>
  );
}
