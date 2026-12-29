"use client";

import * as React from "react";
import { Select as BaseSelect } from "@base-ui/react/select";
import { CaretUpDownIcon, CheckIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  /** Smaller second line in the list. */
  hint?: string;
  disabled?: boolean;
}

export interface SelectGroup {
  heading: string;
  options: SelectOption[];
}

export interface SelectProps {
  /** A flat list, or groups with headings. */
  options: SelectOption[] | SelectGroup[];
  value: string | null;
  onValueChange: (value: string) => void;
  /** Accessible name. */
  label: string;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
}

const isGrouped = (options: SelectOption[] | SelectGroup[]): options is SelectGroup[] =>
  options.length > 0 && "options" in options[0]!;

function Item({ option }: { option: SelectOption }) {
  return (
    <BaseSelect.Item
      value={option.value}
      disabled={option.disabled}
      className="grid cursor-pointer grid-cols-[1fr_auto] items-center gap-3 rounded-md px-2.5 py-2 text-sm text-body outline-none select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-45 data-[highlighted]:bg-accent data-[highlighted]:text-fg data-[selected]:font-semibold data-[selected]:text-fg"
    >
      <span className="min-w-0">
        <BaseSelect.ItemText className="block truncate">{option.label}</BaseSelect.ItemText>
        {option.hint ? (
          <span className="block truncate text-xs font-normal text-muted-foreground">
            {option.hint}
          </span>
        ) : null}
      </span>
      <BaseSelect.ItemIndicator>
        <CheckIcon weight="bold"
          className="size-4 text-brand-text"
          aria-hidden="true"
        />
      </BaseSelect.ItemIndicator>
    </BaseSelect.Item>
  );
}

/** Dropdown with groups, hints and type-ahead. Submits with forms when given a name. */
export function Select({
  options,
  value,
  onValueChange,
  label,
  placeholder = "Choose one",
  name,
  disabled,
  className,
}: SelectProps) {
  const flat = isGrouped(options) ? options.flatMap((g) => g.options) : options;

  return (
    <BaseSelect.Root
      items={flat}
      value={value}
      onValueChange={(next) => {
        if (next !== null) onValueChange(next);
      }}
      name={name}
      disabled={disabled}
    >
      <BaseSelect.Trigger
        aria-label={label}
        data-slot="select"
        className={cn(
          "inline-flex h-10 w-full min-w-40 cursor-pointer items-center justify-between gap-3 rounded-lg bg-bg px-3 text-left text-sm font-medium text-fg shadow-[var(--shadow-tactile-surface)] outline-none transition-colors hover:bg-surface focus-visible:shadow-[var(--focus-ring)] data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[popup-open]:bg-surface",
          className,
        )}
      >
        <span className="truncate">
          <BaseSelect.Value placeholder={placeholder} />
        </span>
        <BaseSelect.Icon>
          <CaretUpDownIcon weight="bold" className="size-3.5 text-muted-foreground" aria-hidden="true" />
        </BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner
          sideOffset={6}
          alignItemWithTrigger={false}
          className="z-50 outline-none"
        >
          <BaseSelect.Popup className="max-h-[min(20rem,var(--available-height))] min-w-[var(--anchor-width)] origin-[var(--transform-origin)] overflow-y-auto overscroll-contain rounded-xl bg-bg p-1.5 text-fg shadow-[var(--shadow-tactile-raised)] outline-none transition-[scale,opacity] duration-200 ease-[cubic-bezier(.23,1,.32,1)] data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[ending-style]:duration-120 data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0 motion-reduce:transition-none">
            {isGrouped(options)
              ? options.map((group) => (
                  <BaseSelect.Group key={group.heading} className="not-first:mt-1.5">
                    <BaseSelect.GroupLabel className="px-2.5 py-1.5 text-xs text-muted-foreground">
                      {group.heading}
                    </BaseSelect.GroupLabel>
                    {group.options.map((option) => (
                      <Item key={option.value} option={option} />
                    ))}
                  </BaseSelect.Group>
                ))
              : options.map((option) => <Item key={option.value} option={option} />)}
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
