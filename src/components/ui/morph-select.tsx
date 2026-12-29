"use client";

import * as React from "react";
import { motion } from "motion/react";
import { CaretDownIcon, CheckIcon } from "@phosphor-icons/react";

import { Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface MorphSelectOption {
  value: string;
  label: string;
  note?: string;
  icon?: React.ReactNode;
}

export interface MorphSelectProps {
  options: MorphSelectOption[];
  value: string;
  onValueChange: (value: string) => void;
  label: string;
  /** Start open. */
  defaultOpen?: boolean;
  className?: string;
}

/** The field grows into its own list, and the choice slides back to the top. */
export function MorphSelect({ options, value, onValueChange, label, defaultOpen = false, className }: MorphSelectProps) {
  const spring = useSettle();
  const id = React.useId();
  const [open, setOpen] = React.useState(defaultOpen);
  const [at, setAt] = React.useState(() => options.findIndex((o) => o.value === value));
  const chosen = options.find((o) => o.value === value) ?? options[0]!;

  const choose = (i: number) => {
    const option = options[i];
    if (option) onValueChange(option.value);
    setOpen(false);
  };

  return (
    <div data-slot="morph-select" className={cn("relative h-14 w-full text-sm text-fg", open && "z-20", className)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <motion.div
        initial={false}
        animate={{ height: open ? 56 + options.length * 52 + 6 : 56, boxShadow: open ? "var(--shadow-tactile-raised)" : "var(--shadow-tactile-surface)" }}
        transition={spring}
        className="absolute inset-x-0 top-0 overflow-hidden rounded-[20px] bg-bg"
      >
        <button
          type="button"
          role="combobox"
          aria-label={label}
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-activedescendant={open ? `${id}-${at}` : undefined}
          onClick={() => {
            setOpen(!open);
            setAt(options.indexOf(chosen));
          }}
          onKeyDown={(e) => {
            const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
            if (step) {
              e.preventDefault();
              if (open) setAt((at + step + options.length) % options.length);
              else setOpen(true);
            } else if (open && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              choose(at);
            } else if (e.key === "Escape") setOpen(false);
          }}
          className="flex h-14 w-full cursor-pointer items-center gap-3 rounded-[20px] border-0 bg-transparent px-4 text-left text-fg outline-none focus-visible:bg-brand/14"
        >
          <Swap id={open ? "ask" : chosen.value} className="flex-1">
            {open ? <span className="text-muted-foreground">{label}</span> : <Row option={chosen} />}
          </Swap>
          <motion.span initial={false} animate={{ rotate: open ? 180 : 0 }} transition={spring} className="text-muted-foreground">
            <CaretDownIcon weight="bold" className="size-3.5" />
          </motion.span>
        </button>
        <ul id={`${id}-list`} role="listbox" aria-label={label} inert={!open} className="m-0 list-none p-0 px-1.5">
          {options.map((option, i) => (
            <motion.li
              key={option.value}
              id={`${id}-${i}`}
              role="option"
              aria-selected={option.value === value}
              initial={false}
              animate={{ opacity: open ? 1 : 0, y: open ? 0 : -10 }}
              transition={{ ...spring, delay: open ? i * 0.025 : 0 }}
              onPointerMove={() => setAt(i)}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => choose(i)}
              className={cn("flex h-13 cursor-pointer items-center gap-3 rounded-[14px] px-2.5", i === at && "bg-accent")}
            >
              <Row option={option} />
              {option.value === value ? <CheckIcon weight="bold" className="ml-auto size-4 text-brand" /> : null}
            </motion.li>
          ))}
        </ul>
      </motion.div>
    </div>
  );
}

function Row({ option }: { option: MorphSelectOption }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      {option.icon}
      <span className="flex flex-col text-left">
        <span className="font-medium">{option.label}</span>
        {option.note ? <span className="text-xs text-muted-foreground">{option.note}</span> : null}
      </span>
    </span>
  );
}
