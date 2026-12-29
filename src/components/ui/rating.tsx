"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

const STAR =
  "M12 2.6l2.9 5.9 6.5.95-4.7 4.58 1.1 6.47L12 17.45 6.2 20.5l1.1-6.47L2.6 9.45l6.5-.95L12 2.6z";

export interface RatingProps {
  value: number;
  onValueChange?: (value: number) => void;
  max?: number;
  /** Accessible name for the group. */
  label?: string;
  size?: number;
  /** Show a score, fractions included, without letting people change it. */
  readOnly?: boolean;
  className?: string;
}

/** Star rating. Stars fill in a quick wave up to the one you point at. */
export function Rating({
  value,
  onValueChange,
  max = 5,
  label = "Rating",
  size = 22,
  readOnly = false,
  className,
}: RatingProps) {
  const reduced = useReducedMotion();
  const name = React.useId();
  const [hover, setHover] = React.useState<number | null>(null);
  const shown = hover ?? value;
  const stars = Array.from({ length: max }, (_, i) => i + 1);

  const star = (n: number) => {
    const fill = Math.max(0, Math.min(1, shown - (n - 1)));
    return (
      <motion.svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        initial={false}
        animate={{ scale: hover === n ? 1.18 : 1 }}
        whileTap={reduced || readOnly ? undefined : { scale: 0.85 }}
        transition={{ type: "spring", stiffness: 520, damping: 18 }}
        className="block overflow-visible"
      >
        <path d={STAR} className="fill-line-strong" />
        <path
          d={STAR}
          className="fill-amber-400 transition-[clip-path] duration-200 motion-reduce:transition-none"
          style={{
            clipPath: `inset(-10% ${100 - fill * 100}% -10% 0)`,
            transitionDelay: readOnly ? "0ms" : `${(n - 1) * 25}ms`,
          }}
        />
      </motion.svg>
    );
  };

  if (readOnly) {
    return (
      <span
        role="img"
        aria-label={`${label}: ${value} out of ${max}`}
        className={cn("inline-flex gap-0.5", className)}
      >
        {stars.map((n) => (
          <span key={n}>{star(n)}</span>
        ))}
      </span>
    );
  }

  return (
    <fieldset
      data-slot="rating"
      onPointerLeave={() => setHover(null)}
      className={cn("m-0 inline-flex min-w-0 border-0 p-0", className)}
    >
      <legend className="sr-only">{label}</legend>
      {stars.map((n) => (
        <label
          key={n}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") setHover(n);
          }}
          className="cursor-pointer rounded-md p-1 has-[:focus-visible]:shadow-[var(--focus-ring)]"
        >
          <input
            type="radio"
            name={name}
            value={n}
            checked={value === n}
            onChange={() => onValueChange?.(n)}
            className="sr-only"
          />
          <span className="sr-only">
            {n} {n === 1 ? "star" : "stars"}
          </span>
          {star(n)}
        </label>
      ))}
    </fieldset>
  );
}
