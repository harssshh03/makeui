"use client";

import * as React from "react";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { motion } from "motion/react";

import { useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface RadioCard {
  value: string;
  title: string;
  /** What it means to pick this one. */
  note: string;
  /** Short words on the right, such as a price. */
  side?: string;
  icon?: React.ReactNode;
}

export interface RadioCardsProps {
  cards: RadioCard[];
  value: string;
  onValueChange: (value: string) => void;
  label: string;
  className?: string;
}

/** Whole cards to press. The mark travels to the one you pick. */
export function RadioCards({ cards, value, onValueChange, label, className }: RadioCardsProps) {
  const id = React.useId();
  const spring = useSettle();
  return (
    <BaseRadioGroup data-slot="radio-cards" aria-label={label} value={value} onValueChange={(next) => onValueChange(String(next))} className={cn("flex w-full flex-col gap-2 text-sm text-fg", className)}>
      {cards.map((card) => {
        const on = card.value === value;
        return (
          <BaseRadio.Root
            key={card.value}
            value={card.value}
            className={cn(
              "relative flex cursor-pointer items-center gap-3.5 rounded-[20px] border-0 bg-bg p-4 text-left shadow-[var(--shadow-tactile-surface)] outline-none transition-[background-color,scale] duration-150 active:scale-[0.985] motion-reduce:active:scale-100",
              "focus-visible:shadow-[var(--focus-ring)]",
            )}
          >
            {on ? <motion.span layoutId={`${id}-ring`} transition={spring} className="absolute inset-0 rounded-[20px] bg-brand/13" /> : null}
            {card.icon ? <span className={cn("relative transition-colors", on ? "text-brand-text" : "text-muted-foreground")}>{card.icon}</span> : null}
            <span className="relative flex min-w-0 flex-1 flex-col">
              <span className="font-medium">{card.title}</span>
              <span className="text-[13px] leading-snug text-muted-foreground">{card.note}</span>
            </span>
            {card.side ? <span className="relative font-medium tabular-nums">{card.side}</span> : null}
          </BaseRadio.Root>
        );
      })}
    </BaseRadioGroup>
  );
}
