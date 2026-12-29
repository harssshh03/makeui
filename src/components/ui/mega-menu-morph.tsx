"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CaretDownIcon } from "@phosphor-icons/react";

import { still } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface MegaMenuSection {
  id: string;
  label: string;
  links: { title: string; note: string; icon?: React.ReactNode; href?: string }[];
  /** Columns the links are laid out in. */
  columns?: 1 | 2;
}

export interface MegaMenuMorphProps {
  sections: MegaMenuSection[];
  /** Section that is open at first. */
  defaultOpen?: string;
  className?: string;
}

/** One panel for every menu. It changes size and slides over instead of closing and opening again. */
export function MegaMenuMorph({ sections, defaultOpen, className }: MegaMenuMorphProps) {
  const reduced = useReducedMotion();
  const spring = reduced ? still : ({ type: "spring", duration: 0.42, bounce: 0.06 } as const);
  const id = React.useId();
  const [open, setOpen] = React.useState<string | null>(defaultOpen ?? null);
  const [way, setWay] = React.useState(1);
  const [box, setBox] = React.useState({ x: 0, w: 0, h: 0 });
  const root = React.useRef<HTMLDivElement>(null);
  const buttons = React.useRef(new Map<string, HTMLButtonElement>());
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const section = sections.find((s) => s.id === open);

  const show = (next: string | null, wait = 0) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setWay(sections.findIndex((s) => s.id === next) >= sections.findIndex((s) => s.id === open) ? 1 : -1);
      setOpen(next);
    }, wait);
  };
  // Measures the page of links and puts the panel under its own button, inside the edges.
  const page = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    const button = open ? buttons.current.get(open) : undefined;
    if (!page.current || !button || !root.current) return;
    const w = page.current.offsetWidth;
    const x = Math.min(root.current.clientWidth - w, Math.max(0, button.offsetLeft + button.offsetWidth / 2 - w / 2));
    setBox({ x, w, h: page.current.offsetHeight });
  }, [open]);

  return (
    <div
      ref={root}
      data-slot="mega-menu-morph"
      onPointerLeave={(e) => e.pointerType === "mouse" && show(null, 160)}
      onPointerEnter={() => clearTimeout(timer.current)}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        buttons.current.get(open)?.focus();
        show(null);
      }}
      onBlur={(e) => e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && show(null)}
      className={cn("relative w-full max-w-lg text-left text-sm text-fg [container-type:inline-size]", className)}
    >
      <div className="mx-auto flex w-fit rounded-full bg-bg p-1 shadow-[var(--shadow-tactile-surface)]">
        {sections.map((s) => (
          <button
            key={s.id}
            ref={(el) => {
              if (el) buttons.current.set(s.id, el);
              else buttons.current.delete(s.id);
            }}
            type="button"
            aria-expanded={open === s.id}
            aria-controls={`${id}-panel`}
            onPointerEnter={(e) => e.pointerType === "mouse" && show(s.id, open ? 40 : 110)}
            onClick={() => show(open === s.id ? null : s.id)}
            className={cn(
              "flex h-9 cursor-pointer items-center gap-1.5 rounded-full border-0 px-3.5 font-medium outline-none transition-colors duration-150 focus-visible:shadow-[var(--focus-ring)]",
              open === s.id ? "bg-accent text-fg" : "bg-transparent text-body hover:text-fg",
            )}
          >
            {s.label}
            <CaretDownIcon weight="bold" className={cn("size-3 opacity-50 transition-transform duration-200", open === s.id && "rotate-180")} />
          </button>
        ))}
      </div>
      <AnimatePresence>
        {section ? (
          <motion.div
            id={`${id}-panel`}
            initial={{ opacity: 0, scale: 0.96, x: box.x, width: box.w || "auto", height: box.h || "auto" }}
            animate={{ opacity: 1, scale: 1, x: box.x, width: box.w || "auto", height: box.h || "auto" }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={spring}
            className="absolute top-13 left-0 z-10 origin-top overflow-hidden rounded-[26px] bg-bg shadow-[var(--shadow-tactile-raised)]"
          >
            <AnimatePresence initial={false} mode="popLayout" custom={way}>
              <motion.div
                key={section.id}
                ref={page}
                custom={way}
                variants={{ in: (w: number) => ({ opacity: 0, x: reduced ? 0 : w * 40 }), rest: { opacity: 1, x: 0 }, out: (w: number) => ({ opacity: 0, x: reduced ? 0 : w * -40 }) }}
                initial="in"
                animate="rest"
                exit="out"
                transition={spring}
                className={cn("grid w-max max-w-[min(32rem,100cqw)] p-2", section.columns === 2 && "grid-cols-2")}
              >
                {section.links.map((l) => (
                  <a key={l.title} href={l.href ?? "#"} onClick={(e) => !l.href && e.preventDefault()} className="flex items-start gap-3 rounded-[18px] p-3 pr-5 text-fg no-underline outline-none transition-colors hover:bg-accent focus-visible:bg-accent">
                    {l.icon ? <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-fg">{l.icon}</span> : null}
                    <span className="flex max-w-44 flex-col">
                      <span className="font-medium">{l.title}</span>
                      <span className="text-[13px] leading-snug text-muted-foreground">{l.note}</span>
                    </span>
                  </a>
                ))}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
