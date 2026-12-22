"use client";

import * as React from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { AnimatePresence, motion, useDragControls, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

const SHEET_SPRING = { type: "spring", stiffness: 380, damping: 34, mass: 0.9 } as const;

type DrawerContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

const DrawerContext = React.createContext<DrawerContextValue | null>(null);

export interface DrawerProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

export function Drawer({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}: DrawerProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  return (
    <DrawerContext.Provider value={{ open, setOpen }}>
      <BaseDialog.Root open={open} onOpenChange={(next) => setOpen(next)}>
        {children}
      </BaseDialog.Root>
    </DrawerContext.Provider>
  );
}

export function DrawerTrigger({
  children,
  ...props
}: React.ComponentProps<typeof BaseDialog.Trigger>) {
  return <BaseDialog.Trigger {...props}>{children}</BaseDialog.Trigger>;
}

export function DrawerClose({
  children,
  ...props
}: React.ComponentProps<typeof BaseDialog.Close>) {
  return <BaseDialog.Close {...props}>{children}</BaseDialog.Close>;
}

export function DrawerContent({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const ctx = React.useContext(DrawerContext);
  const prefersReducedMotion = useReducedMotion();
  const dragControls = useDragControls();
  const open = ctx?.open ?? false;

  return (
    <AnimatePresence>
      {open ? (
        <BaseDialog.Portal keepMounted>
          <BaseDialog.Backdrop
            render={
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: prefersReducedMotion ? 0.08 : 0.18 }}
                className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] dark:bg-black/65"
              />
            }
          />

          <BaseDialog.Popup
            render={
              <motion.div
                initial={prefersReducedMotion ? { opacity: 0 } : { y: "100%" }}
                animate={prefersReducedMotion ? { opacity: 1 } : { y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { y: "100%" }}
                transition={prefersReducedMotion ? { duration: 0.12 } : SHEET_SPRING}
                drag={prefersReducedMotion ? false : "y"}
                dragControls={dragControls}
                dragListener={false}
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={{ top: 0.08, bottom: 0.65 }}
                onDragEnd={(_e, info) => {
                  if (info.offset.y > 110 || info.velocity.y > 550) {
                    ctx?.setOpen(false);
                  }
                }}
                className={cn(
                  "fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[92dvh] w-full max-w-2xl flex-col rounded-t-2xl border border-b-0 border-line bg-bg text-fg shadow-[var(--shadow-tactile-raised)] outline-none",
                  className,
                )}
              />
            }
          >
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="flex shrink-0 cursor-grab touch-none items-center justify-center py-3 active:cursor-grabbing"
              aria-hidden="true"
            >
              <span className="h-1.5 w-12 rounded-full bg-fg/25" />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              {children}
            </div>
          </BaseDialog.Popup>
        </BaseDialog.Portal>
      ) : null}
    </AnimatePresence>
  );
}

export function DrawerHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex flex-col gap-1 px-6 pt-1 pb-4 text-left", className)}
      {...props}
    />
  );
}

export function DrawerTitle({
  className,
  ...props
}: React.ComponentProps<typeof BaseDialog.Title>) {
  return (
    <BaseDialog.Title
      className={cn("text-base font-semibold tracking-tight text-fg", className)}
      {...props}
    />
  );
}

export function DrawerDescription({
  className,
  ...props
}: React.ComponentProps<typeof BaseDialog.Description>) {
  return (
    <BaseDialog.Description
      className={cn("text-sm text-muted", className)}
      {...props}
    />
  );
}
