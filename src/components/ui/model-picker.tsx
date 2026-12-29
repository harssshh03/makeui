"use client";

import { Menu as BaseMenu } from "@base-ui/react/menu";
import { CaretDownIcon, CheckIcon, CurrencyDollarSimpleIcon, LightningIcon } from "@phosphor-icons/react";

import { popup, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface PickableModel {
  id: string;
  name: string;
  /** What it is good at, in a few words. */
  good: string;
  /** From 1 to 3. */
  fast: 1 | 2 | 3;
  /** From 1 to 3. */
  price: 1 | 2 | 3;
}

export interface ModelPickerProps {
  models: PickableModel[];
  /** Id of the model in use. */
  value: string;
  /** Called with the id of the new one. */
  onValueChange: (id: string) => void;
  className?: string;
}

/** Names mean little, so each one says what it is good at, how fast it is and what it costs. */
export function ModelPicker({ models, value, onValueChange, className }: ModelPickerProps) {
  const now = models.find((m) => m.id === value);
  return (
    <BaseMenu.Root>
      <BaseMenu.Trigger
        data-slot="model-picker"
        aria-label={`Model: ${now?.name}`}
        className={cn("flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border-0 bg-transparent px-3 text-sm font-medium text-fg outline-none transition-colors hover:bg-accent focus-visible:shadow-[var(--focus-ring)] data-[popup-open]:bg-accent", className)}
      >
        <Swap id={value}>{now?.name}</Swap>
        <CaretDownIcon weight="bold" aria-hidden="true" className="size-3 text-muted-foreground" />
      </BaseMenu.Trigger>
      <BaseMenu.Portal>
        <BaseMenu.Positioner align="start" sideOffset={6} className="z-50">
          <BaseMenu.Popup className={cn(popup, "w-78 max-w-[calc(100vw-1rem)]")}>
            <BaseMenu.RadioGroup value={value} onValueChange={(v) => onValueChange(v as string)}>
              {models.map((m) => (
                <BaseMenu.RadioItem key={m.id} value={m.id} closeOnClick className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 outline-none data-[highlighted]:bg-accent">
                  <span className="min-w-0 flex-1 leading-snug">
                    <span className="flex items-center gap-1.5 font-medium">
                      {m.name}
                      <BaseMenu.RadioItemIndicator>
                        <CheckIcon weight="bold" className="size-3.5 text-brand" />
                      </BaseMenu.RadioItemIndicator>
                    </span>
                    <span className="block text-[13px] text-body">{m.good}</span>
                  </span>
                  <span role="img" aria-label={`Speed ${m.fast} of 3, price ${m.price} of 3`} className="flex flex-col items-end gap-1">
                    <span className="flex">
                      {[1, 2, 3].map((n) => (
                        <LightningIcon key={n} weight="fill" className={cn("size-3.5", n <= m.fast ? "text-fg" : "text-line-strong")} />
                      ))}
                    </span>
                    <span className="flex">
                      {[1, 2, 3].map((n) => (
                        <CurrencyDollarSimpleIcon key={n} weight="bold" className={cn("size-3.5", n <= m.price ? "text-fg" : "text-line-strong")} />
                      ))}
                    </span>
                  </span>
                </BaseMenu.RadioItem>
              ))}
            </BaseMenu.RadioGroup>
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}
