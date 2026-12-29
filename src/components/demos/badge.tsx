"use client";

import * as React from "react";
import { CheckIcon, ClockIcon, XIcon } from "@phosphor-icons/react";

import { Badge } from "@/components/ui/badge";

const STATES = [
  { tone: "careful", mark: "dot", text: "Waiting" },
  { tone: "brand", mark: "live", text: "Being packed" },
  { tone: "good", mark: <CheckIcon weight="bold" />, text: "Delivered" },
] as const;

export default function Demo() {
  const [at, setAt] = React.useState(1);
  const state = STATES[at]!;
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex max-w-80 flex-wrap justify-center gap-2">
        <Badge>Draft</Badge>
        <Badge tone="brand">New</Badge>
        <Badge tone="good" mark="dot">
          Paid
        </Badge>
        <Badge tone="careful" mark={<ClockIcon weight="bold" />}>
          Late
        </Badge>
        <Badge tone="bad" mark={<XIcon weight="bold" />}>
          Failed
        </Badge>
        <Badge size="sm" tone="bad">
          12
        </Badge>
      </div>
      <button
        type="button"
        onClick={() => setAt((at + 1) % STATES.length)}
        className="flex w-72 cursor-pointer items-center justify-between rounded-[20px] border-0 bg-bg px-4 py-3.5 text-sm font-medium text-fg shadow-[var(--shadow-tactile-surface)] outline-none focus-visible:shadow-[var(--focus-ring)]"
      >
        Order 2204
        <Badge tone={state.tone} mark={state.mark}>
          {state.text}
        </Badge>
      </button>
    </div>
  );
}
