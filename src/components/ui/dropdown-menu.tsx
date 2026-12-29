"use client";

import * as React from "react";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { CaretRightIcon, CheckIcon } from "@phosphor-icons/react";

import { popup } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export type DropdownMenuEntry =
  /** Something to do. */
  | { type?: "item"; label: string; icon?: React.ReactNode; shortcut?: string; danger?: boolean; disabled?: boolean; onSelect?: () => void }
  /** Something that can be on. */
  | { type: "check"; label: string; checked: boolean; onCheckedChange: (checked: boolean) => void }
  /** A menu inside. */
  | { type: "menu"; label: string; icon?: React.ReactNode; items: DropdownMenuEntry[] }
  /** A small title for what follows. */
  | { type: "title"; label: string }
  | { type: "line" };

export interface DropdownMenuProps {
  /** The button that opens it. */
  children: React.ReactElement;
  items: DropdownMenuEntry[];
  align?: "start" | "center" | "end";
  side?: "top" | "bottom";
}

const row =
  "flex h-9 cursor-pointer items-center gap-2.5 rounded-[10px] pr-2.5 pl-2.5 outline-none select-none data-disabled:cursor-default data-disabled:opacity-45 data-highlighted:bg-accent data-popup-open:bg-accent";

/** Type a letter to jump, or use the arrows. Opens by keyboard with the first item ready. */
export function DropdownMenu({ children, items, align = "start", side = "bottom" }: DropdownMenuProps) {
  return (
    <BaseMenu.Root>
      <BaseMenu.Trigger render={children} />
      <BaseMenu.Portal>
        <BaseMenu.Positioner side={side} align={align} sideOffset={8} className="z-50 outline-none">
          <BaseMenu.Popup data-slot="dropdown-menu" className={cn(popup, "min-w-54")}>
            <DropdownMenuItems items={items} />
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}

/** The rows of a menu. Works inside a context menu too. */
export function DropdownMenuItems({ items }: { items: DropdownMenuEntry[] }) {
  const slot = items.some((i) => i.type === "check" || ("icon" in i && i.icon));
  return items.map((item, i) => {
    if (item.type === "line") return <BaseMenu.Separator key={i} className="mx-2.5 my-1.5 h-px bg-line" />;
    if (item.type === "title") {
      return (
        <div key={i} role="presentation" className="px-2.5 pt-2 pb-1 text-xs font-medium text-muted-foreground">
          {item.label}
        </div>
      );
    }
    if (item.type === "check") {
      return (
        <BaseMenu.CheckboxItem key={i} checked={item.checked} onCheckedChange={item.onCheckedChange} closeOnClick={false} className={row}>
          <span className="grid size-4.5 place-items-center text-brand">
            <BaseMenu.CheckboxItemIndicator>
              <CheckIcon weight="bold" className="size-4" />
            </BaseMenu.CheckboxItemIndicator>
          </span>
          {item.label}
        </BaseMenu.CheckboxItem>
      );
    }
    if (item.type === "menu") {
      return (
        <BaseMenu.SubmenuRoot key={i}>
          <BaseMenu.SubmenuTrigger className={row}>
            {slot ? <span className="grid size-4.5 place-items-center text-muted-foreground">{item.icon}</span> : null}
            <span className="flex-1">{item.label}</span>
            <CaretRightIcon weight="bold" className="size-3 text-muted-foreground" />
          </BaseMenu.SubmenuTrigger>
          <BaseMenu.Portal>
            <BaseMenu.Positioner sideOffset={8} alignOffset={-6} className="z-50 outline-none">
              <BaseMenu.Popup className={cn(popup, "min-w-44")}>
                <DropdownMenuItems items={item.items} />
              </BaseMenu.Popup>
            </BaseMenu.Positioner>
          </BaseMenu.Portal>
        </BaseMenu.SubmenuRoot>
      );
    }
    return (
      <BaseMenu.Item key={i} disabled={item.disabled} onClick={item.onSelect} className={cn(row, item.danger && "text-destructive data-highlighted:bg-destructive/10")}>
        {slot ? <span className={cn("grid size-4.5 place-items-center", item.danger ? "" : "text-muted-foreground")}>{item.icon}</span> : null}
        <span className="flex-1">{item.label}</span>
        {item.shortcut ? <kbd className="pl-4 font-sans text-xs text-muted-foreground">{item.shortcut}</kbd> : null}
      </BaseMenu.Item>
    );
  });
}
