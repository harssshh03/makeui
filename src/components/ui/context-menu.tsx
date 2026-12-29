"use client";

import * as React from "react";
import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";

import { DropdownMenuItems, type DropdownMenuEntry } from "@/components/ui/dropdown-menu";
import { popup } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ContextMenuProps {
  /** The area to right click, or press and hold on a phone. */
  children: React.ReactNode;
  /** Same shape as the items of a dropdown menu. */
  items: DropdownMenuEntry[];
  className?: string;
}

/** Opens under the pointer. On a phone, press and hold. */
export function ContextMenu({ children, items, className }: ContextMenuProps) {
  return (
    <BaseContextMenu.Root>
      <BaseContextMenu.Trigger data-slot="context-menu" className={cn("transition-[scale,filter] duration-200 ease-out select-none data-popup-open:scale-[0.985] data-popup-open:brightness-95 motion-reduce:data-popup-open:scale-100", className)}>
        {children}
      </BaseContextMenu.Trigger>
      <BaseContextMenu.Portal>
        <BaseContextMenu.Positioner className="z-50 outline-none">
          <BaseContextMenu.Popup className={cn(popup, "min-w-52")}>
            <DropdownMenuItems items={items} />
          </BaseContextMenu.Popup>
        </BaseContextMenu.Positioner>
      </BaseContextMenu.Portal>
    </BaseContextMenu.Root>
  );
}
