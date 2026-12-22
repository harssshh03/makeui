"use client";

import * as React from "react";
import { Accordion } from "@base-ui/react/accordion";
import { motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

const FOLD_SPRING = {
  type: "spring",
  stiffness: 340,
  damping: 26,
  mass: 0.9,
} as const;

export interface FoldingAccordionItemData {
  value: string;
  title: string;
  subtitle?: string;
  content: React.ReactNode;
}

export interface FoldingAccordionProps {
  items: FoldingAccordionItemData[];
  type?: "single" | "multiple";
  defaultValue?: string | string[];
  variant?: "paper" | "bordered" | "flat";
  className?: string;
}

export function FoldingAccordion({
  items,
  type = "single",
  defaultValue,
  variant = "paper",
  className,
}: FoldingAccordionProps) {
  const prefersReducedMotion = useReducedMotion();

  const [openValues, setOpenValues] = React.useState<string[]>(() => {
    if (!defaultValue) return [];
    return Array.isArray(defaultValue) ? defaultValue : [defaultValue];
  });

  const sharedClass = cn(
    "w-full",
    variant === "paper" && "space-y-2.5",
    variant === "bordered" &&
      "overflow-hidden rounded-xl border border-line bg-bg shadow-[var(--shadow-tactile-surface)] divide-y divide-dashed divide-line",
    variant === "flat" && "divide-y divide-dashed divide-line",
    className,
  );

  return (
    <Accordion.Root
      multiple={type === "multiple"}
      value={openValues}
      onValueChange={(next) => {
        setOpenValues(next.map(String));
      }}
      className={sharedClass}
    >
      {items.map((item) => {
        const isOpen = openValues.includes(item.value);

        return (
          <Accordion.Item
            key={item.value}
            value={item.value}
            className={cn(
              "relative",
              variant === "paper" &&
                "rounded-xl bg-bg ring-1 ring-line shadow-[var(--shadow-tactile-surface)] transition-shadow data-[open]:shadow-[var(--shadow-tactile-raised)]",
            )}
            style={{ perspective: "900px" }}
          >
            <Accordion.Header className="flex">
              <Accordion.Trigger
                data-cuelume-tap=""
                className={cn(
                  "group flex flex-1 cursor-pointer items-center justify-between gap-4 border-0 bg-transparent px-4 py-3.5 text-left text-sm font-medium text-fg outline-none transition-colors",
                  "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/35",
                  variant === "paper" && "rounded-xl",
                )}
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold tracking-tight text-fg">
                    {item.title}
                  </span>
                  {item.subtitle ? (
                    <span className="mt-0.5 block truncate text-xs font-normal text-muted">
                      {item.subtitle}
                    </span>
                  ) : null}
                </span>

                <motion.span
                  aria-hidden="true"
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={prefersReducedMotion ? { duration: 0.1 } : FOLD_SPRING}
                  className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-surface text-muted ring-1 ring-line transition-colors group-hover:text-fg"
                >
                  <ChevronDown className="size-3.5" />
                </motion.span>
              </Accordion.Trigger>
            </Accordion.Header>

            <Accordion.Panel
              keepMounted
              className="overflow-hidden"
              style={{
                transformStyle: "preserve-3d",
                pointerEvents: isOpen ? "auto" : "none",
              }}
            >
              <motion.div
                initial={false}
                animate={
                  isOpen
                    ? { height: "auto", opacity: 1, rotateX: 0 }
                    : {
                        height: 0,
                        opacity: 0,
                        rotateX: prefersReducedMotion ? 0 : -68,
                      }
                }
                transition={prefersReducedMotion ? { duration: 0.12 } : FOLD_SPRING}
                style={{ transformOrigin: "50% 0%" }}
                className="relative"
                aria-hidden={!isOpen}
              >
                <motion.div
                  aria-hidden="true"
                  initial={false}
                  animate={{ opacity: isOpen ? 0 : 0.35 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
                  className="pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-black/25 to-transparent"
                />
                <div className="border-t border-dashed border-line px-4 pt-3 pb-4 text-sm leading-relaxed text-body">
                  {item.content}
                </div>
              </motion.div>
            </Accordion.Panel>
          </Accordion.Item>
        );
      })}
    </Accordion.Root>
  );
}
