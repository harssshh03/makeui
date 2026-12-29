"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface MoneyInputProps {
  /** The amount, or null when empty. */
  value: number | null;
  onValueChange: (value: number | null) => void;
  /** Currency code, such as EUR. */
  currency?: string;
  /** Decides the separators and where the sign goes. */
  locale?: string;
  label?: string;
  className?: string;
}

function shape(locale: string, currency: string) {
  const parts = new Intl.NumberFormat(locale, { style: "currency", currency }).formatToParts(12345.6);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    sign: get("currency"),
    group: get("group"),
    dot: get("decimal"),
    first: parts.findIndex((p) => p.type === "currency") === 0,
    cents: get("fraction").length,
  };
}

/** Puts in the separators while you type and keeps the cursor where it was. */
export function MoneyInput({ value, onValueChange, currency = "USD", locale = "en-US", label = "Amount", className }: MoneyInputProps) {
  const { sign, group, dot, first, cents } = React.useMemo(() => shape(locale, currency), [locale, currency]);
  const pretty = React.useCallback(
    (raw: string) => {
      const [whole = "", part] = raw.split(".");
      const grouped = whole.replace(/^0+(?=\d)/, "").replace(/\B(?=(\d{3})+(?!\d))/g, group);
      return part === undefined ? grouped : `${grouped || "0"}${dot}${part.slice(0, cents)}`;
    },
    [cents, dot, group],
  );
  const [text, setText] = React.useState({ raw: value === null ? "" : String(value), value });
  const raw = text.value === value ? text.raw : value === null ? "" : String(value);
  const show = pretty(raw);

  return (
    <label
      data-slot="money-input"
      className={cn(
        "flex w-full cursor-text items-baseline gap-1.5 rounded-2xl bg-accent px-4 py-3 text-fg transition-[background-color,box-shadow] duration-150 focus-within:bg-brand/10",
        !first && "flex-row-reverse justify-end",
        className,
      )}
    >
      <span aria-hidden="true" className="text-xl font-medium text-muted-foreground">
        {sign}
      </span>
      <input
        aria-label={`${label} in ${currency}`}
        inputMode="decimal"
        placeholder={`0${dot}${"0".repeat(cents)}`}
        value={show}
        onChange={(e) => {
          const el = e.currentTarget;
          const right = el.value.slice(el.selectionStart ?? 0).replace(/\D/g, "").length;
          const typed = [...el.value].map((c) => (c === dot || c === "." || c === "," ? (c === group ? "" : ".") : /\d/.test(c) ? c : "")).join("");
          const [whole = "", ...rest] = typed.split(".");
          const next = (rest.length ? `${whole}.${rest.join("").slice(0, cents)}` : whole).slice(0, 13);
          const amount = next === "" || next === "." ? null : Number(next);
          setText({ raw: next, value: amount });
          onValueChange(amount);
          requestAnimationFrame(() => {
            let at = el.value.length;
            for (let seen = 0; at > 0 && seen < right; at--) if (/\d/.test(el.value[at - 1]!)) seen++;
            el.setSelectionRange(at, at);
          });
        }}
        onBlur={() => value !== null && setText({ raw: Number.isInteger(value) ? String(value) : value.toFixed(cents), value })}
        style={{ width: `${Math.max(show.length, cents + 2) + 0.5}ch` }}
        className="max-w-full min-w-0 border-0 bg-transparent p-0 text-3xl font-semibold tracking-tight text-fg tabular-nums outline-none placeholder:text-line-strong"
      />
    </label>
  );
}
