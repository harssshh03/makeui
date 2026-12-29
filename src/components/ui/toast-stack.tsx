"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { XIcon } from "@phosphor-icons/react";

import { Btn, still } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface StackedToast {
  id: string;
  title: string;
  note?: string;
  icon?: React.ReactNode;
}

export interface ToastStackProps {
  /** Newest last. */
  toasts: StackedToast[];
  /** Runs when one is thrown away or closed. */
  onRemove: (id: string) => void;
  /** Most to show in the pile. */
  max?: number;
  className?: string;
}

const HEIGHT = 68;

/** The newest is on top. Point at the pile to read them all, or throw one sideways. */
export function ToastStack({ toasts, onRemove, max = 3, className }: ToastStackProps) {
  const reduced = useReducedMotion();
  const spring = reduced ? still : ({ type: "spring", duration: 0.45, bounce: 0.12 } as const);
  const [open, setOpen] = React.useState(false);
  const fan = open && toasts.length > 1;
  const pile = [...toasts].reverse();
  const shown = fan ? pile : pile.slice(0, max);
  const height = fan ? shown.length * (HEIGHT + 8) - 8 : shown.length ? HEIGHT + (shown.length - 1) * 11 : 0;
  return (
    <motion.ol
      aria-label="Messages"
      aria-live="polite"
      data-slot="toast-stack"
      initial={false}
      animate={{ height }}
      transition={spring}
      onPointerEnter={() => setOpen(true)}
      onPointerLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
      className={cn("relative m-0 w-full max-w-80 list-none p-0 text-left text-sm text-fg", className)}
    >
      <AnimatePresence initial={false}>
        {shown.map((toast, i) => (
          <motion.li
            key={toast.id}
            drag={i === 0 || fan ? "x" : false}
            dragSnapToOrigin
            dragElastic={0.7}
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) => Math.abs(info.offset.x + info.velocity.x * 0.2) > 110 && onRemove(toast.id)}
            initial={{ opacity: 0, y: reduced ? 0 : 60, scale: 0.94 }}
            animate={{ opacity: 1, y: fan ? -i * (HEIGHT + 8) : -i * 11, scale: fan ? 1 : 1 - i * 0.05 }}
            exit={{ opacity: 0, x: reduced ? 0 : 80, transition: { duration: 0.18 } }}
            transition={spring}
            style={{ height: HEIGHT, zIndex: 50 - i, transformOrigin: "50% 100%" }}
            className="group absolute inset-x-0 bottom-0 flex touch-pan-y items-center gap-3 rounded-[20px] bg-bg pr-3 pl-4 shadow-[var(--shadow-tactile-raised)]"
          >
            <span className={cn("flex min-w-0 flex-1 items-center gap-3 transition-opacity duration-200", !fan && i > 0 && "opacity-0")}>
              {toast.icon}
              <span className="flex min-w-0 flex-col leading-snug">
                <span className="truncate font-medium">{toast.title}</span>
                {toast.note ? <span className="truncate text-[13px] text-muted-foreground">{toast.note}</span> : null}
              </span>
            </span>
            <Btn size="icon" tone="quiet" aria-label={`Close ${toast.title}`} onClick={() => onRemove(toast.id)} className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100">
              <XIcon weight="bold" className="size-3.5" />
            </Btn>
          </motion.li>
        ))}
      </AnimatePresence>
    </motion.ol>
  );
}
