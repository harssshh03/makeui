"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { useRender } from "@base-ui/react/use-render";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CheckIcon, CircleNotchIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-[background-color,color,opacity,scale] duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100 outline-none select-none focus-visible:shadow-[var(--focus-ring)] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-fg text-bg shadow-[var(--shadow-tactile-primary)] hover:bg-fg/85 active:shadow-[var(--shadow-tactile-primary-active)]",
        muted:
          "bg-accent text-fg hover:bg-line-strong",
        outline:
          "bg-bg text-fg shadow-[var(--shadow-tactile-surface)] hover:bg-surface",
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
          <CircleNotchIcon weight="bold"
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
          <CheckIcon weight="bold" className="size-4" aria-hidden="true" />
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
      "bg-emerald-700 text-white hover:bg-emerald-700",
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
