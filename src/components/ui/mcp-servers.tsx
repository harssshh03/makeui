"use client";

import * as React from "react";
import { CaretDownIcon, PencilSimpleIcon } from "@phosphor-icons/react";

import { Btn, Fold, Mark, Panel, PanelHead } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface McpTool {
  name: string;
  on: boolean;
  /** Changes things, not only reads them. */
  writes?: boolean;
}

export interface McpServer {
  id: string;
  name: string;
  /** Where it runs: "This computer" or an address. */
  where: string;
  state: "up" | "trying" | "down";
  /** How fast it answered, in milliseconds. */
  ms?: number;
  tools: McpTool[];
}

export interface McpServersProps {
  servers: McpServer[];
  /** Called when a tool is switched on or off. */
  onToolChange: (server: string, tool: string, on: boolean) => void;
  /** Called to knock on a server that does not answer. */
  onRetry: (server: string) => void;
  className?: string;
}

/** Green answers, red does not. Open one to switch single tools on and off. */
export function McpServers({ servers, onToolChange, onRetry, className }: McpServersProps) {
  const [open, setOpen] = React.useState<string | null>(servers[0]?.id ?? null);
  const live = servers.filter((s) => s.state === "up").reduce((sum, s) => sum + s.tools.filter((t) => t.on).length, 0);
  return (
    <Panel data-slot="mcp-servers" className={cn("p-2.5", className)}>
      <PanelHead className="px-2.5 pt-1.5 pb-1" title="Tool servers" note={`${live} tools ready to use`} />
      <ul className="m-0 list-none p-0">
        {servers.map((s) => {
          const on = open === s.id;
          const count = s.tools.filter((t) => t.on).length;
          return (
            <li key={s.id} className={cn("rounded-2xl transition-colors", on && "bg-surface")}>
              <div className="flex items-center gap-1 pr-2">
                <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : s.id)} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-2xl border-0 bg-transparent px-2.5 py-2.5 text-left text-sm text-fg outline-none focus-visible:bg-brand/12">
                  <Mark state={s.state === "up" ? "done" : s.state === "down" ? "failed" : "working"} />
                  <span className="min-w-0 flex-1 leading-snug">
                    <span className="block truncate font-medium">{s.name}</span>
                    <span className={cn("block truncate text-[13px]", s.state === "down" ? "text-destructive" : "text-muted-foreground")}>
                      {s.state === "down" ? "Does not answer" : s.state === "trying" ? "Knocking" : `${s.where}, ${s.ms ?? 0} ms`}
                    </span>
                  </span>
                  <span className="text-[13px] text-muted-foreground tabular-nums">
                    {count} of {s.tools.length}
                  </span>
                  <CaretDownIcon weight="bold" aria-hidden="true" className={cn("size-3 text-muted-foreground transition-transform duration-200", on && "rotate-180")} />
                </button>
                {s.state === "down" ? (
                  <Btn size="sm" onClick={() => onRetry(s.id)}>
                    Try again
                  </Btn>
                ) : null}
              </div>
              <Fold open={on} className="flex flex-wrap gap-1.5 px-2.5 pb-3 pl-10.5">
                {s.tools.map((t) => (
                  <button
                    key={t.name}
                    type="button"
                    aria-pressed={t.on}
                    onClick={() => onToolChange(s.id, t.name, !t.on)}
                    className={cn(
                      "flex h-8 cursor-pointer items-center gap-1.5 rounded-full border-0 px-3 font-mono text-xs outline-none transition-[background-color,color,scale] duration-150 active:scale-96 focus-visible:shadow-[var(--focus-ring)]",
                      t.on ? "bg-brand/16 text-brand-text" : "bg-accent text-muted-foreground hover:text-fg",
                    )}
                  >
                    {t.name}
                    {t.writes ? <PencilSimpleIcon weight="fill" aria-label="can change things" className="size-3" /> : null}
                  </button>
                ))}
              </Fold>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
