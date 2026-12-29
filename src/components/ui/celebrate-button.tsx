"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { still } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface CelebrateButtonProps {
  on: boolean;
  onChange: (on: boolean) => void;
  /** What a press means, for screen readers. */
  label: string;
  /** Beside the heart, like a count. */
  children?: React.ReactNode;
  /** Colours of the confetti. */
  colors?: string[];
  className?: string;
}

const HEART = "M12 20.3C6.9 16.6 3 13.2 3 8.9 3 6.2 5.1 4 7.7 4c1.7 0 3.3.9 4.3 2.4C13 4.9 14.6 4 16.3 4 18.9 4 21 6.2 21 8.9c0 4.3-3.9 7.7-9 11.4Z";

/** Fills from the bottom, jumps, and throws a few bits of paper. Taking it back stays quiet. */
export function CelebrateButton({
  on,
  onChange,
  label,
  children,
  colors = ["#ff5d7d", "#ffb52e", "#6c70f1", "#19b98a"],
  className,
}: CelebrateButtonProps) {
  const reduced = useReducedMotion();
  const clip = React.useId();
  const [party, setParty] = React.useState(0);
  return (
    <button
      type="button"
      data-slot="celebrate-button"
      aria-pressed={on}
      aria-label={label}
      onClick={() => {
        if (!on) setParty((n) => n + 1);
        onChange(!on);
      }}
      className={cn(
        "group/party relative inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-full border-0 bg-bg pr-5 pl-4 text-[15px] font-medium text-fg tabular-nums shadow-[var(--shadow-tactile-surface)] outline-none transition-[scale] duration-150 active:scale-95 motion-reduce:active:scale-100 focus-visible:shadow-[var(--focus-ring)]",
        className,
      )}
    >
      <span className="relative grid size-6 place-items-center">
        <motion.svg
          key={party}
          viewBox="0 0 24 24"
          aria-hidden="true"
          initial={party && !reduced ? { scale: 0.7 } : false}
          animate={{ scale: 1 }}
          transition={{ type: "spring", duration: 0.6, bounce: 0.6 }}
          className="size-6 overflow-visible"
        >
          <clipPath id={clip}>
            <path d={HEART} />
          </clipPath>
          <path d={HEART} fill="none" strokeWidth="1.9" strokeLinejoin="round" className={cn("transition-[stroke] duration-200", on ? "stroke-[#ff4d70]" : "stroke-current")} />
          {/* The clip sits on the group, so it stays put while the colour rises inside it. */}
          <g clipPath={`url(#${clip})`}>
            <motion.rect
              x="0"
              width="24"
              height="24"
              initial={false}
              animate={{ y: on ? 0 : 24 }}
              transition={reduced ? still : { duration: 0.32, ease: [0.2, 0, 0, 1] }}
              fill="#ff4d70"
            />
          </g>
        </motion.svg>
        {party && on && !reduced
          ? Array.from({ length: 14 }, (_, i) => {
              const angle = (i / 14) * Math.PI * 2 + (i % 3) * 0.2;
              const far = 26 + ((i * 37) % 22);
              return (
                <motion.span
                  key={`${party}-${i}`}
                  aria-hidden="true"
                  initial={{ x: 0, y: 0, scale: 0.2, opacity: 1, rotate: 0 }}
                  animate={{ x: Math.cos(angle) * far, y: [0, Math.sin(angle) * far - 8, Math.sin(angle) * far + 16], scale: [0.2, 1, 0.8], opacity: [1, 1, 0], rotate: (i % 2 ? 1 : -1) * 220 }}
                  transition={{ duration: 0.9, ease: "easeOut", times: [0, 0.45, 1] }}
                  style={{ backgroundColor: colors[i % colors.length] }}
                  className={cn("pointer-events-none absolute", i % 2 ? "size-1.5 rounded-full" : "h-2 w-1 rounded-[1px]")}
                />
              );
            })
          : null}
      </span>
      {children}
    </button>
  );
}
