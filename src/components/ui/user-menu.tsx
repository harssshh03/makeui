"use client";

import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { SignOutIcon } from "@phosphor-icons/react";

import { Choice, Face, popup } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface UserMenuProps {
  name: string;
  email: string;
  /** Picture. Initials are shown when there is none. */
  src?: string;
  /** Rows above the way out. */
  items: { label: string; icon: React.ReactNode; onSelect?: () => void }[];
  /** How they appear to others. */
  status: "here" | "busy" | "away";
  onStatusChange: (status: "here" | "busy" | "away") => void;
  onSignOut: () => void;
  className?: string;
}

const LOOK = { here: "bg-success", busy: "bg-destructive", away: "bg-line-strong" } as const;

/** One small face in the corner that holds everything about you. */
export function UserMenu({ name, email, src, items, status, onStatusChange, onSignOut, className }: UserMenuProps) {
  const face = (size: string) =>
    src ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt="" className={cn("rounded-full object-cover", size)} />
    ) : (
      <Face name={name} className={size} />
    );
  const row = "flex h-10 cursor-pointer items-center gap-3 rounded-xl px-2.5 outline-none select-none data-highlighted:bg-accent";
  return (
    <BasePopover.Root>
      <BasePopover.Trigger
        data-slot="user-menu"
        aria-label={`Account, ${name}`}
        className={cn("relative cursor-pointer rounded-full border-0 bg-transparent p-0 outline-none transition-[scale] duration-150 focus-visible:shadow-[var(--focus-ring)] active:scale-95 motion-reduce:active:scale-100", className)}
      >
        {face("size-11 text-sm")}
        <span className={cn("absolute right-0 bottom-0 size-3.5 rounded-full shadow-[0_0_0_2.5px_var(--ground)] transition-colors", LOOK[status])} />
      </BasePopover.Trigger>
      <BasePopover.Portal>
        <BasePopover.Positioner align="end" sideOffset={10} className="z-50">
          <BasePopover.Popup className={cn(popup, "w-68 p-2")}>
            <div className="flex items-center gap-3 p-2.5">
              {face("size-10 text-sm")}
              <span className="flex min-w-0 flex-col leading-tight">
                <span className="truncate font-semibold">{name}</span>
                <span className="truncate text-[13px] text-muted-foreground">{email}</span>
              </span>
            </div>
            <Choice
              label="How others see you"
              value={status}
              onValueChange={onStatusChange}
              className="mx-1 mb-2 flex"
              options={(["here", "busy", "away"] as const).map((s) => ({
                value: s,
                label: (
                  <span className="flex items-center gap-1.5 first-letter:uppercase">
                    <span className={cn("size-2 rounded-full", LOOK[s])} />
                    {s === "here" ? "Here" : s === "busy" ? "Busy" : "Away"}
                  </span>
                ),
              }))}
            />
            {items.map((item) => (
              <button key={item.label} type="button" onClick={item.onSelect} className={cn(row, "w-full border-0 bg-transparent text-left text-fg hover:bg-accent focus-visible:bg-accent")}>
                <span className="text-muted-foreground">{item.icon}</span>
                {item.label}
              </button>
            ))}
            <span className="mx-2.5 my-1.5 block h-px bg-line" />
            <button type="button" onClick={onSignOut} className={cn(row, "w-full border-0 bg-transparent text-left text-fg hover:bg-accent focus-visible:bg-accent")}>
              <SignOutIcon className="size-5 text-muted-foreground" />
              Sign out
            </button>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
