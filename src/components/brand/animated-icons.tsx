"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

const ICON_SPRING = { type: "spring", stiffness: 420, damping: 24 } as const;

type AnimatedIconProps = {
  size?: number;
  className?: string;
};

/** 1. Spring Spark — expands outward on hover. */
export function SparkIcon({ size = 24, className }: AnimatedIconProps) {
  const rm = useReducedMotion();
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      whileHover={rm ? undefined : { rotate: 45, scale: 1.08 }}
      transition={ICON_SPRING}
    >
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" />
    </motion.svg>
  );
}

/** 2. Layers Icon — separates slightly on hover. */
export function LayersLiftIcon({ size = 24, className }: AnimatedIconProps) {
  const rm = useReducedMotion();
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      initial="rest"
      whileHover={rm ? undefined : "hover"}
    >
      <motion.path
        d="M12 3L3 8l9 5 9-5-9-5Z"
        variants={{ rest: { y: 0 }, hover: { y: -1.8 } }}
        transition={ICON_SPRING}
      />
      <path d="M3 12.5l9 5 9-5" />
      <motion.path
        d="M3 16.5l9 5 9-5"
        variants={{ rest: { y: 0 }, hover: { y: 1.8 } }}
        transition={ICON_SPRING}
      />
    </motion.svg>
  );
}

/** 3. Bolt Icon — quick tactile snap on hover. */
export function BoltSnapIcon({ size = 24, className }: AnimatedIconProps) {
  const rm = useReducedMotion();
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      whileHover={rm ? undefined : { scale: 1.12, y: -1.5 }}
      transition={ICON_SPRING}
    >
      <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8Z" />
    </motion.svg>
  );
}

/** 4. Shield Check Icon — slight pop on hover. */
export function ShieldPulseIcon({ size = 24, className }: AnimatedIconProps) {
  const rm = useReducedMotion();
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      whileHover={rm ? undefined : { scale: 1.08 }}
      transition={ICON_SPRING}
    >
      <path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3Z" />
      <path d="M9 12l2 2 4-4" />
    </motion.svg>
  );
}

/** 5. Dial Icon — rotates indicator needle on hover. */
export function DialTurnIcon({ size = 24, className }: AnimatedIconProps) {
  const rm = useReducedMotion();
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      initial="rest"
      whileHover={rm ? undefined : "hover"}
    >
      <circle cx="12" cy="12" r="8.5" />
      <motion.line
        x1="12"
        y1="12"
        x2="12"
        y2="6.5"
        style={{ transformOrigin: "12px 12px" }}
        variants={{ rest: { rotate: -25 }, hover: { rotate: 55 } }}
        transition={ICON_SPRING}
      />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
    </motion.svg>
  );
}

/** 6. Box Pop Icon — opens lid slightly on hover. */
export function PackagePopIcon({ size = 24, className }: AnimatedIconProps) {
  const rm = useReducedMotion();
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      initial="rest"
      whileHover={rm ? undefined : "hover"}
    >
      <path d="M4 9.5L12 14l8-4.5v8L12 22l-8-4.5v-8Z" />
      <motion.path
        d="M4 9.5L12 5l8 4.5-8 4.5-8-4.5Z"
        variants={{ rest: { y: 0 }, hover: { y: -2.2 } }}
        transition={ICON_SPRING}
      />
      <path d="M12 14v8" />
    </motion.svg>
  );
}
