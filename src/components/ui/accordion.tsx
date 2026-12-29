"use client";

import * as React from "react";
import { Accordion as BaseAccordion } from "@base-ui/react/accordion";

import { cn } from "@/lib/utils";

export interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
}

export interface AccordionProps {
  items: AccordionItem[];
  /** Lets more than one stay open. */
  multiple?: boolean;
  /** Ids that start open. */
  defaultOpen?: string[];
  className?: string;
}

/** Questions that fold open. The open one gets a little room, so you always see where you are. */
export function Accordion({ items, multiple = false, defaultOpen = [], className }: AccordionProps) {
  return (
    <BaseAccordion.Root
      multiple={multiple}
      defaultValue={defaultOpen}
      data-slot="accordion"
      className={cn("w-full max-w-xl text-left text-fg", className)}
    >
      {items.map((item) => (
        <BaseAccordion.Item
          key={item.id}
          value={item.id}
          className="group/item rounded-2xl transition-[background-color,margin,box-shadow] duration-300 ease-[cubic-bezier(.2,0,0,1)] data-[open]:my-2 data-[open]:bg-bg data-[open]:shadow-[var(--shadow-tactile-surface)] data-[open]:first:mt-0 data-[open]:last:mb-0"
        >
          <BaseAccordion.Header className="m-0">
            <BaseAccordion.Trigger className="flex w-full cursor-pointer items-center justify-between gap-6 rounded-2xl border-0 bg-transparent px-5 py-4 text-left text-[15px] font-medium text-fg outline-none focus-visible:shadow-[var(--focus-ring)]">
              {item.title}
              <span aria-hidden="true" className="relative grid size-4 shrink-0 place-items-center text-muted-foreground transition-colors group-hover/item:text-fg">
                <span className="absolute h-0.5 w-3 rounded-full bg-current" />
                <span className="absolute h-3 w-0.5 rounded-full bg-current transition-[rotate,scale] duration-300 ease-[cubic-bezier(.2,0,0,1)] group-data-[open]/item:rotate-90 motion-reduce:transition-none" />
              </span>
            </BaseAccordion.Trigger>
          </BaseAccordion.Header>
          <BaseAccordion.Panel className="h-[var(--accordion-panel-height)] overflow-hidden text-[15px] leading-relaxed text-body transition-[height,opacity] duration-300 ease-[cubic-bezier(.2,0,0,1)] data-[ending-style]:h-0 data-[ending-style]:opacity-0 data-[starting-style]:h-0 data-[starting-style]:opacity-0 motion-reduce:transition-none">
            <div className="max-w-[58ch] px-5 pb-5">{item.content}</div>
          </BaseAccordion.Panel>
        </BaseAccordion.Item>
      ))}
    </BaseAccordion.Root>
  );
}
