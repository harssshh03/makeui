"use client";

import * as React from "react";

import { Btn } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface InputGroupProps extends React.ComponentProps<"div"> {
  /** Marks the whole group as wrong. */
  invalid?: boolean;
}

/** Holds a field and whatever sits next to it. Pressing anywhere focuses the field. */
export function InputGroup({ invalid, className, ...props }: InputGroupProps) {
  return (
    <div
      role="group"
      data-slot="input-group"
      data-invalid={invalid || undefined}
      onPointerDown={(e) => {
        const target = e.target as HTMLElement;
        if (target.closest("button, input, a")) return;
        e.preventDefault();
        e.currentTarget.querySelector("input")?.focus();
      }}
      className={cn(
        "flex h-11 w-full cursor-text items-center gap-1 rounded-xl bg-accent px-1.5 text-sm text-fg transition-[background-color,box-shadow] duration-150 hover:bg-fg/9",
        "has-[input:focus-visible]:bg-brand/10 data-invalid:bg-destructive/9",
        className,
      )}
      {...props}
    />
  );
}

/** The field itself. It has no look of its own. */
export function InputGroupField({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "h-full min-w-0 flex-1 border-0 bg-transparent px-2 text-base text-fg outline-none placeholder:text-muted-foreground sm:text-sm",
        className,
      )}
      {...props}
    />
  );
}

/** A word or an icon that belongs to the value. */
export function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return <span className={cn("flex shrink-0 items-center gap-1.5 px-2 text-muted-foreground select-none", className)} {...props} />;
}

/** A small button inside the field. */
export function InputGroupButton({ className, ...props }: React.ComponentProps<"button">) {
  return <Btn size="sm" tone="quiet" className={cn("h-8", className)} {...props} />;
}
