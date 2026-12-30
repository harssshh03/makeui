"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { CaretDownIcon } from "@phosphor-icons/react";

import { Btn, Fold, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface HeaderLink {
  label: string;
  href: string;
  /** Pages behind this one. They open in a small panel. */
  items?: { label: string; note?: string; href: string }[];
}

export interface HeaderProps {
  logo: React.ReactNode;
  links: HeaderLink[];
  action: { label: string; href: string };
  className?: string;
}

/** On a phone the bar itself grows to show the links, so you never lose your place. */
export function Header({ logo, links, action, className }: HeaderProps) {
  const spring = useSettle();
  const id = React.useId();
  const [open, setOpen] = React.useState(false);
  const [over, setOver] = React.useState<string | null>(null);
  const [shown, setShown] = React.useState<string | null>(null);
  const panel = links.find((l) => l.label === shown)?.items;
  const link = "relative isolate flex h-9 cursor-pointer items-center gap-1 rounded-xl border-0 bg-transparent px-3 text-sm font-medium text-body no-underline outline-none transition-colors hover:text-fg focus-visible:bg-brand/12 focus-visible:text-fg";

  return (
    <header
      data-slot="header"
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        setOpen(false);
        setShown(null);
      }}
      onBlur={(e) => e.currentTarget.contains(e.relatedTarget) || setShown(null)}
      onPointerLeave={(e) => {
        setOver(null);
        if (e.pointerType === "mouse") setShown(null);
      }}
      className={cn("@container relative z-10 w-full", className)}
    >
      <div className="rounded-3xl bg-bg p-2 text-fg shadow-[var(--shadow-tactile-surface)]">
        <div className="flex h-10 items-center gap-2">
          <a href="#top" aria-label="Home" className="flex h-full items-center rounded-xl px-3 text-fg no-underline outline-none focus-visible:bg-brand/12">
            {logo}
          </a>
          <nav aria-label="Main" className="hidden flex-1 justify-center @xl:flex">
            {links.map((l) => {
              const glow =
                over === l.label ? <motion.span layoutId={`${id}-over`} transition={spring} className="absolute inset-0 -z-10 rounded-xl bg-accent" /> : null;
              return l.items ? (
                <button
                  key={l.label}
                  type="button"
                  aria-expanded={shown === l.label}
                  onPointerEnter={(e) => {
                    setOver(l.label);
                    if (e.pointerType === "mouse") setShown(l.label);
                  }}
                  onClick={() => setShown(shown === l.label ? null : l.label)}
                  className={link}
                >
                  {glow}
                  {l.label}
                  <CaretDownIcon weight="bold" className={cn("size-3 transition-transform duration-200", shown === l.label && "rotate-180")} />
                </button>
              ) : (
                <a
                  key={l.label}
                  href={l.href}
                  onPointerEnter={() => {
                    setOver(l.label);
                    setShown(null);
                  }}
                  className={link}
                >
                  {glow}
                  {l.label}
                </a>
              );
            })}
          </nav>
          <a
            href={action.href}
            className="ml-auto flex h-10 items-center rounded-2xl tactile bg-key text-key-fg px-4 text-sm font-medium no-underline outline-none transition-[background-color,scale] hover:brightness-108 focus-visible:shadow-[var(--focus-ring)] active:scale-[0.96] @xl:ml-0"
          >
            {action.label}
          </a>
          <Btn tone="quiet" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls={`${id}-menu`} onClick={() => setOpen(!open)} className="size-10 rounded-2xl p-0 @xl:hidden">
            <span className="relative block h-2.5 w-4.5">
              <span className={cn("absolute inset-x-0 top-0 h-0.5 rounded-full bg-fg transition-transform duration-250 ease-[cubic-bezier(.2,0,0,1)]", open && "translate-y-1 rotate-45")} />
              <span className={cn("absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-fg transition-transform duration-250 ease-[cubic-bezier(.2,0,0,1)]", open && "-translate-y-1 -rotate-45")} />
            </span>
          </Btn>
        </div>
        <div className="@xl:hidden">
          <Fold open={open} id={`${id}-menu`}>
            <nav aria-label="Menu" className="flex flex-col pt-2">
              {links.flatMap((l) => l.items ?? [l]).map((l) => (
                <a key={l.label} href={l.href} onClick={() => setOpen(false)} className="flex h-12 items-center rounded-2xl px-3 text-base font-medium text-fg no-underline outline-none transition-colors hover:bg-accent focus-visible:bg-accent">
                  {l.label}
                </a>
              ))}
            </nav>
          </Fold>
        </div>
      </div>
      <AnimatePresence>
        {panel ? (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
            transition={spring}
            className="absolute inset-x-0 top-full mx-auto hidden w-[30rem] max-w-full origin-top pt-2 @xl:block"
          >
            <div className="grid grid-cols-2 rounded-3xl bg-bg p-2 text-fg shadow-[var(--shadow-tactile-raised)]">
              {panel.map((item) => (
                <a key={item.label} href={item.href} className="rounded-2xl p-3 text-sm text-fg no-underline outline-none transition-colors hover:bg-accent focus-visible:bg-accent">
                  <span className="block font-medium">{item.label}</span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{item.note}</span>
                </a>
              ))}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
