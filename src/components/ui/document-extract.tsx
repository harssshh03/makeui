"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckIcon } from "@phosphor-icons/react";

import { Btn, Panel, Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ExtractField {
  /** Matches data-field on the page. */
  id: string;
  label: string;
  value: string;
  /** How sure it is, 0 to 1. Under 0.8 asks for a look. */
  sure: number;
}

export interface DocumentExtractProps {
  /** The page. Put data-field="id" on the element each value came from. */
  children: React.ReactNode;
  /** What was read from it. */
  fields: ExtractField[];
  /** Called when a value is corrected or confirmed. */
  onFieldChange: (id: string, value: string, sure: number) => void;
  className?: string;
}

/** Point at a value and its place on the page lights up. Point at the page and you get the value. */
export function DocumentExtract({ children, fields, onFieldChange, className }: DocumentExtractProps) {
  const spring = useSettle();
  const page = React.useRef<HTMLDivElement>(null);
  const [on, setOn] = React.useState<string | null>(null);
  const [box, setBox] = React.useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const look = (id: string | null) => {
    setOn(id);
    const paper = page.current;
    const spot = id ? paper?.querySelector(`[data-field="${CSS.escape(id)}"]`) : null;
    if (!paper || !spot) return setBox(null);
    const [a, b] = [paper.getBoundingClientRect(), spot.getBoundingClientRect()];
    setBox({ x: b.x - a.x - 5, y: b.y - a.y - 3, w: b.width + 10, h: b.height + 6 });
  };
  const unsure = fields.filter((f) => f.sure < 0.8).length;
  return (
    <Panel data-slot="document-extract" className={cn("@container max-w-xl p-2.5", className)} onPointerLeave={() => look(null)}>
      <div className="flex flex-col gap-3 @sm:flex-row">
        <div
          ref={page}
          onPointerOver={(e) => {
            const id = (e.target as HTMLElement).closest<HTMLElement>("[data-field]")?.dataset.field;
            if (id && id !== on) look(id);
          }}
          className="relative isolate min-w-0 flex-1 rounded-2xl bg-white p-4 text-[11px] leading-snug text-[#1b1b1f] shadow-[0_1px_3px_rgb(24_24_32/0.1),0_10px_24px_-12px_rgb(24_24_32/0.22)] dark:bg-[#f1f0ec]"
        >
          <AnimatePresence>
            {box ? (
              <motion.span
                aria-hidden="true"
                initial={{ opacity: 0, x: box.x, y: box.y, width: box.w, height: box.h }}
                animate={{ opacity: 1, x: box.x, y: box.y, width: box.w, height: box.h }}
                exit={{ opacity: 0 }}
                transition={spring}
                className="absolute top-0 left-0 -z-10 rounded-md bg-[#ffe07a]"
              />
            ) : null}
          </AnimatePresence>
          {children}
        </div>
        <div className="min-w-0 @sm:w-[52%]">
          <p role="status" className="m-0 px-2.5 pt-1.5 pb-1.5 text-[13px] text-muted-foreground">
            {unsure ? `${unsure} to look at` : "All read"}
          </p>
          {fields.map((f) => {
            const low = f.sure < 0.8;
            return (
              <label key={f.id} onPointerEnter={() => look(f.id)} className={cn("flex cursor-text items-center gap-2 rounded-xl py-1.5 pr-1.5 pl-2.5 transition-colors", on === f.id && "bg-surface")}>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs text-muted-foreground">{f.label}</span>
                  <input
                    value={f.value}
                    onFocus={() => look(f.id)}
                    onChange={(e) => onFieldChange(f.id, e.target.value, 1)}
                    className="block h-6 w-full border-0 bg-transparent p-0 text-base font-medium text-fg outline-none sm:text-sm"
                  />
                </span>
                <span className="grid size-8 shrink-0 place-items-center">
                  <Swap id={low ? "low" : "fine"}>
                    {low ? (
                      <Btn size="icon" aria-label={`${f.label} is right`} onClick={() => onFieldChange(f.id, f.value, 1)} className="bg-chart-2/15 text-chart-2 hover:bg-chart-2/25">
                        <CheckIcon weight="bold" className="size-3.5" />
                      </Btn>
                    ) : (
                      <CheckIcon weight="bold" aria-hidden="true" className="size-3.5 text-muted-foreground" />
                    )}
                  </Swap>
                </span>
              </label>
            );
          })}
        </div>
      </div>
    </Panel>
  );
}
