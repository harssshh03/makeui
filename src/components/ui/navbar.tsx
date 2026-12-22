"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Menu, X } from "lucide-react";

import { cn } from "@/lib/utils";

const BAR_SPRING = { type: "spring", stiffness: 360, damping: 32 } as const;
const HOVER_SPRING = { type: "spring", stiffness: 460, damping: 34 } as const;

export interface NavbarLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface NavbarProps {
  brand: React.ReactNode;
  links: NavbarLink[];
  actions?: React.ReactNode;
  shrinkAt?: number;
  forceScrolled?: boolean;
  sticky?: boolean;
  className?: string;
}

export function Navbar({
  brand,
  links,
  actions,
  shrinkAt = 32,
  forceScrolled,
  sticky = true,
  className,
}: NavbarProps) {
  const prefersReducedMotion = useReducedMotion();
  const [scrolledState, setScrolledState] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [hoveredHref, setHoveredHref] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (forceScrolled !== undefined) return;
    const onScroll = () => setScrolledState(window.scrollY > shrinkAt);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [forceScrolled, shrinkAt]);

  const floated = forceScrolled ?? scrolledState;

  return (
    <header
      className={cn(
        sticky ? "sticky top-0 z-40" : "relative",
        "h-14 w-full min-w-0 overflow-visible",
        className,
      )}
    >
      <div
        className={cn(
          "h-full w-full overflow-visible transition-[padding] duration-200",
          floated ? "px-2 pt-2 sm:px-4" : "px-0 pt-0",
        )}
      >
        <motion.div
          layout={!prefersReducedMotion}
          transition={prefersReducedMotion ? { duration: 0.1 } : BAR_SPRING}
          className={cn(
            "mx-auto flex items-center justify-between gap-4 overflow-visible transition-colors",
            floated
              ? "h-12 max-w-5xl rounded-xl border border-line bg-bg/[0.97] px-4 backdrop-blur-md shadow-[var(--shadow-tactile-raised)] sm:px-6"
              : "h-14 max-w-5xl border-b border-dashed border-line bg-bg/[0.98] px-4 backdrop-blur-sm sm:px-6",
          )}
        >
          {/* Left: Brand + Links aligned flush with frame padding */}
          <div className="flex min-w-0 items-center gap-5 overflow-visible">
            <div className="flex shrink-0 items-center overflow-visible">
              {brand}
            </div>

            <nav
              aria-label="Primary"
              onPointerLeave={() => setHoveredHref(null)}
              className="hidden items-center gap-1 md:flex"
            >
              {links.map((link) => {
                const isHovered = hoveredHref === link.href;
                const inner = (
                  <>
                    <AnimatePresence>
                      {isHovered ? (
                        <motion.span
                          layoutId="makeui-nav-hover-pill"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={prefersReducedMotion ? { duration: 0.06 } : HOVER_SPRING}
                          className="absolute inset-0 -z-0 rounded-[10px] bg-[#eeece6] dark:bg-[#232328]"
                        />
                      ) : null}
                    </AnimatePresence>
                    <span
                      className={cn(
                        "relative z-10 transition-colors",
                        isHovered ? "text-fg" : "text-body",
                      )}
                    >
                      {link.label}
                    </span>
                  </>
                );

                const linkClass =
                  "relative inline-flex items-center rounded-[10px] px-3 py-1.5 text-sm font-medium no-underline outline-none focus-visible:ring-2 focus-visible:ring-ring/35";

                return link.external ? (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onPointerEnter={() => setHoveredHref(link.href)}
                    onFocus={() => setHoveredHref(link.href)}
                    onBlur={() => setHoveredHref(null)}
                    className={linkClass}
                  >
                    {inner}
                  </a>
                ) : (
                  <Link
                    key={link.href}
                    href={link.href}
                    onPointerEnter={() => setHoveredHref(link.href)}
                    onFocus={() => setHoveredHref(link.href)}
                    onBlur={() => setHoveredHref(null)}
                    className={linkClass}
                  >
                    {inner}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right: Sound & theme actions + mobile menu trigger */}
          <div className="flex shrink-0 items-center justify-end gap-0.5 overflow-visible sm:gap-1">
            {actions}
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-body hover:bg-surface hover:text-fg focus-visible:ring-2 focus-visible:ring-ring/35 md:hidden"
            >
              {menuOpen ? (
                <X className="size-4" aria-hidden="true" />
              ) : (
                <Menu className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {menuOpen ? (
          <motion.nav
            aria-label="Mobile navigation"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: prefersReducedMotion ? 0.08 : 0.16 }}
            className="mx-auto mt-2 max-w-5xl rounded-xl border border-line bg-bg/[0.98] p-2 backdrop-blur-md shadow-[var(--shadow-tactile-raised)] md:hidden"
          >
            <ul className="flex flex-col gap-1">
              {links.map((link) => (
                <li key={link.href}>
                  {link.external ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMenuOpen(false)}
                      className="flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-medium text-body no-underline hover:bg-surface hover:text-fg"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className="flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-medium text-body no-underline hover:bg-surface hover:text-fg"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
