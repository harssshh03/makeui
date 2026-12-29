"use client";

import * as React from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { XIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

const MORPH_SPRING = {
  type: "spring",
  stiffness: 420,
  damping: 32,
  mass: 0.85,
} as const;

type OriginRect = {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
};

export interface MorphDialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger: React.ReactElement<React.HTMLAttributes<HTMLElement>>;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export function MorphDialog({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  footer,
  className,
}: MorphDialogProps) {
  const prefersReducedMotion = useReducedMotion();
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const [origin, setOrigin] = React.useState<OriginRect>({
    x: 0,
    y: 0,
    scaleX: 0.92,
    scaleY: 0.92,
  });

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  const captureOrigin = (el: HTMLElement | null) => {
    if (!el || typeof window === "undefined") return;
    const rect = el.getBoundingClientRect();
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    setOrigin({
      x: rect.left + rect.width / 2 - cx,
      y: rect.top + rect.height / 2 - cy,
      scaleX: Math.max(0.2, Math.min(0.6, rect.width / 460)),
      scaleY: Math.max(0.15, Math.min(0.45, rect.height / 280)),
    });
  };

  return (
    <BaseDialog.Root open={open} onOpenChange={(next) => setOpen(next)}>
      <BaseDialog.Trigger
        render={trigger}
        onClick={(e) => {
          captureOrigin(e.currentTarget as HTMLElement);
        }}
      />

      <AnimatePresence>
        {open ? (
          <BaseDialog.Portal keepMounted>
            <BaseDialog.Backdrop
              render={
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: prefersReducedMotion ? 0.08 : 0.16 }}
                  className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] dark:bg-black/65"
                />
              }
            />

            <BaseDialog.Popup
              render={
                <motion.div
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          x: origin.x,
                          y: origin.y,
                          scaleX: origin.scaleX,
                          scaleY: origin.scaleY,
                          borderRadius: 12,
                        }
                  }
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : {
                          opacity: 1,
                          x: 0,
                          y: 0,
                          scaleX: 1,
                          scaleY: 1,
                          borderRadius: 16,
                        }
                  }
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          x: origin.x * 0.6,
                          y: origin.y * 0.6,
                          scale: 0.9,
                        }
                  }
                  transition={
                    prefersReducedMotion ? { duration: 0.1 } : MORPH_SPRING
                  }
                  className={cn(
                    "fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100vw-1.5rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain bg-bg p-5 text-fg shadow-[var(--shadow-tactile-raised)] outline-none sm:p-6",
                    className,
                  )}
                />
              }
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <BaseDialog.Title className="text-base font-semibold tracking-tight text-fg">
                    {title}
                  </BaseDialog.Title>
                  {description ? (
                    <BaseDialog.Description className="text-sm text-muted-foreground">
                      {description}
                    </BaseDialog.Description>
                  ) : null}
                </div>
                <BaseDialog.Close
                  aria-label="Close dialog"
                  className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-surface hover:text-fg focus-visible:shadow-[var(--focus-ring)] sm:size-8"
                >
                  <XIcon className="size-4" aria-hidden="true" />
                </BaseDialog.Close>
              </div>

              <div className="mt-4 text-sm text-body">{children}</div>

              {footer ? (
                <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
                  {footer}
                </div>
              ) : null}
            </BaseDialog.Popup>
          </BaseDialog.Portal>
        ) : null}
      </AnimatePresence>
    </BaseDialog.Root>
  );
}
