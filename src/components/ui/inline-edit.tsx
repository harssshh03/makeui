"use client";

import * as React from "react";
import { CheckIcon } from "@phosphor-icons/react";

import { Spin, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface InlineEditProps {
  /** The text on the page. */
  value: string;
  /** Runs when a new text is kept. Return a promise to show that it is saving. */
  onSave: (value: string) => void | Promise<unknown>;
  /** What the text is, for screen readers. */
  label: string;
  /** Set the type here. The field uses the same, so nothing moves. */
  className?: string;
}

/** Text that turns into a field in place. Enter keeps, Escape puts it back. */
export function InlineEdit({ value, onSave, label, className }: InlineEditProps) {
  const [draft, setDraft] = React.useState<string | null>(null);
  const [state, setState] = React.useState<"rest" | "saving" | "saved">("rest");
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const keep = async () => {
    const next = draft?.trim();
    setDraft(null);
    if (!next || next === value) return;
    setState("saving");
    await onSave(next);
    setState("saved");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("rest"), 1400);
  };

  return (
    <span data-slot="inline-edit" className={cn("relative -mx-2 inline-grid max-w-full items-center rounded-lg px-2 py-0.5 text-fg transition-[background-color,box-shadow] duration-150 focus-within:bg-brand/10 hover:not-focus-within:bg-accent", className)}>
      <span aria-hidden="true" className="invisible col-start-1 row-start-1 min-w-8 pr-7 whitespace-pre">
        {draft ?? value}
      </span>
      {draft === null ? (
        <button
          type="button"
          aria-label={`${label}: ${value}. Press to change`}
          onClick={() => setDraft(value)}
          onFocus={(e) => e.currentTarget.matches(":focus-visible") && setDraft(value)}
          className="absolute inset-0 cursor-text truncate border-0 bg-transparent px-2 text-left font-[inherit] text-[length:inherit] leading-[inherit] font-[weight:inherit] tracking-[inherit] text-inherit outline-none"
          style={{ font: "inherit", letterSpacing: "inherit" }}
        >
          {value}
        </button>
      ) : (
        <input
          autoFocus
          aria-label={label}
          value={draft}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => void keep()}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
            if (e.key === "Escape") setDraft(null);
          }}
          className="absolute inset-0 w-full border-0 bg-transparent px-2 text-inherit outline-none"
          style={{ font: "inherit", letterSpacing: "inherit" }}
        />
      )}
      <span role="status" className="pointer-events-none absolute right-2 grid size-4 place-items-center text-muted-foreground">
        <Swap id={draft === null ? state : "typing"}>
          {draft !== null ? null : state === "saving" ? (
            <Spin className="size-4" />
          ) : state === "saved" ? (
            <CheckIcon weight="bold" className="size-4 text-success" />
          ) : null}
        </Swap>
      </span>
    </span>
  );
}
