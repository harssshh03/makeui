"use client";

import { motion, useReducedMotion } from "motion/react";

import { AnimatedCounter } from "@/components/ui/animated-counter";
import { Choice, Panel, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface BillingToggleProps {
  /** Price for one month. */
  monthly: number;
  /** Months you do not pay for when you pay for a year. */
  free?: number;
  value: "month" | "year";
  onValueChange: (value: "month" | "year") => void;
  /** Such as “USD”. */
  currency?: string;
  className?: string;
}

/** Twelve months in a row. Pay for the year and the last ones turn into a gift. */
export function BillingToggle({ monthly, free = 2, value, onValueChange, currency = "USD", className }: BillingToggleProps) {
  const reduced = useReducedMotion();
  const year = value === "year";
  const money = { style: "currency", currency, maximumFractionDigits: 0 } as const;
  const saved = (monthly * free).toLocaleString("en-US", money);
  return (
    <Panel data-slot="billing-toggle" className={cn("max-w-88 p-6", className)}>
      <Choice
        label="How you pay"
        value={value}
        onValueChange={onValueChange}
        className="flex"
        options={[
          { value: "month", label: "Every month" },
          { value: "year", label: "Once a year" },
        ]}
      />
      <p className="mt-7 mb-0 flex items-end gap-2">
        <AnimatedCounter value={year ? monthly * (12 - free) : monthly} format={money} className="text-5xl font-semibold tracking-[-0.045em]" />
        <span className="pb-0.5 text-muted-foreground">
          <Swap id={value}>{year ? "a year" : "a month"}</Swap>
        </span>
      </p>
      <div aria-hidden="true" className="mt-7 grid grid-cols-12 gap-1">
        {Array.from({ length: 12 }, (_, i) => {
          const gift = year && i >= 12 - free;
          return (
            <motion.span
              key={i}
              initial={false}
              animate={gift && !reduced ? { y: [0, -9, 0] } : { y: 0 }}
              transition={{ duration: 0.42, delay: gift ? 0.08 + (i - (12 - free)) * 0.09 : 0, ease: [0.2, 0, 0, 1] }}
              className={cn("h-8 rounded-md transition-colors duration-300", gift ? "bg-success" : year || i === 0 ? "bg-brand" : "bg-accent")}
              style={{ transitionDelay: year && !gift ? `${i * 18}ms` : "0ms" }}
            />
          );
        })}
      </div>
      <p aria-live="polite" className="mt-3 mb-0 text-[13px] text-body">
        <Swap id={value}>
          {year ? (
            <>
              <b className="font-medium text-success">{free} months are free.</b> You keep {saved}.
            </>
          ) : (
            `Pay for a year and ${free} months are free.`
          )}
        </Swap>
      </p>
    </Panel>
  );
}
