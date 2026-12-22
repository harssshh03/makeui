"use client";

import * as React from "react";
import { OTPInput, REGEXP_ONLY_DIGITS, type SlotProps } from "input-otp";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

function OtpSlot({
  char,
  hasFakeCaret,
  isActive,
  error,
}: SlotProps & { error?: boolean }) {
  return (
    <div
      className={cn(
        "relative flex h-11 w-9 items-center justify-center rounded-lg border bg-bg font-mono text-base font-semibold text-fg transition-all sm:h-12 sm:w-11 sm:text-lg",
        "shadow-[var(--shadow-tactile-surface)]",
        isActive &&
          "z-10 border-ring ring-[3px] ring-ring/35",
        error
          ? "border-destructive ring-1 ring-destructive/40"
          : "border-line",
      )}
    >
      {char ?? (
        <span className="size-1.5 rounded-full bg-fg/15" aria-hidden="true" />
      )}
      {hasFakeCaret ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <span className="h-5 w-px animate-pulse bg-fg" />
        </span>
      ) : null}
    </div>
  );
}

export interface OtpInputProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  length?: number;
  error?: boolean;
  errorMessage?: string;
  shakeKey?: number;
  disabled?: boolean;
  className?: string;
}

export function OtpInput({
  value,
  defaultValue,
  onChange,
  onComplete,
  length = 6,
  error = false,
  errorMessage,
  shakeKey = 0,
  disabled = false,
  className,
}: OtpInputProps) {
  const prefersReducedMotion = useReducedMotion();
  const [internal, setInternal] = React.useState(defaultValue ?? "");
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internal;

  const handleChange = (next: string) => {
    if (!isControlled) setInternal(next);
    onChange?.(next);
  };

  return (
    <div className={cn("inline-flex max-w-full flex-col items-center gap-2", className)}>
      <motion.div
        key={shakeKey}
        animate={
          (error || shakeKey > 0) && !prefersReducedMotion
            ? { x: [0, -8, 8, -5, 5, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.36 }}
        className="max-w-full overflow-x-auto py-1"
      >
        <OTPInput
          maxLength={length}
          pattern={REGEXP_ONLY_DIGITS}
          autoComplete="one-time-code"
          value={currentValue}
          onChange={handleChange}
          onComplete={onComplete}
          disabled={disabled}
          aria-invalid={error || undefined}
          containerClassName="flex items-center gap-1.5 sm:gap-2"
          render={({ slots }) => (
            <>
              <div className="flex items-center gap-1 sm:gap-2">
                {slots.slice(0, Math.ceil(length / 2)).map((slot, idx) => (
                  <OtpSlot key={idx} {...slot} error={error} />
                ))}
              </div>
              {length > 3 ? (
                <span
                  aria-hidden="true"
                  className="h-px w-1.5 shrink-0 rounded-full bg-fg/30 sm:w-2"
                />
              ) : null}
              <div className="flex items-center gap-1 sm:gap-2">
                {slots.slice(Math.ceil(length / 2)).map((slot, idx) => (
                  <OtpSlot key={idx} {...slot} error={error} />
                ))}
              </div>
            </>
          )}
        />
      </motion.div>

      {error && errorMessage ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
