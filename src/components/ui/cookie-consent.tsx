"use client";

import * as React from "react";
import { CookieIcon } from "@phosphor-icons/react";

import { Btn, Fold, Panel, Swap, Toggle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface CookieKind {
  id: string;
  name: string;
  note: string;
}

export interface CookieConsentProps {
  /** Kinds that can be refused. The ones the site needs are not a choice, so they are not listed. */
  kinds: CookieKind[];
  /** Runs with the ids they agreed to. An empty list is a no. */
  onChoose: (allowed: string[]) => void;
  /** Where to read more. */
  href?: string;
  className?: string;
}

/** Yes and no have the same size and the same weight. Nothing is ticked beforehand. */
export function CookieConsent({ kinds, onChoose, href = "#cookies", className }: CookieConsentProps) {
  const id = React.useId();
  const [open, setOpen] = React.useState(false);
  const [on, setOn] = React.useState<string[]>([]);
  return (
    <Panel aria-label="Cookies" data-slot="cookie-consent" className={cn("max-w-88 shadow-[var(--shadow-tactile-raised)]", className)}>
      <div className="flex items-start gap-3.5">
        <CookieIcon weight="fill" className="mt-0.5 size-7 shrink-0 text-[#c98a4b]" />
        <p className="m-0 leading-snug text-body">
          <span className="block text-[15px] font-semibold text-fg">May we count visits?</span>
          It tells us which pages help. We never sell it.{" "}
          <a href={href} className="text-fg underline decoration-line-strong underline-offset-3">
            Read more
          </a>
        </p>
      </div>
      <Fold open={open} id={id} className="pt-4">
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {kinds.map((kind) => (
            <li key={kind.id} className="flex items-center gap-4">
              <span className="flex flex-1 flex-col">
                <span className="font-medium">{kind.name}</span>
                <span className="text-[13px] leading-snug text-muted-foreground">{kind.note}</span>
              </span>
              <Toggle label={kind.name} on={on.includes(kind.id)} onChange={(yes) => setOn(yes ? [...on, kind.id] : on.filter((k) => k !== kind.id))} />
            </li>
          ))}
        </ul>
      </Fold>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Btn className="h-10" onClick={() => onChoose([])}>
          No
        </Btn>
        <Btn className="h-10" onClick={() => onChoose(open ? on : kinds.map((k) => k.id))}>
          <Swap id={open ? "these" : "yes"}>{open ? "Save this" : "Yes"}</Swap>
        </Btn>
      </div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="mx-auto mt-3 block cursor-pointer rounded-md border-0 bg-transparent px-2 py-0.5 text-[13px] text-muted-foreground outline-none transition-colors hover:text-fg focus-visible:shadow-[var(--focus-ring)]"
      >
        {open ? "Never mind" : "Let me choose"}
      </button>
    </Panel>
  );
}
