"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CaretDownIcon, ListIcon, XIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

const ISLAND = { type: "spring", stiffness: 300, damping: 32 } as const;
const PILL = { type: "spring", stiffness: 480, damping: 36 } as const;

export interface NavbarLink {
  label: string;
  /** Where it goes. */
  href: string;
  external?: boolean;
  /** Opens inside the bar, which grows to fit it. */
  panel?: React.ReactNode;
  /** The pages behind this link. Small screens show these in its place. */
  pages?: NavbarPage[];
}

export interface NavbarPage {
  label: string;
  href: string;
  icon?: React.ReactNode;
  /** A quiet word after the label, like how many there are. */
  note?: React.ReactNode;
  /** This is the page you are on. */
  current?: boolean;
}

export interface NavbarProps {
  brand: React.ReactNode;
  links: NavbarLink[];
  actions?: React.ReactNode;
  /** The page you are on. Its link stays lit. */
  activeHref?: string;
  /** Scroll distance, in pixels, before the bar lifts off. */
  shrinkAt?: number;
  /** Set the lifted state yourself. */
  forceScrolled?: boolean;
  /** Width of the bar at the top of the page, and once lifted. */
  width?: [number, number];
  sticky?: boolean;
  className?: string;
}

/** A bar that lifts into an island as you scroll, and grows to hold its own menus. */
export function Navbar({
  brand,
  links,
  actions,
  activeHref,
  shrinkAt = 24,
  forceScrolled,
  width = [1280, 780],
  sticky = true,
  className,
}: NavbarProps) {
  const reduced = useReducedMotion();
  const id = React.useId();
  const root = React.useRef<HTMLElement>(null);
  const closing = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const [scrolled, setScrolled] = React.useState(false);
  const [hovered, setHovered] = React.useState<string | null>(null);
  /** The label of the open panel, or "menu" on small screens. */
  const [open, setOpen] = React.useState<string | null>(null);
  const spring = reduced ? { duration: 0 } : ISLAND;

  React.useEffect(() => {
    if (forceScrolled !== undefined) return;
    const onScroll = () => setScrolled(window.scrollY > shrinkAt);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [forceScrolled, shrinkAt]);

  React.useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(null);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  React.useEffect(() => () => clearTimeout(closing.current), []);

  const lifted = (forceScrolled ?? scrolled) || open !== null;
  const panel = links.find((link) => link.label === open)?.panel;
  const lit = hovered ?? open ?? links.find((link) => link.href === activeHref)?.label;

  const hover = (link: NavbarLink) => ({
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      clearTimeout(closing.current);
      setHovered(link.label);
      setOpen(link.panel ? link.label : null);
    },
    onFocus: () => setHovered(link.label),
    onBlur: () => setHovered(null),
  });

  /** Entries of the small-screen menu come in one after the other. */
  const enter = (i: number) => ({
    initial: reduced ? false : { opacity: 0, y: -8 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: reduced ? 0 : 0.03 * i },
  });

  const itemClass = (label: string) =>
    cn(
      "relative isolate inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border-0 bg-transparent px-3.5 text-sm font-medium no-underline outline-none transition-colors focus-visible:shadow-none",
      lit === label ? "text-fg" : "text-body",
    );

  const inside = (link: NavbarLink) => (
    <>
      {lit === link.label ? (
        <motion.span
          layoutId={`${id}-pill`}
          transition={reduced ? { duration: 0 } : PILL}
          className="absolute inset-0 -z-10 rounded-full bg-accent"
        />
      ) : null}
      {link.label}
      {link.panel ? (
        <CaretDownIcon weight="bold"
          className={cn(
            "-mr-1 size-3.5 text-muted-foreground transition-transform duration-300 motion-reduce:transition-none",
            open === link.label && "rotate-180",
          )}
          aria-hidden="true"
        />
      ) : null}
    </>
  );

  return (
    <header
      ref={root}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        setHovered(null);
        if (open === "menu") return;
        // A short grace, so cutting a corner does not shut the menu.
        closing.current = setTimeout(() => setOpen(null), 180);
      }}
      onPointerEnter={() => clearTimeout(closing.current)}
      className={cn("h-16 w-full min-w-0", sticky ? "sticky top-0 z-40" : "relative z-10", className)}
    >
      <motion.div
        initial={false}
        animate={{ maxWidth: lifted ? width[1] : width[0], y: lifted ? 8 : 0 }}
        transition={spring}
        className="mx-auto w-full px-2"
      >
        <div
          className={cn(
            "overflow-hidden rounded-[1.6rem] transition-[background-color,box-shadow] duration-300",
            lifted
              ? "bg-bg/90 shadow-[var(--shadow-tactile-raised)] backdrop-blur-xl"
              : "bg-transparent",
          )}
        >
          <div
            className={cn(
              "flex items-center justify-between gap-3 px-2 transition-[height,padding] duration-300 motion-reduce:transition-none sm:px-5",
              lifted ? "h-13 sm:px-3" : "h-16",
            )}
          >
            <div className="flex shrink-0 items-center pl-1">{brand}</div>

            <nav
              aria-label="Primary"
              onPointerLeave={() => setHovered(null)}
              className="hidden items-center md:flex"
            >
              {links.map((link) =>
                link.panel ? (
                  <button
                    key={link.label}
                    type="button"
                    aria-expanded={open === link.label}
                    aria-controls={`${id}-panel`}
                    onClick={(e) => {
                      // The pointer already opened it. Only the keyboard and touch need a toggle.
                      if (e.detail === 0 || open !== link.label)
                        setOpen(open === link.label ? null : link.label);
                    }}
                    {...hover(link)}
                    className={itemClass(link.label)}
                  >
                    {inside(link)}
                  </button>
                ) : link.external ? (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    {...hover(link)}
                    className={itemClass(link.label)}
                  >
                    {inside(link)}
                  </a>
                ) : (
                  <Link
                    key={link.label}
                    href={link.href}
                    aria-current={activeHref === link.href ? "page" : undefined}
                    onClick={() => setOpen(null)}
                    {...hover(link)}
                    className={itemClass(link.label)}
                  >
                    {inside(link)}
                  </Link>
                ),
              )}
            </nav>

            <div className="flex shrink-0 items-center gap-0.5">
              {actions}
              <button
                type="button"
                onClick={() => setOpen(open === "menu" ? null : "menu")}
                aria-expanded={open === "menu"}
                aria-controls={`${id}-panel`}
                aria-label={open === "menu" ? "Close menu" : "Open menu"}
                className="grid size-11 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-body outline-none hover:bg-accent hover:text-fg focus-visible:shadow-[var(--focus-ring)] md:hidden"
              >
                {open === "menu" ? (
                  <XIcon className="size-4.5" aria-hidden="true" />
                ) : (
                  <ListIcon weight="bold" className="size-4.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Closed means out of reach, also when a page change cuts the closing animation short. */}
          <div inert={open === null}>
            <AnimatePresence initial={false}>
              {open ? (
                <motion.div
                  id={`${id}-panel`}
                  key="panel"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={spring}
                  className="overflow-hidden"
                >
                  {open === "menu" ? (
                    <nav aria-label="Menu" className="px-2 pt-1 pb-2 md:hidden">
                      <ul className="m-0 grid list-none grid-cols-2 gap-1.5 p-0">
                        {links.flatMap((link) => link.pages ?? []).map((page, i) => (
                          <motion.li key={page.href} {...enter(i)}>
                            <Link
                              href={page.href}
                              aria-current={page.current ? "page" : undefined}
                              onClick={() => setOpen(null)}
                              className="flex h-20 flex-col justify-between rounded-[1.15rem] bg-accent p-3 text-[15px] font-medium text-fg no-underline outline-none transition-[background-color,scale] duration-150 hover:bg-line-strong focus-visible:bg-line-strong active:scale-[0.97] motion-reduce:transition-none"
                            >
                              <span className={page.current ? "text-brand" : "text-muted"}>{page.icon}</span>
                              <span className="flex items-baseline justify-between gap-2">
                                {page.label}
                                <span className="text-[13px] font-normal text-muted tabular-nums">{page.note}</span>
                              </span>
                            </Link>
                          </motion.li>
                        ))}
                      </ul>
                      <ul className="m-0 mt-1.5 flex list-none gap-1.5 p-0">
                        {links.filter((link) => !link.pages).map((link, i) => (
                          <motion.li key={link.label} className="flex-1" {...enter(4 + i)}>
                            <Link
                              href={link.href}
                              target={link.external ? "_blank" : undefined}
                              rel={link.external ? "noopener noreferrer" : undefined}
                              onClick={() => setOpen(null)}
                              className="flex h-11 items-center justify-center rounded-[1.15rem] text-[15px] font-medium text-body no-underline outline-none transition-colors hover:bg-accent hover:text-fg focus-visible:bg-accent focus-visible:shadow-none"
                            >
                              {link.label}
                            </Link>
                          </motion.li>
                        ))}
                      </ul>
                    </nav>
                  ) : (
                    <motion.div
                      key={open}
                      initial={reduced ? false : { opacity: 0, filter: "blur(4px)" }}
                      animate={{ opacity: 1, filter: "blur(0px)" }}
                      transition={{ duration: 0.2 }}
                      onClick={(e) => {
                        if ((e.target as HTMLElement).closest("a")) setOpen(null);
                      }}
                      className="p-2 pt-0"
                    >
                      {panel}
                    </motion.div>
                  )}
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </header>
  );
}
