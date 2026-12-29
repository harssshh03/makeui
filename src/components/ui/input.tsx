"use client";

import * as React from "react";
import { motion } from "motion/react";
import { CheckIcon } from "@phosphor-icons/react";

import { pop } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface InputProps extends Omit<React.ComponentProps<"input">, "size"> {
  /** Height of the field. */
  size?: "sm" | "md" | "lg";
  /** Marks the value as wrong. */
  invalid?: boolean;
  /** Shows a tick once the value is good. */
  ok?: boolean;
}

const SIZES = {
  sm: "h-9 rounded-[10px] px-3 sm:text-[13px]",
  md: "h-11 rounded-xl px-3.5 sm:text-sm",
  lg: "h-13 rounded-2xl px-4.5 sm:text-base",
} as const;

/** The plain text field: filled, easy to hit, and 16px on phones so nothing zooms. */
export function Input({ size = "md", invalid = false, ok = false, className, ...props }: InputProps) {
  return (
    <span data-slot="input" className="relative block w-full">
      <input
        aria-invalid={invalid || undefined}
        className={cn(
          "w-full appearance-none border-0 bg-accent text-base text-fg outline-none transition-[background-color,box-shadow] duration-150 placeholder:text-muted-foreground",
          "hover:bg-fg/9 focus-visible:bg-brand/10 disabled:cursor-not-allowed disabled:opacity-50",
          "aria-invalid:bg-destructive/9 aria-invalid:focus-visible:bg-destructive/14",
          SIZES[size],
          ok && "pr-10",
          className,
        )}
        {...props}
      />
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{ opacity: ok ? 1 : 0, scale: ok ? 1 : 0.5 }}
        transition={pop}
        className="pointer-events-none absolute inset-y-0 right-3.5 grid place-items-center text-success"
      >
        <CheckIcon weight="bold" className="size-4" />
      </motion.span>
    </span>
  );
}
