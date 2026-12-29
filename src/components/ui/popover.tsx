"use client";

import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";

import { popup } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface PopoverProps {
  /** The button that opens it. */
  children: React.ReactElement;
  /** What is inside. */
  content: React.ReactNode;
  /** Short title, read out when it opens. */
  title?: string;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/** Grows out of its button and gives focus back when it closes. */
export function Popover({ children, content, title, side = "bottom", align = "center", open, onOpenChange, className }: PopoverProps) {
  return (
    <BasePopover.Root open={open} onOpenChange={onOpenChange}>
      <BasePopover.Trigger render={children} />
      <BasePopover.Portal>
        <BasePopover.Positioner side={side} align={align} sideOffset={10} collisionPadding={12} className="z-50">
          <BasePopover.Popup data-slot="popover" className={cn(popup, "w-72 p-4 text-left", className)}>
            {title ? <BasePopover.Title className="m-0 mb-3 text-[15px] font-semibold">{title}</BasePopover.Title> : null}
            {content}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
