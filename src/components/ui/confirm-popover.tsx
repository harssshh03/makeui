"use client";

import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";

import { Btn, popup, Spin } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ConfirmPopoverProps {
  /** The button that needs a second thought. */
  children: React.ReactElement;
  /** The question. */
  title: string;
  /** What will happen, in one line. */
  note?: string;
  /** Words on the button that does it. */
  confirm?: string;
  /** Words on the button that does not. */
  cancel?: string;
  /** Runs when they are sure. Return a promise and it waits. */
  onConfirm: () => void | Promise<unknown>;
  /** Colours the button red. */
  danger?: boolean;
  side?: "top" | "bottom" | "left" | "right";
}

/** Asks right where the hand already is. Focus starts on the safe answer. */
export function ConfirmPopover({ children, title, note, confirm = "Yes", cancel = "Not now", onConfirm, danger = false, side = "top" }: ConfirmPopoverProps) {
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const safe = React.useRef<HTMLButtonElement>(null);
  return (
    <BasePopover.Root open={open} onOpenChange={(next) => !busy && setOpen(next)}>
      <BasePopover.Trigger render={children} />
      <BasePopover.Portal>
        <BasePopover.Positioner side={side} sideOffset={10} className="z-50">
          <BasePopover.Popup data-slot="confirm-popover" initialFocus={safe} className={cn(popup, "w-64 p-4 text-left")}>
            <BasePopover.Title className="m-0 text-[15px] leading-snug font-semibold">{title}</BasePopover.Title>
            {note ? <BasePopover.Description className="m-0 mt-1 text-[13px] leading-snug text-muted-foreground">{note}</BasePopover.Description> : null}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Btn ref={safe} onClick={() => setOpen(false)}>
                {cancel}
              </Btn>
              <Btn
                tone="solid"
                className={cn(danger && "bg-destructive text-white hover:bg-destructive/90 dark:text-bg")}
                onClick={async () => {
                  setBusy(true);
                  await onConfirm();
                  setBusy(false);
                  setOpen(false);
                }}
              >
                {busy ? <Spin /> : confirm}
              </Btn>
            </div>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
