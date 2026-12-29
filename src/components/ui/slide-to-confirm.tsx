"use client";

import * as React from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { CaretDoubleRightIcon, CheckIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

export interface SlideToConfirmProps {
  /** Text in the track, e.g. "Slide to pay". Also the accessible name. */
  label: string;
  confirmedLabel?: string;
  onConfirm?: () => void;
  /** Control the confirmed state, for example to reset after an undo. */
  confirmed?: boolean;
  onConfirmedChange?: (confirmed: boolean) => void;
  disabled?: boolean;
  className?: string;
}

const KNOB = 40;
const PAD = 4;

/** For actions you should not do by accident. Drag the knob across, or press Enter. */
export function SlideToConfirm({
  label,
  confirmedLabel = "Confirmed",
  onConfirm,
  confirmed: controlled,
  onConfirmedChange,
  disabled = false,
  className,
}: SlideToConfirmProps) {
  const reduced = useReducedMotion();
  const track = React.useRef<HTMLDivElement>(null);
  const dragged = React.useRef(false);
  const [internal, setInternal] = React.useState(false);
  const [travel, setTravel] = React.useState(200);
  const confirmed = controlled ?? internal;
  const x = useMotionValue(0);
  const fill = useTransform(x, (v) => v + KNOB + PAD * 2);
  const fillOpacity = useTransform(x, [0, 14], [0, 1]);
  const textOpacity = useTransform(x, [0, travel * 0.55], [1, 0]);

  React.useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => setTravel(Math.max(0, el.clientWidth - KNOB - PAD * 2));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    const controls = animate(
      x,
      confirmed ? travel : 0,
      reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 },
    );
    return () => controls.stop();
  }, [confirmed, travel, reduced, x]);

  const confirm = () => {
    if (confirmed || disabled) return;
    setInternal(true);
    onConfirmedChange?.(true);
    onConfirm?.();
  };

  return (
    <div
      ref={track}
      data-slot="slide-to-confirm"
      data-confirmed={confirmed || undefined}
      className={cn(
        "relative h-12 w-full min-w-44 overflow-hidden rounded-xl bg-accent select-none",
        disabled && "opacity-50",
        className,
      )}
    >
      <motion.span
        aria-hidden="true"
        style={{ width: fill, opacity: fillOpacity }}
        className={cn(
          "absolute inset-y-0 left-0 rounded-xl transition-colors duration-200",
          confirmed ? "bg-emerald-700" : "bg-neutral-800 dark:bg-neutral-600",
        )}
      />
      <motion.span
        aria-hidden="true"
        style={{ opacity: confirmed ? 0 : textOpacity }}
        className="absolute inset-y-0 right-3 left-12 grid place-items-center text-sm font-medium text-body"
      >
        {label}
      </motion.span>
      <span
        role="status"
        className={cn(
          "absolute inset-y-0 right-12 left-3 grid place-items-center text-sm font-semibold text-white transition-opacity duration-200",
          confirmed ? "opacity-100" : "opacity-0",
        )}
      >
        {confirmed ? confirmedLabel : ""}
      </span>
      <motion.button
        type="button"
        aria-label={confirmed ? confirmedLabel : label}
        aria-disabled={confirmed || undefined}
        disabled={disabled}
        drag={disabled || confirmed ? false : "x"}
        dragConstraints={{ left: 0, right: travel }}
        dragElastic={0.02}
        dragMomentum={false}
        onPointerDown={() => {
          dragged.current = false;
        }}
        onDragStart={() => {
          dragged.current = true;
        }}
        onDragEnd={() => {
          if (x.get() > travel * 0.85) confirm();
          else
            animate(
              x,
              0,
              reduced ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 26 },
            );
        }}
        onClick={(event) => {
          // Keyboard and screen readers confirm with a click that has no pointer behind it.
          if (event.detail === 0 && !dragged.current) confirm();
          else if (!dragged.current && !confirmed && !reduced)
            void animate(x, [0, 18, 0], { duration: 0.45, ease: "easeOut" });
        }}
        whileTap={confirmed || reduced ? undefined : { scale: 0.95 }}
        style={{ x, width: KNOB, height: KNOB, left: PAD, top: PAD }}
        className={cn(
          "absolute grid touch-none place-items-center rounded-lg border-0 bg-white text-neutral-900 shadow-[0_1px_3px_rgb(0_0_0/0.14)] outline-none focus-visible:shadow-[var(--focus-ring)]",
          confirmed ? "cursor-default" : "cursor-grab active:cursor-grabbing",
        )}
      >
        {confirmed ? (
          <CheckIcon weight="bold" className="size-4.5 text-emerald-700" aria-hidden="true" />
        ) : (
          <CaretDoubleRightIcon weight="bold" className="size-4.5" aria-hidden="true" />
        )}
      </motion.button>
    </div>
  );
}
