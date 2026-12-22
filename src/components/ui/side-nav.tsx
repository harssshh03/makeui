"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { cn } from "@/lib/utils";

const NAV_SPRING = { type: "spring", stiffness: 460, damping: 34 } as const;

function subscribeMobile(onChange: () => void) {
  const mq = window.matchMedia("(max-width: 639px)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

const getIsMobile = () => window.matchMedia("(max-width: 639px)").matches;

export interface SideNavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: string | number;
  disabled?: boolean;
}

export interface SideNavProps {
  items: SideNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  layoutId?: string;
  className?: string;
  title?: string;
}

export function SideNav({
  items,
  activeId,
  onSelect,
  collapsed: controlledCollapsed,
  defaultCollapsed,
  onCollapsedChange,
  layoutId = "makeui-sidenav-active",
  className,
  title = "Workspace",
}: SideNavProps) {
  const prefersReducedMotion = useReducedMotion();
  const isMobile = React.useSyncExternalStore(
    subscribeMobile,
    getIsMobile,
    () => false,
  );
  const [userCollapsed, setUserCollapsed] = React.useState<boolean | undefined>(
    defaultCollapsed,
  );
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);

  const isControlled = controlledCollapsed !== undefined;
  const collapsed = isControlled
    ? controlledCollapsed
    : (userCollapsed ?? isMobile);

  const toggleCollapsed = () => {
    const next = !collapsed;
    if (!isControlled) setUserCollapsed(next);
    onCollapsedChange?.(next);
  };

  return (
    <motion.nav
      aria-label={title}
      animate={{ width: collapsed ? 64 : 228 }}
      transition={prefersReducedMotion ? { duration: 0.1 } : NAV_SPRING}
      className={cn(
        "relative flex max-w-full shrink-0 flex-col overflow-hidden rounded-xl border border-line bg-bg p-2 shadow-[var(--shadow-tactile-surface)]",
        className,
      )}
    >
      <div
        className={cn(
          "mb-2 flex items-center px-1 py-1",
          collapsed ? "justify-center" : "justify-between",
        )}
      >
        {!collapsed ? (
          <span className="truncate pl-1 font-mono text-[11px] font-medium tracking-wider text-muted uppercase">
            {title}
          </span>
        ) : null}
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-expanded={!collapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="inline-flex size-11 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted transition-colors hover:bg-surface hover:text-fg focus-visible:ring-2 focus-visible:ring-ring/35 sm:size-8"
        >
          {collapsed ? (
            <PanelLeftOpen className="size-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="size-4" aria-hidden="true" />
          )}
        </button>
      </div>

      <ul
        className="flex flex-col gap-1"
        role="list"
        onPointerLeave={() => setHoveredId(null)}
      >
        {items.map((item) => {
          const isActive = item.id === activeId;
          const isHovered = hoveredId === item.id && !isActive;
          return (
            <li key={item.id} className="relative">
              <button
                type="button"
                disabled={item.disabled}
                aria-current={isActive ? "page" : undefined}
                title={collapsed ? item.label : undefined}
                onClick={() => onSelect(item.id)}
                onPointerEnter={() => setHoveredId(item.id)}
                onFocus={() => setHoveredId(item.id)}
                onBlur={() => setHoveredId(null)}
                data-cuelume-tap=""
                className={cn(
                  "relative flex min-h-[44px] w-full cursor-pointer items-center gap-2.5 rounded-[10px] border-0 bg-transparent px-2.5 py-2 text-sm font-medium outline-none transition-colors sm:min-h-[36px]",
                  "focus-visible:ring-2 focus-visible:ring-ring/35 disabled:pointer-events-none disabled:opacity-45",
                  collapsed && "justify-center px-0",
                  isActive || isHovered ? "text-fg" : "text-body",
                )}
              >
                {isActive ? (
                  <motion.span
                    layoutId={layoutId}
                    transition={prefersReducedMotion ? { duration: 0.08 } : NAV_SPRING}
                    className="absolute inset-0 rounded-[10px] bg-surface ring-1 ring-line shadow-[var(--shadow-tactile-surface)]"
                  />
                ) : null}

                <AnimatePresence>
                  {isHovered ? (
                    <motion.span
                      layoutId={`${layoutId}-hover`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={prefersReducedMotion ? { duration: 0.06 } : NAV_SPRING}
                      className="absolute inset-0 rounded-[10px] bg-[#eeece6] dark:bg-[#232328]"
                    />
                  ) : null}
                </AnimatePresence>

                <span
                  aria-hidden="true"
                  className="relative z-10 inline-flex size-4 shrink-0 items-center justify-center"
                >
                  {item.icon}
                </span>

                {!collapsed ? (
                  <>
                    <span className="relative z-10 flex-1 truncate text-left">
                      {item.label}
                    </span>
                    {item.badge !== undefined ? (
                      <span className="relative z-10 rounded-sm bg-bg px-1.5 py-0.5 font-mono text-[10px] text-muted ring-1 ring-line">
                        {item.badge}
                      </span>
                    ) : null}
                  </>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
    </motion.nav>
  );
}
