"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Eye, EyeOff } from "lucide-react";

import { cn } from "@/lib/utils";

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  color: string;
  rules: { label: string; pass: boolean }[];
}

export function evaluatePassword(value: string): PasswordStrength {
  const rules = [
    { label: "At least 8 characters", pass: value.length >= 8 },
    { label: "Uppercase & lowercase", pass: /[a-z]/.test(value) && /[A-Z]/.test(value) },
    { label: "Includes a number", pass: /\d/.test(value) },
    { label: "Includes a symbol", pass: /[^A-Za-z0-9]/.test(value) },
  ];
  const score = rules.filter((r) => r.pass).length as 0 | 1 | 2 | 3 | 4;
  const meta: Record<number, { label: string; color: string }> = {
    0: { label: "Enter password", color: "bg-fg/15" },
    1: { label: "Weak", color: "bg-red-500" },
    2: { label: "Fair", color: "bg-amber-500" },
    3: { label: "Good", color: "bg-blue-500" },
    4: { label: "Strong", color: "bg-emerald-500" },
  };
  return {
    score,
    label: meta[score]?.label ?? "Weak",
    color: meta[score]?.color ?? "bg-fg/15",
    rules,
  };
}

export interface PasswordInputProps
  extends Omit<React.ComponentProps<"input">, "type"> {
  showStrength?: boolean;
  showChecklist?: boolean;
}

export function PasswordInput({
  value: controlledValue,
  defaultValue = "",
  onChange,
  showStrength = true,
  showChecklist = true,
  placeholder = "Create a strong password",
  className,
  ...props
}: PasswordInputProps) {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = React.useState(false);
  const [uncontrolledValue, setUncontrolledValue] = React.useState(
    String(defaultValue),
  );
  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? String(controlledValue) : uncontrolledValue;
  const strength = React.useMemo(
    () => evaluatePassword(currentValue),
    [currentValue],
  );

  return (
    <div className={cn("w-full space-y-2.5", className)}>
      <div className="relative flex items-center">
        <input
          type={visible ? "text" : "password"}
          value={currentValue}
          onChange={(e) => {
            if (!isControlled) setUncontrolledValue(e.target.value);
            onChange?.(e);
          }}
          placeholder={placeholder}
          autoComplete="new-password"
          className="h-10 w-full rounded-lg border border-line bg-bg pr-10 pl-3 text-sm text-fg placeholder:text-muted shadow-[var(--shadow-tactile-surface)] outline-none transition-shadow focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/35"
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute right-1.5 inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-muted transition-colors hover:bg-surface hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          {visible ? (
            <EyeOff className="size-4" aria-hidden="true" />
          ) : (
            <Eye className="size-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {showStrength ? (
        <div className="space-y-1.5">
          <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
            {[1, 2, 3, 4].map((seg) => (
              <div
                key={seg}
                className="h-1.5 overflow-hidden rounded-full bg-surface ring-1 ring-inset ring-line"
              >
                <motion.div
                  initial={false}
                  animate={{
                    scaleX: strength.score >= seg ? 1 : 0,
                  }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
                  style={{ transformOrigin: "0% 50%" }}
                  className={cn("h-full w-full rounded-full", strength.color)}
                />
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-muted">Strength</span>
            <span className="font-medium text-fg">{strength.label}</span>
          </div>
        </div>
      ) : null}

      {showChecklist ? (
        <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
          {strength.rules.map((rule) => (
            <li
              key={rule.label}
              className={cn(
                "flex items-center gap-1.5 text-[11px] transition-colors",
                rule.pass ? "text-emerald-600 dark:text-emerald-400" : "text-muted",
              )}
            >
              <span
                className={cn(
                  "inline-flex size-3.5 shrink-0 items-center justify-center rounded-full ring-1",
                  rule.pass
                    ? "bg-emerald-500/15 ring-emerald-500/40"
                    : "bg-surface ring-line",
                )}
                aria-hidden="true"
              >
                {rule.pass ? <Check className="size-2.5" /> : null}
              </span>
              {rule.label}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
