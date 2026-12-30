"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

const GLIDE_SPRING = {
  type: "spring",
  stiffness: 480,
  damping: 32,
  mass: 0.7,
} as const;

type TooltipState = {
  id: string;
  label: string;
  x: number;
  y: number;
} | null;

type TooltipContextValue = {
  active: TooltipState;
  show: (id: string, label: string, el: HTMLElement) => void;
  toggle: (id: string, label: string, el: HTMLElement) => void;
  hide: (id: string) => void;
  clear: () => void;
};

const SharedTooltipContext = React.createContext<TooltipContextValue | null>(
  null,
);

export function SharedTooltipProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [active, setActive] = React.useState<TooltipState>(null);
  const hideTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const computePos = (el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    const clampedX = Math.max(
      48,
      Math.min(window.innerWidth - 48, rect.left + rect.width / 2),
    );
    return { x: clampedX, y: Math.max(36, rect.top - 10) };
  };

  const show = React.useCallback((id: string, label: string, el: HTMLElement) => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    const { x, y } = computePos(el);
    setActive({ id, label, x, y });
  }, []);

  const toggle = React.useCallback((id: string, label: string, el: HTMLElement) => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    const { x, y } = computePos(el);
    setActive((prev) => (prev?.id === id ? null : { id, label, x, y }));
  }, []);

  const hide = React.useCallback((id: string) => {
    hideTimerRef.current = setTimeout(() => {
      setActive((current) => (current?.id === id ? null : current));
    }, 60);
  }, []);

  const clear = React.useCallback(() => {
    setActive(null);
  }, []);

  React.useEffect(() => {
    if (!active) return;
    const onOutside = () => clear();
    const onScroll = () => clear();
    window.addEventListener("pointerdown", onOutside);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", onOutside);
      window.removeEventListener("scroll", onScroll);
    };
  }, [active, clear]);

  React.useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  return (
    <SharedTooltipContext.Provider value={{ active, show, toggle, hide, clear }}>
      {children}
      <AnimatePresence>
        {active ? (
          <motion.div
            key="shared-tooltip"
            role="tooltip"
            initial={
              prefersReducedMotion
                ? { opacity: 0, x: active.x, y: active.y }
                : { opacity: 0, scale: 0.9, x: active.x, y: active.y + 4 }
            }
            animate={{
              opacity: 1,
              scale: 1,
              x: active.x,
              y: active.y,
            }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.94, y: active.y + 2 }
            }
            transition={prefersReducedMotion ? { duration: 0.08 } : GLIDE_SPRING}
            style={{
              position: "fixed",
              left: 0,
              top: 0,
              transformOrigin: "50% 100%",
            }}
            className="pointer-events-none z-50 -translate-x-1/2 -translate-y-full rounded-lg bg-bg px-2.5 py-1 text-xs font-medium whitespace-nowrap text-fg shadow-[var(--shadow-tactile-raised)] dark:bg-surface"
          >
            {active.label}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </SharedTooltipContext.Provider>
  );
}

export interface GlidingTooltipProps {
  label: string;
  children: React.ReactElement<React.HTMLAttributes<HTMLElement>>;
  className?: string;
}

export function GlidingTooltip({
  label,
  children,
  className,
}: GlidingTooltipProps) {
  const id = React.useId();
  const ctx = React.useContext(SharedTooltipContext);

  if (!ctx) {
    return children;
  }

  return (
    <span
      className={cn("inline-flex", className)}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") ctx.show(id, label, e.currentTarget);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") ctx.hide(id);
      }}
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse") {
          e.stopPropagation();
          ctx.toggle(id, label, e.currentTarget);
        }
      }}
      onFocus={(e) => ctx.show(id, label, e.currentTarget)}
      onBlur={() => ctx.hide(id)}
    >
      {children}
    </span>
  );
}
