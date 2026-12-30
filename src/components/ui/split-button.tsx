"use client";

import { Menu as BaseMenu } from "@base-ui/react/menu";
import { CaretDownIcon, CheckIcon } from "@phosphor-icons/react";

import { popup, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface SplitOption {
  id: string;
  label: string;
  /** What it does, in a few words. */
  hint?: string;
}

export interface SplitButtonProps {
  options: SplitOption[];
  /** Id of the option the big part does. */
  value: string;
  /** Called when another option is picked from the menu. */
  onValueChange: (id: string) => void;
  /** Called when the big part is pressed. */
  onPress: (id: string) => void;
  className?: string;
}

/** The usual action with the others behind an arrow. Your last pick becomes the usual one. */
export function SplitButton({ options, value, onValueChange, onPress, className }: SplitButtonProps) {
  const now = options.find((o) => o.id === value) ?? options[0]!;
  const half = "h-11 cursor-pointer border-0 tactile bg-key text-key-fg text-sm font-medium outline-none transition-colors duration-150 hover:brightness-108 focus-visible:z-10 focus-visible:shadow-[var(--focus-ring)]";
  return (
    <BaseMenu.Root>
      <div data-slot="split-button" className={cn("inline-flex gap-0.5", className)}>
        <button type="button" onClick={() => onPress(now.id)} className={cn(half, "rounded-l-2xl rounded-r-md px-5")}>
          <Swap id={now.id}>{now.label}</Swap>
        </button>
        <BaseMenu.Trigger aria-label="Other ways" className={cn(half, "group/more grid w-10 place-items-center rounded-l-md rounded-r-2xl")}>
          <CaretDownIcon weight="bold" aria-hidden="true" className="size-3.5 transition-transform duration-200 group-data-[popup-open]/more:rotate-180 motion-reduce:transition-none" />
        </BaseMenu.Trigger>
      </div>
      <BaseMenu.Portal>
        <BaseMenu.Positioner align="end" sideOffset={8} className="z-50 outline-none">
          <BaseMenu.Popup className={cn(popup, "w-72")}>
            <BaseMenu.RadioGroup value={value} onValueChange={(next: string) => onValueChange(next)}>
              {options.map((o) => (
                <BaseMenu.RadioItem key={o.id} value={o.id} closeOnClick className="group/o flex cursor-pointer items-start gap-3 rounded-xl px-3 py-2.5 outline-none data-[highlighted]:bg-accent">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{o.label}</span>
                    {o.hint ? <span className="block text-[13px] leading-snug text-muted-foreground">{o.hint}</span> : null}
                  </span>
                  <CheckIcon weight="bold" aria-hidden="true" className="mt-0.5 size-4 opacity-0 group-data-[checked]/o:opacity-100" />
                </BaseMenu.RadioItem>
              ))}
            </BaseMenu.RadioGroup>
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}
