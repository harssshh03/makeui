"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { useRender } from "@base-ui/react/use-render";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:ring-2 focus-visible:ring-ring/35 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-b from-blue-500 to-blue-700 text-white shadow-[var(--shadow-tactile-primary)] ring-1 ring-blue-800/70 hover:from-blue-500/90 hover:to-blue-700/90 active:translate-y-px active:shadow-[var(--shadow-tactile-primary-active)]",
        muted:
          "bg-gradient-to-b from-neutral-200 to-neutral-300 text-neutral-800 shadow-[var(--shadow-tactile-muted)] ring-1 ring-neutral-400/50 hover:from-neutral-200/80 hover:to-neutral-300/80 active:translate-y-px active:shadow-[var(--shadow-tactile-muted-active)] dark:from-neutral-700 dark:to-neutral-800 dark:text-neutral-100 dark:ring-white/10 dark:hover:from-neutral-700/80 dark:hover:to-neutral-800/80",
        outline:
          "border border-line bg-bg text-fg shadow-[var(--shadow-tactile-surface)] hover:bg-surface active:translate-y-px",
        ghost: "text-body hover:bg-surface hover:text-fg",
      },
      size: {
        default: "h-9 px-4",
        sm: "h-8 px-3 text-xs",
        icon: "size-8",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

const STATE_SPRING = { type: "spring", stiffness: 520, damping: 32 } as const;

export interface ButtonProps
  extends useRender.ComponentProps<"button">,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  success?: boolean;
  loadingText?: string;
  successText?: string;
}

function Button({
  className,
  variant,
  size,
  render,
  loading = false,
  success = false,
  loadingText,
  successText,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const isBusy = loading;
  const isIcon = size === "icon";
  const stateKey = loading ? "loading" : success ? "success" : "idle";

  const animatedContent = (
    <AnimatePresence mode="popLayout" initial={false}>
      {stateKey === "loading" ? (
        <motion.span
          key="loading"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.92 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.92 }}
          transition={prefersReducedMotion ? { duration: 0.12 } : STATE_SPRING}
          className="inline-flex items-center justify-center gap-1.5"
        >
          <Loader2
            className={cn("size-4", prefersReducedMotion ? "" : "animate-spin")}
            aria-hidden="true"
          />
          {!isIcon && (loadingText ?? children)}
        </motion.span>
      ) : stateKey === "success" ? (
        <motion.span
          key="success"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.9 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.92 }}
          transition={prefersReducedMotion ? { duration: 0.12 } : STATE_SPRING}
          className="inline-flex items-center justify-center gap-1.5"
        >
          <Check className="size-4" aria-hidden="true" />
          {!isIcon && (successText ?? children)}
        </motion.span>
      ) : (
        <motion.span
          key="idle"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.96 }}
          transition={prefersReducedMotion ? { duration: 0.12 } : STATE_SPRING}
          className="inline-flex items-center justify-center gap-1.5"
        >
          {children}
        </motion.span>
      )}
    </AnimatePresence>
  );

  const mergedClassName = cn(
    buttonVariants({ variant, size, className }),
    success &&
      variant !== "outline" &&
      variant !== "ghost" &&
      "from-emerald-500 to-emerald-700 text-white ring-emerald-800/70 shadow-[inset_0_1px_0_0_rgb(255_255_255/0.38),inset_0_-2px_0_0_rgb(0_0_0/0.28),0_1px_2px_0_rgb(6_78_59/0.4)] hover:from-emerald-500/95 hover:to-emerald-700/95 dark:from-emerald-500 dark:to-emerald-700 dark:text-white dark:ring-emerald-400/30",
    success &&
      (variant === "outline" || variant === "ghost") &&
      "text-emerald-700 dark:text-emerald-400",
    "relative overflow-hidden",
  );

  return useRender({
    defaultTagName: "button",
    render,
    props: {
      "data-slot": "button",
      "data-loading": loading ? "" : undefined,
      "data-success": success ? "" : undefined,
      "aria-busy": isBusy || undefined,
      "aria-live": loading || success ? "polite" : undefined,
      disabled: render ? undefined : disabled || loading,
      className: mergedClassName,
      children: render ? children : animatedContent,
      ...props,
    } as Record<string, unknown>,
  });
}

export { Button, buttonVariants };
