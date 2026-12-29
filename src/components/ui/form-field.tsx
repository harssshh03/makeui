"use client";

import * as React from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { motion, useReducedMotion } from "motion/react";
import { WarningCircleIcon } from "@phosphor-icons/react";

import { Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface FormFieldProps {
  /** Name of the field. */
  label: string;
  /** A hint that stays until there is something wrong. */
  help?: React.ReactNode;
  /** What is wrong, and how to fix it. Leave it out when all is well. */
  error?: React.ReactNode;
  /** Says that it may be left empty. */
  optional?: boolean;
  /** The control: an input, a textarea or anything that takes an id. */
  children: React.ReactElement;
  className?: string;
}

/** Ties label, help and error to a control, so screen readers hear them together. */
export function FormField({ label, help, error, optional = false, children, className }: FormFieldProps) {
  const reduced = useReducedMotion();
  const bad = Boolean(error);
  return (
    <BaseField.Root data-slot="form-field" invalid={bad} className={cn("flex w-full flex-col gap-1.5 text-left text-sm text-fg", className)}>
      <span className="flex items-baseline justify-between gap-3">
        <BaseField.Label className="font-medium">{label}</BaseField.Label>
        {optional ? <span className="text-xs text-muted-foreground">Optional</span> : null}
      </span>
      <motion.span
        key={bad ? "bad" : "good"}
        initial={false}
        animate={bad && !reduced ? { x: [0, -4, 3, -2, 0] } : { x: 0 }}
        transition={{ duration: 0.28 }}
        className="block"
      >
        <BaseField.Control render={children} />
      </motion.span>
      <BaseField.Description aria-live="polite" className="m-0 min-h-5 text-[13px] leading-5">
        <Swap id={bad ? "error" : "help"} className={bad ? "text-destructive" : "text-muted-foreground"}>
          {bad ? <WarningCircleIcon weight="fill" className="size-3.5 shrink-0" /> : null}
          {bad ? error : help}
        </Swap>
      </BaseField.Description>
    </BaseField.Root>
  );
}
