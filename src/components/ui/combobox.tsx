"use client";

import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { CaretUpDownIcon, CheckIcon, XIcon } from "@phosphor-icons/react";

import { field, popup } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ComboboxOption {
  value: string;
  label: string;
  /** Small text on the right. */
  note?: string;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  /** Value of the chosen option, or null. */
  value: string | null;
  onValueChange: (value: string | null) => void;
  label: string;
  placeholder?: string;
  /** What to say when nothing fits. */
  empty?: string;
  className?: string;
}

/** Type to narrow it down, arrows to move, Enter to choose. */
export function Combobox({ options, value, onValueChange, label, placeholder = "Choose one", empty = "Nothing like that here", className }: ComboboxProps) {
  const chosen = options.find((o) => o.value === value) ?? null;
  return (
    <BaseCombobox.Root items={options} value={chosen} onValueChange={(next) => onValueChange(next?.value ?? null)}>
      <div data-slot="combobox" className={cn("relative w-full text-sm text-fg", className)}>
        <BaseCombobox.Input aria-label={label} placeholder={placeholder} className={cn(field, "h-11 pr-18 pl-3.5")} />
        <span className="absolute inset-y-0 right-1.5 flex items-center">
          <BaseCombobox.Clear
            aria-label="Clear"
            className="grid size-8 cursor-pointer place-items-center rounded-lg border-0 bg-transparent p-0 text-muted-foreground outline-none transition-[opacity,color] hover:text-fg data-[ending-style]:opacity-0 data-[starting-style]:opacity-0"
          >
            <XIcon weight="bold" className="size-3.5" />
          </BaseCombobox.Clear>
          <BaseCombobox.Trigger aria-label="Show all" className="grid size-8 cursor-pointer place-items-center rounded-lg border-0 bg-transparent p-0 text-muted-foreground outline-none transition-colors hover:text-fg">
            <CaretUpDownIcon weight="bold" className="size-4" />
          </BaseCombobox.Trigger>
        </span>
      </div>
      <BaseCombobox.Portal>
        <BaseCombobox.Positioner sideOffset={8} className="z-50 outline-none">
          <BaseCombobox.Popup className={cn(popup, "max-h-[min(18rem,var(--available-height))] w-[var(--anchor-width)] overflow-y-auto overscroll-contain")}>
            <BaseCombobox.Empty className="px-3 py-2.5 text-muted-foreground empty:p-0">{empty}</BaseCombobox.Empty>
            <BaseCombobox.List>
              {(option: ComboboxOption) => (
                <BaseCombobox.Item
                  key={option.value}
                  value={option}
                  className="flex h-9 cursor-pointer items-center gap-2 rounded-[10px] px-2.5 outline-none select-none data-highlighted:bg-accent data-selected:font-medium"
                >
                  <span className="grid size-4 place-items-center text-brand">
                    <BaseCombobox.ItemIndicator>
                      <CheckIcon weight="bold" className="size-3.5" />
                    </BaseCombobox.ItemIndicator>
                  </span>
                  <span className="flex-1 truncate">{option.label}</span>
                  <span className="text-xs font-normal text-muted-foreground">{option.note}</span>
                </BaseCombobox.Item>
              )}
            </BaseCombobox.List>
          </BaseCombobox.Popup>
        </BaseCombobox.Positioner>
      </BaseCombobox.Portal>
    </BaseCombobox.Root>
  );
}
