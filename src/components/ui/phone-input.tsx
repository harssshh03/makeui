"use client";

import * as React from "react";
import { Select as BaseSelect } from "@base-ui/react/select";
import { motion } from "motion/react";
import { CaretDownIcon, CheckIcon } from "@phosphor-icons/react";

import { pop, popup } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface PhoneCountry {
  /** Two letters, such as GB. */
  code: string;
  name: string;
  /** Digits after the plus. */
  dial: string;
  /** One # for each digit. */
  mask: string;
}

export interface PhoneInputProps {
  /** Full number with a plus, such as +442071234567. */
  value: string;
  onValueChange: (value: string) => void;
  /** Countries to offer. */
  countries?: PhoneCountry[];
  label?: string;
  className?: string;
}

const COUNTRIES: PhoneCountry[] = [
  { code: "BR", name: "Brazil", dial: "55", mask: "## ##### ####" },
  { code: "FR", name: "France", dial: "33", mask: "# ## ## ## ##" },
  { code: "DE", name: "Germany", dial: "49", mask: "### ########" },
  { code: "IN", name: "India", dial: "91", mask: "##### #####" },
  { code: "JP", name: "Japan", dial: "81", mask: "## #### ####" },
  { code: "NG", name: "Nigeria", dial: "234", mask: "### ### ####" },
  { code: "SE", name: "Sweden", dial: "46", mask: "## ### ## ##" },
  { code: "GB", name: "United Kingdom", dial: "44", mask: "#### ######" },
  { code: "US", name: "United States", dial: "1", mask: "### ### ####" },
];

const fill = (digits: string, mask: string) => {
  let out = "";
  let i = 0;
  for (const c of mask) {
    if (i >= digits.length) break;
    out += c === "#" ? digits[i++] : c;
  }
  return out;
};

/** Paste a whole number and it finds the country by itself. */
export function PhoneInput({ value, onValueChange, countries = COUNTRIES, label = "Phone number", className }: PhoneInputProps) {
  const [picked, setPicked] = React.useState<string | null>(null);
  const plain = value.replace(/\D/g, "");
  const match = [...countries].sort((a, b) => b.dial.length - a.dial.length).find((c) => plain.startsWith(c.dial));
  const country = countries.find((c) => c.code === picked && plain.startsWith(c.dial)) ?? match ?? countries[0]!;
  const rest = plain.startsWith(country.dial) ? plain.slice(country.dial.length) : plain;
  const size = country.mask.replace(/[^#]/g, "").length;
  const full = rest.length === size;

  const write = (typed: string) => {
    const digits = typed.replace(/\D/g, "");
    if (typed.trim().startsWith("+")) return onValueChange(`+${digits}`);
    onValueChange(`+${country.dial}${digits.replace(/^0/, "").slice(0, size)}`);
  };

  return (
    <div
      data-slot="phone-input"
      className={cn("flex h-12 w-full items-center rounded-2xl bg-accent pr-4 pl-1.5 text-sm text-fg transition-[background-color,box-shadow] duration-150 has-[input:focus-visible]:bg-brand/10", className)}
    >
      <BaseSelect.Root
        value={country.code}
        onValueChange={(code) => {
          const next = countries.find((c) => c.code === code);
          if (!next) return;
          setPicked(next.code);
          onValueChange(`+${next.dial}${rest}`);
        }}
      >
        <BaseSelect.Trigger
          aria-label={`Country, ${country.name}`}
          className="flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border-0 bg-transparent px-2.5 text-fg outline-none transition-colors hover:bg-accent focus-visible:shadow-[var(--focus-ring)]"
        >
          <span className="font-medium">{country.code}</span>
          <CaretDownIcon weight="bold" className="size-3 text-muted-foreground" />
        </BaseSelect.Trigger>
        <BaseSelect.Portal>
          <BaseSelect.Positioner sideOffset={8} align="start" alignItemWithTrigger={false} className="z-50">
            <BaseSelect.Popup className={cn(popup, "max-h-72 min-w-56 overflow-y-auto")}>
              {countries.map((c) => (
                <BaseSelect.Item
                  key={c.code}
                  value={c.code}
                  className="flex h-9 cursor-pointer items-center gap-3 rounded-[10px] px-2.5 outline-none select-none data-highlighted:bg-accent"
                >
                  <span className="w-6 text-xs font-medium text-muted-foreground">{c.code}</span>
                  <BaseSelect.ItemText className="flex-1">{c.name}</BaseSelect.ItemText>
                  <span className="text-muted-foreground tabular-nums">+{c.dial}</span>
                </BaseSelect.Item>
              ))}
            </BaseSelect.Popup>
          </BaseSelect.Positioner>
        </BaseSelect.Portal>
      </BaseSelect.Root>
      <span aria-hidden="true" className="pr-2 pl-1 text-muted-foreground tabular-nums">
        +{country.dial}
      </span>
      <input
        type="tel"
        autoComplete="tel"
        aria-label={label}
        placeholder={country.mask.replace(/#/g, "0")}
        value={fill(rest, country.mask)}
        onChange={(e) => write(e.target.value)}
        className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-base text-fg tabular-nums outline-none placeholder:text-line-strong sm:text-sm"
      />
      <motion.span initial={false} animate={{ opacity: full ? 1 : 0, scale: full ? 1 : 0.5 }} transition={pop} className="text-success">
        <CheckIcon weight="bold" className="size-4" />
      </motion.span>
    </div>
  );
}
