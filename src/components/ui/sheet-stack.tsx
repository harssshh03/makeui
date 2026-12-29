"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CaretLeftIcon } from "@phosphor-icons/react";

import { Btn, still } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface SheetStackPage {
  id: string;
  title: string;
  /** Gets a function that opens another sheet by its id. */
  content: (open: (id: string) => void) => React.ReactNode;
}

export interface SheetStackProps {
  /** Every sheet there is. The first one is at the bottom. */
  pages: SheetStackPage[];
  /** Sheets that are open at first, bottom to top. */
  defaultOpen?: string[];
  className?: string;
}

/** Each new sheet pushes the ones below back. Press a lower one, or Escape, to return to it. */
export function SheetStack({ pages, defaultOpen, className }: SheetStackProps) {
  const spring = useReducedMotion() ? still : ({ type: "spring", duration: 0.45, bounce: 0.1 } as const);
  const [stack, setStack] = React.useState(defaultOpen ?? [pages[0]?.id ?? ""]);
  const open = (id: string) => setStack((s) => (s.includes(id) ? s : [...s, id]));
  const cut = (n: number) => setStack((s) => s.slice(0, Math.max(1, n)));

  return (
    <div
      data-slot="sheet-stack"
      onKeyDown={(e) => e.key === "Escape" && cut(stack.length - 1)}
      className={cn("relative h-88 w-full max-w-80 overflow-hidden text-left text-sm text-fg", className)}
    >
      <AnimatePresence initial={false}>
        {stack.map((id, i) => {
          const page = pages.find((p) => p.id === id);
          const deep = stack.length - 1 - i;
          if (!page) return null;
          return (
            <motion.section
              key={id}
              aria-label={page.title}
              initial={{ y: "104%" }}
              animate={{ y: 22 - deep * 11, scale: 1 - deep * 0.05 }}
              exit={{ y: "104%" }}
              transition={spring}
              style={{ zIndex: i, transformOrigin: "50% 0" }}
              className="absolute inset-x-2 inset-y-0 rounded-[28px] bg-bg p-5 shadow-[var(--shadow-tactile-raised)]"
            >
              <div className={cn("transition-opacity duration-200", deep && "opacity-30")} inert={deep > 0}>
                <header className="mb-3 flex h-9 items-center gap-2">
                  {i > 0 ? (
                    <Btn size="icon" tone="quiet" aria-label="Back" className="-ml-2" onClick={() => cut(i)}>
                      <CaretLeftIcon weight="bold" className="size-4" />
                    </Btn>
                  ) : null}
                  <h3 className="m-0 text-[17px] font-semibold tracking-tight">{page.title}</h3>
                </header>
                {page.content(open)}
              </div>
              {deep ? <button type="button" aria-label={`Back to ${page.title}`} onClick={() => cut(i + 1)} className="absolute inset-0 cursor-pointer rounded-[28px] border-0 bg-transparent outline-none focus-visible:shadow-[var(--focus-ring)]" /> : null}
            </motion.section>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
