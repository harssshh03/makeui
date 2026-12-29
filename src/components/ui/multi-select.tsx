"use client";

import * as React from "react";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { AnimatePresence, motion } from "motion/react";
import { CheckIcon, XIcon } from "@phosphor-icons/react";

import { popup, settle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface MultiSelectOption {
  value: string;
  label: string;
}

export interface MultiSelectProps {
  options: MultiSelectOption[];
  /** Values that are chosen. */
  value: string[];
  onValueChange: (value: string[]) => void;
  label: string;
  placeholder?: string;
  className?: string;
}

/** The chosen ones sit in the field. Backspace takes back the last. */
export function MultiSelect({ options, value, onValueChange, label, placeholder = "Add one", className }: MultiSelectProps) {
  const chosen = value.map((v) => options.find((o) => o.value === v)).filter((o) => o !== undefined);
  const box = React.useRef<HTMLDivElement>(null);
  return (
    <BaseCombobox.Root multiple items={options} value={chosen} onValueChange={(next) => onValueChange(next.map((o) => o.value))}>
      <BaseCombobox.Chips
        ref={box}
        data-slot="multi-select"
        className={cn(
          "flex min-h-11 w-full cursor-text flex-wrap items-center gap-1.5 rounded-2xl bg-accent p-1.5 text-sm text-fg transition-[background-color,box-shadow] duration-150 focus-within:bg-brand/10",
          className,
        )}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {chosen.map((option) => (
            <motion.span
              key={option.value}
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={settle}
            >
              <BaseCombobox.Chip className="flex h-8 items-center gap-1 rounded-[10px] bg-bg pr-1 pl-2.5 font-medium shadow-[var(--shadow-tactile-surface)] outline-none data-highlighted:bg-brand data-highlighted:text-white dark:bg-line-strong">
                {option.label}
                <BaseCombobox.ChipRemove
                  aria-label={`Remove ${option.label}`}
                  className="grid size-6 cursor-pointer place-items-center rounded-md border-0 bg-transparent p-0 text-muted-foreground outline-none transition-colors hover:text-fg"
                >
                  <XIcon weight="bold" className="size-3" />
                </BaseCombobox.ChipRemove>
              </BaseCombobox.Chip>
            </motion.span>
          ))}
        </AnimatePresence>
        <BaseCombobox.Input
          aria-label={label}
          placeholder={chosen.length === options.length ? "" : placeholder}
          className="h-8 min-w-20 flex-1 border-0 bg-transparent px-2 text-base text-fg outline-none placeholder:text-muted-foreground sm:text-sm"
        />
      </BaseCombobox.Chips>
      <BaseCombobox.Portal>
        <BaseCombobox.Positioner anchor={box} sideOffset={8} className="z-50 outline-none">
          <BaseCombobox.Popup className={cn(popup, "max-h-64 w-[var(--anchor-width)] overflow-y-auto overscroll-contain")}>
            <BaseCombobox.Empty className="px-3 py-2.5 text-muted-foreground empty:p-0">Nothing like that here</BaseCombobox.Empty>
            <BaseCombobox.List>
              {(option: MultiSelectOption) => (
                <BaseCombobox.Item
                  key={option.value}
                  value={option}
                  className="group flex h-9 cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 outline-none select-none data-highlighted:bg-accent"
                >
                  <span className="grid size-4.5 place-items-center rounded-md bg-line-strong text-white transition-colors group-data-selected:bg-brand">
                    <BaseCombobox.ItemIndicator>
                      <CheckIcon weight="bold" className="size-3" />
                    </BaseCombobox.ItemIndicator>
                  </span>
                  {option.label}
                </BaseCombobox.Item>
              )}
            </BaseCombobox.List>
          </BaseCombobox.Popup>
        </BaseCombobox.Positioner>
      </BaseCombobox.Portal>
    </BaseCombobox.Root>
  );
}
