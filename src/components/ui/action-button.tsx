"use client";

import * as React from "react";
import { motion } from "motion/react";
import { CheckIcon, WarningCircleIcon } from "@phosphor-icons/react";

import { Spin, Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ActionButtonProps extends Omit<React.ComponentProps<"button">, "onClick"> {
  /** Does the work. The button follows the promise. */
  onAction: () => Promise<unknown>;
  /** Words while it runs. */
  busy?: string;
  /** Words when it worked. */
  done?: string;
  /** Words when it did not. The next press tries again. */
  failed?: string;
  icon?: React.ReactNode;
}

/** Follows the work it started: busy, then done or not, then back to normal. */
export function ActionButton({
  onAction,
  busy = "Working",
  done = "Done",
  failed = "Try again",
  icon,
  children,
  className,
  ...props
}: ActionButtonProps) {
  const spring = useSettle();
  const [state, setState] = React.useState<"idle" | "busy" | "done" | "failed">("idle");
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const run = async () => {
    if (state === "busy") return;
    clearTimeout(timer.current);
    setState("busy");
    try {
      await onAction();
      setState("done");
      timer.current = setTimeout(() => setState("idle"), 1800);
    } catch {
      setState("failed");
    }
  };
  const text = { idle: children, busy, done, failed }[state];
  const mark = {
    idle: icon,
    busy: <Spin className="size-4" />,
    done: <CheckIcon weight="bold" className="size-4" />,
    failed: <WarningCircleIcon weight="bold" className="size-4" />,
  }[state];

  return (
    <motion.button
      type="button"
      layout
      data-slot="action-button"
      data-state={state}
      aria-busy={state === "busy"}
      onClick={() => void run()}
      transition={spring}
      style={{ borderRadius: 14 }}
      className={cn(
        "inline-flex h-11 cursor-pointer items-center justify-center overflow-hidden border-0 px-5 text-sm font-medium whitespace-nowrap outline-none transition-colors duration-200 focus-visible:shadow-[var(--focus-ring)] tactile",
        state === "done" ? "bg-success text-bg" : state === "failed" ? "bg-destructive/14 text-destructive" : "bg-key text-key-fg hover:brightness-108",
        className,
      )}
      {...(props as object)}
    >
      <motion.span layout="position" transition={spring} role="status" className="inline-flex">
        <Swap id={state}>
          <span className="inline-flex items-center gap-2">
            {mark}
            {text}
          </span>
        </Swap>
      </motion.span>
    </motion.button>
  );
}
