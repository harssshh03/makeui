"use client";

import * as React from "react";
import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { siBun, siNpm, siPnpm, siYarn } from "simple-icons";

import { Choice, Swap, useCopy } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface InstallSnippetProps {
  /** Name of the package. */
  name: string;
  /** Add it to a project, or run it once. */
  kind?: "add" | "run";
  className?: string;
}

const TOOLS = {
  pnpm: { icon: siPnpm, add: "pnpm add", run: "pnpm dlx" },
  npm: { icon: siNpm, add: "npm install", run: "npx" },
  yarn: { icon: siYarn, add: "yarn add", run: "yarn dlx" },
  bun: { icon: siBun, add: "bun add", run: "bunx" },
} as const;
type Tool = keyof typeof TOOLS;

/** The command stays the same length on screen, so nothing jumps when you switch. */
export function InstallSnippet({ name, kind = "add", className }: InstallSnippetProps) {
  const [tool, setTool] = React.useState<Tool>("pnpm");
  const { copied, copy } = useCopy();
  const command = `${TOOLS[tool][kind]} ${name}`;
  return (
    <div data-slot="install-snippet" className={cn("w-full max-w-md rounded-2xl bg-bg p-1.5 text-sm text-fg shadow-[var(--shadow-tactile-surface)]", className)}>
      <Choice
        label="Package manager"
        value={tool}
        onValueChange={setTool}
        className="bg-transparent p-0"
        options={(Object.keys(TOOLS) as Tool[]).map((t) => ({
          value: t,
          label: (
            <span className="flex items-center gap-1.5">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-3.5">
                <path d={TOOLS[t].icon.path} />
              </svg>
              {t}
            </span>
          ),
        }))}
      />
      <button
        type="button"
        aria-label={copied ? "Copied" : `Copy ${command}`}
        onClick={() => copy(command)}
        className="mt-1.5 flex h-12 w-full cursor-pointer items-center gap-3 rounded-[10px] border-0 bg-accent pr-3.5 pl-4 text-left font-mono text-[13px] text-fg outline-none transition-[background-color,scale] duration-150 hover:bg-line-strong focus-visible:bg-brand/14 active:scale-[0.99]"
      >
        <span aria-hidden="true" className="text-muted-foreground">
          $
        </span>
        <span className="flex min-w-0 flex-1 gap-[1ch] overflow-hidden whitespace-nowrap">
          <Swap id={tool}>{TOOLS[tool][kind]}</Swap>
          <span className="truncate text-brand-text">{name}</span>
        </span>
        <Swap id={copied ? "yes" : "no"}>{copied ? <CheckIcon weight="bold" className="size-4 text-success" /> : <CopyIcon className="size-4 text-muted-foreground" />}</Swap>
      </button>
    </div>
  );
}
