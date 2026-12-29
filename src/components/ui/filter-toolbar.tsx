"use client";

import * as React from "react";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { AnimatePresence, motion } from "motion/react";
import { CaretRightIcon, CheckIcon, FunnelSimpleIcon, XIcon } from "@phosphor-icons/react";

import { Btn, popup, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface FilterField {
  key: string;
  label: string;
  options: string[];
}

export interface Filter {
  key: string;
  not: boolean;
  value: string;
}

export interface FilterToolbarProps {
  fields: FilterField[];
  value: Filter[];
  onChange: (filters: Filter[]) => void;
  /** Said at the end, such as “14 tasks”. */
  result?: React.ReactNode;
  className?: string;
}

const ITEM = "flex h-9 cursor-pointer items-center gap-2 rounded-[10px] px-2.5 whitespace-nowrap outline-none data-[highlighted]:bg-accent data-[popup-open]:bg-accent";
const PART = "h-full cursor-pointer border-0 bg-transparent px-2 text-[13px] whitespace-nowrap text-fg outline-none transition-colors hover:bg-line-strong focus-visible:bg-brand/18";

/** Reads like a sentence: status is open and owner is not Tom. Press any word to change it. */
export function FilterToolbar({ fields, value, onChange, result, className }: FilterToolbarProps) {
  const spring = useSettle();
  const set = (i: number, next: Partial<Filter>) => onChange(value.map((f, k) => (k === i ? { ...f, ...next } : f)));
  const free = fields.filter((f) => !value.some((v) => v.key === f.key));
  return (
    <div role="toolbar" aria-label="Filters" data-slot="filter-toolbar" className={cn("flex w-full flex-wrap items-center gap-2 text-sm text-fg", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        {value.map((f, i) => {
          const field = fields.find((x) => x.key === f.key);
          if (!field) return null;
          return (
            <motion.div
              key={f.key}
              layout="position"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={spring}
              className="flex h-9 items-center overflow-hidden rounded-xl bg-accent"
            >
              <span className="pr-1 pl-3 text-[13px] text-muted-foreground">{field.label}</span>
              <button type="button" aria-label={`${field.label} ${f.not ? "is not" : "is"}. Switch`} onClick={() => set(i, { not: !f.not })} className={cn(PART, "text-muted-foreground")}>
                {f.not ? "is not" : "is"}
              </button>
              <BaseMenu.Root>
                <BaseMenu.Trigger className={cn(PART, "font-medium data-[popup-open]:bg-line-strong")}>{f.value}</BaseMenu.Trigger>
                <BaseMenu.Portal>
                  <BaseMenu.Positioner sideOffset={6} align="start" className="z-50">
                    <BaseMenu.Popup className={popup}>
                      <BaseMenu.RadioGroup value={f.value} onValueChange={(v: string) => set(i, { value: v })}>
                        {field.options.map((o) => (
                          <BaseMenu.RadioItem key={o} value={o} closeOnClick className={cn(ITEM, "justify-between gap-6")}>
                            {o}
                            <BaseMenu.RadioItemIndicator>
                              <CheckIcon weight="bold" className="size-3.5 text-brand-text" />
                            </BaseMenu.RadioItemIndicator>
                          </BaseMenu.RadioItem>
                        ))}
                      </BaseMenu.RadioGroup>
                    </BaseMenu.Popup>
                  </BaseMenu.Positioner>
                </BaseMenu.Portal>
              </BaseMenu.Root>
              <button type="button" aria-label={`Remove ${field.label}`} onClick={() => onChange(value.filter((_, k) => k !== i))} className={cn(PART, "grid w-8 place-items-center px-0 text-muted-foreground")}>
                <XIcon weight="bold" className="size-3" />
              </button>
            </motion.div>
          );
        })}
        {free.length ? (
          <motion.div key="add" layout="position" transition={spring}>
            <BaseMenu.Root>
              <BaseMenu.Trigger render={<Btn tone="quiet" className="px-2.5" />}>
                <FunnelSimpleIcon className="size-4" />
                {value.length ? "And" : "Filter"}
              </BaseMenu.Trigger>
              <BaseMenu.Portal>
                <BaseMenu.Positioner sideOffset={6} align="start" className="z-50">
                  <BaseMenu.Popup className={cn(popup, "min-w-40")}>
                    {free.map((field) => (
                      <BaseMenu.SubmenuRoot key={field.key}>
                        <BaseMenu.SubmenuTrigger className={cn(ITEM, "justify-between gap-6")}>
                          {field.label}
                          <CaretRightIcon weight="bold" className="size-3 text-muted-foreground" />
                        </BaseMenu.SubmenuTrigger>
                        <BaseMenu.Portal>
                          <BaseMenu.Positioner sideOffset={4} alignOffset={-6} className="z-50">
                            <BaseMenu.Popup className={popup}>
                              {field.options.map((o) => (
                                <BaseMenu.Item key={o} onClick={() => onChange([...value, { key: field.key, not: false, value: o }])} className={ITEM}>
                                  {o}
                                </BaseMenu.Item>
                              ))}
                            </BaseMenu.Popup>
                          </BaseMenu.Positioner>
                        </BaseMenu.Portal>
                      </BaseMenu.SubmenuRoot>
                    ))}
                  </BaseMenu.Popup>
                </BaseMenu.Positioner>
              </BaseMenu.Portal>
            </BaseMenu.Root>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <span aria-live="polite" className="ml-auto text-[13px] text-muted-foreground tabular-nums">
        {result}
      </span>
    </div>
  );
}
