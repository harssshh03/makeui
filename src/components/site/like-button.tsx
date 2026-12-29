"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

const HEART =
  "M12 20.3 4.7 13.2a4.9 4.9 0 0 1 0-7 4.95 4.95 0 0 1 7 0l.3.35.3-.35a4.95 4.95 0 0 1 7 0 4.9 4.9 0 0 1 0 7L12 20.3Z";
const BITS = ["#f43f5e", "#fb923c", "#facc15", "#34d399", "#38bdf8", "#e879f9"];

export interface LikeButtonProps
  extends Omit<React.ComponentProps<"button">, "onChange" | "children"> {
  liked: boolean;
  onLikedChange: (liked: boolean) => void;
  /** Accessible name, such as "Like this photo". */
  label: string;
  /** Visible text or a count beside the heart. */
  children?: React.ReactNode;
}

/** Heart that fills from the bottom and throws a little confetti. */
export function LikeButton({
  liked,
  onLikedChange,
  label,
  children,
  className,
  onClick,
  ...props
}: LikeButtonProps) {
  const reduced = useReducedMotion();
  const clip = React.useId();
  const [burst, setBurst] = React.useState(0);

  return (
    <button
      type="button"
      data-slot="like-button"
      aria-pressed={liked}
      aria-label={label}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        if (!liked && !reduced) setBurst((n) => n + 1);
        onLikedChange(!liked);
      }}
      className={cn(
        "relative inline-flex h-9 min-w-9 cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-transparent px-2.5 text-sm font-medium text-body outline-none transition-[background-color,color] select-none hover:bg-accent hover:text-fg focus-visible:shadow-[var(--focus-ring)]",
        className,
      )}
      {...props}
    >
      <span className="relative grid size-[1.125rem] place-items-center">
        <motion.svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          initial={false}
          animate={reduced ? undefined : { scale: liked ? [1, 0.7, 1.25, 1] : 1, rotate: liked ? [0, -10, 6, 0] : 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="size-full overflow-visible"
        >
          <clipPath id={clip}>
            <motion.rect
              x="0"
              width="24"
              height="24"
              initial={false}
              animate={{ y: liked ? 0 : 24 }}
              transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 22 }}
            />
          </clipPath>
          <path d={HEART} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <path d={HEART} clipPath={`url(#${clip})`} className="fill-rose-500 stroke-rose-500" strokeWidth="1.9" strokeLinejoin="round" />
        </motion.svg>
        <AnimatePresence>
          {burst > 0 && liked ? (
            <span key={burst} aria-hidden="true" className="pointer-events-none absolute inset-0">
              {BITS.map((color, i) => {
                const angle = (i / BITS.length) * Math.PI * 2 - Math.PI / 2;
                return (
                  <motion.span
                    key={color}
                    initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                    animate={{ x: Math.cos(angle) * 20, y: Math.sin(angle) * 20, scale: [0.4, 1, 0], opacity: 1 }}
                    transition={{ duration: 0.55, ease: [0.2, 0.8, 0.3, 1] }}
                    className="absolute top-1/2 left-1/2 -mt-[2.5px] -ml-[2.5px] size-[5px] rounded-full"
                    style={{ background: color }}
                  />
                );
              })}
            </span>
          ) : null}
        </AnimatePresence>
      </span>
      {children}
    </button>
  );
}
