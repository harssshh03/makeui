"use client";

import * as React from "react";
import { ArrowClockwiseIcon, CaretDownIcon } from "@phosphor-icons/react";

import { Btn, Fold, Glow, Mark, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ToolCallProps {
  /** Name of the tool, as the model calls it. */
  name: string;
  /** Where it is right now. */
  state: "working" | "done" | "failed";
  /** While it runs: "Looking up the order". */
  doing: string;
  /** Afterwards: "Found the order". When it fails, say what went wrong. */
  did: string;
  /** What the model sent. */
  input: Record<string, string | number | boolean>;
  /** What came back. Plain text keeps its line breaks. */
  output?: React.ReactNode;
  /** How long it took, in milliseconds. */
  ms?: number;
  /** Shows a button to try again after it fails. */
  onRetry?: () => void;
  /** Starts with the details showing. */
  defaultOpen?: boolean;
  className?: string;
}

/** One line for a tool the model used. Open it to see what went in and what came out. */
export function ToolCall({
  name,
  state,
  doing,
  did,
  input,
  output,
  ms,
  onRetry,
  defaultOpen = false,
  className,
}: ToolCallProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  const id = React.useId();

  return (
    <div
      data-slot="tool-call"
      data-state={state}
      className={cn(
        "w-full max-w-md rounded-2xl text-left text-sm text-fg transition-[background-color,box-shadow] duration-200",
        open ? "bg-bg shadow-[var(--shadow-tactile-surface)]" : "hover:bg-accent",
        className,
      )}
    >
      <div className="flex items-center gap-1 pr-2">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          className="flex h-11 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-2xl border-0 bg-transparent px-3 text-left outline-none focus-visible:shadow-[var(--focus-ring)]"
        >
          <Mark state={state} />
          <span role="status" className="min-w-0 flex-1 truncate">
            <Swap id={state}>{state === "working" ? <Glow>{doing}</Glow> : did}</Swap>
          </span>
          {ms !== undefined && state === "done" ? (
            <span className="text-xs text-muted-foreground tabular-nums">
              {ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`}
            </span>
          ) : null}
          <CaretDownIcon
            weight="bold"
            aria-hidden="true"
            className={cn(
              "size-3.5 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
              open && "rotate-180",
            )}
          />
        </button>
        {state === "failed" && onRetry ? (
          <Btn size="sm" onClick={onRetry}>
            <ArrowClockwiseIcon weight="bold" className="size-3.5" aria-hidden="true" />
            Try again
          </Btn>
        ) : null}
      </div>
      <Fold open={open} id={id} className="px-3 pb-3">
        <div className="rounded-xl bg-surface p-3.5 font-mono text-[12.5px] leading-relaxed">
          <p className="m-0 pb-2 font-medium">{name}</p>
          <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            {Object.entries(input).map(([key, value]) => (
              <React.Fragment key={key}>
                <dt className="text-muted-foreground">{key}</dt>
                <dd className="m-0 min-w-0 break-words text-body">{String(value)}</dd>
              </React.Fragment>
            ))}
          </dl>
        </div>
        {output && state !== "working" ? (
          <div
            className={cn(
              "mt-1.5 max-h-52 overflow-auto rounded-xl bg-surface p-3.5 font-mono text-[12.5px] leading-relaxed whitespace-pre-wrap",
              state === "failed" ? "text-destructive" : "text-body",
            )}
          >
            {output}
          </div>
        ) : null}
      </Fold>
    </div>
  );
}
