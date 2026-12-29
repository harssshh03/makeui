"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface TextareaProps extends Omit<React.ComponentProps<"textarea">, "value" | "defaultValue" | "onChange"> {
  /** The text. Leave it out to let the field keep it. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Most characters allowed. Shows a counter that wakes up near the end. */
  limit?: number;
  /** Lines to show before anything is written. */
  rows?: number;
}

/** Grows with the text by letting a hidden copy of it set the height. */
export function Textarea({ value, defaultValue = "", onValueChange, limit, rows = 3, className, ...props }: TextareaProps) {
  const [inner, setInner] = React.useState(defaultValue);
  const text = value ?? inner;
  const left = limit === undefined ? Infinity : limit - text.length;
  const near = limit !== undefined && left <= limit * 0.2;
  const shared = "col-start-1 row-start-1 m-0 w-full px-3.5 py-3 font-sans text-base leading-6 break-words whitespace-pre-wrap sm:text-sm sm:leading-6";
  return (
    <div
      data-slot="textarea"
      className={cn(
        "relative grid w-full rounded-2xl bg-accent text-left text-fg transition-[background-color,box-shadow] duration-150 focus-within:bg-brand/10 hover:not-focus-within:bg-fg/9",
        left < 0 && "bg-destructive/9 focus-within:bg-destructive/14",
        limit !== undefined && "pb-7",
        className,
      )}
    >
      <div aria-hidden="true" style={{ minHeight: `${rows * 1.5 + 1.5}rem` }} className={cn(shared, "invisible max-h-80 overflow-hidden")}>
        {text}{" "}
      </div>
      <textarea
        value={text}
        aria-invalid={left < 0 || undefined}
        onChange={(e) => {
          setInner(e.target.value);
          onValueChange?.(e.target.value);
        }}
        className={cn(shared, "absolute inset-0 h-full resize-none border-0 bg-transparent text-fg outline-none placeholder:text-muted-foreground", limit !== undefined && "bottom-7 h-auto")}
        {...props}
      />
      {limit !== undefined ? (
        <span className="pointer-events-none absolute right-3.5 bottom-2 flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
          <span className={cn("transition-colors", left < 0 ? "text-destructive" : near && "text-fg")}>{left}</span>
          <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 -rotate-90">
            <circle cx="8" cy="8" r="6.5" fill="none" stroke="var(--line-strong)" strokeWidth="2.5" />
            <circle
              cx="8"
              cy="8"
              r="6.5"
              fill="none"
              pathLength={1}
              stroke={left < 0 ? "var(--destructive)" : "var(--brand)"}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={`${Math.min(1, text.length / limit)} 1`}
              className="transition-[stroke-dasharray] duration-200"
            />
          </svg>
          <span className="sr-only" role="status">
            {near ? `${left} characters left` : ""}
          </span>
        </span>
      ) : null}
    </div>
  );
}
