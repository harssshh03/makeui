"use client";

import * as React from "react";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { AnimatePresence, motion } from "motion/react";
import { CaretRightIcon, DotsThreeIcon, FolderIcon } from "@phosphor-icons/react";

import { popup, settle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface BreadcrumbStep {
  label: string;
  href?: string;
}

export interface BreadcrumbProps {
  /** From the top down. The last one is this page. */
  steps: BreadcrumbStep[];
  /** Most steps to show before the middle folds into a menu. */
  max?: number;
  /** Runs when a step is pressed. Leave it out to follow the links. */
  onStep?: (step: BreadcrumbStep, index: number) => void;
  className?: string;
}

/** Long paths keep both ends and fold the middle, because the ends are what people use. */
export function Breadcrumb({ steps, max = 4, onStep, className }: BreadcrumbProps) {
  const fold = steps.length > max;
  const all = steps.map((step, index) => ({ step, index }));
  const start = fold ? all.slice(0, 1) : all;
  const hidden = fold ? all.slice(1, steps.length - (max - 2)) : [];
  const end = fold ? all.slice(steps.length - (max - 2)) : [];
  const link = "rounded-md px-1.5 py-1 text-muted-foreground no-underline outline-none transition-colors hover:text-fg focus-visible:shadow-[var(--focus-ring)]";
  const go = (step: BreadcrumbStep, index: number) => (e: React.MouseEvent) => {
    if (!onStep) return;
    e.preventDefault();
    onStep(step, index);
  };
  const one = ({ step, index }: { step: BreadcrumbStep; index: number }) => {
    const last = index === steps.length - 1;
    return (
      <motion.li key={step.label} layout="position" initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={settle} className="flex min-w-0 items-center">
        {index ? <CaretRightIcon aria-hidden="true" weight="bold" className="mx-0.5 size-3 shrink-0 text-line-strong" /> : null}
        {last ? (
          <span aria-current="page" className="truncate px-1.5 py-1 font-medium text-fg">
            {step.label}
          </span>
        ) : (
          <a href={step.href ?? "#"} onClick={go(step, index)} className={cn(link, "truncate")}>
            {step.label}
          </a>
        )}
      </motion.li>
    );
  };
  return (
    <nav aria-label="Breadcrumb" data-slot="breadcrumb" className={cn("max-w-full text-sm", className)}>
      <ol className="m-0 flex list-none items-center p-0 whitespace-nowrap">
        <AnimatePresence initial={false} mode="popLayout">
          {start.map(one)}
          {fold ? (
            <motion.li key="more" layout="position" className="flex items-center">
              <CaretRightIcon aria-hidden="true" weight="bold" className="mx-0.5 size-3 text-line-strong" />
              <BaseMenu.Root>
                <BaseMenu.Trigger aria-label={`${hidden.length} more steps`} className={cn(link, "flex h-7 cursor-pointer items-center border-0 bg-transparent data-popup-open:bg-accent data-popup-open:text-fg")}>
                  <DotsThreeIcon weight="bold" className="size-5" />
                </BaseMenu.Trigger>
                <BaseMenu.Portal>
                  <BaseMenu.Positioner align="start" sideOffset={6} className="z-50 outline-none">
                    <BaseMenu.Popup className={cn(popup, "min-w-44")}>
                      {hidden.map(({ step, index }) => (
                        <BaseMenu.Item
                          key={step.label}
                          render={<a href={step.href ?? "#"} />}
                          onClick={go(step, index)}
                          className="flex h-9 cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 text-fg no-underline outline-none data-highlighted:bg-accent"
                        >
                          <FolderIcon className="size-4.5 text-muted-foreground" />
                          {step.label}
                        </BaseMenu.Item>
                      ))}
                    </BaseMenu.Popup>
                  </BaseMenu.Positioner>
                </BaseMenu.Portal>
              </BaseMenu.Root>
            </motion.li>
          ) : null}
          {end.map(one)}
        </AnimatePresence>
      </ol>
    </nav>
  );
}
