"use client";

import * as React from "react";
import { ArrowDownIcon, ArrowElbowDownLeftIcon } from "@phosphor-icons/react";

import { Btn, Choice, Panel, PanelHead, Spin } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ConsoleLine {
  id: string | number;
  time: string;
  kind: "note" | "tool" | "error" | "you";
  text: string;
}

export interface AgentConsoleProps {
  /** Name of the run. */
  title: string;
  /** Each has an id, time, level and text. Add new ones to the end. */
  lines: ConsoleLine[];
  /** Shows that more lines are on their way. */
  running?: boolean;
  /** Called with whatever is typed, to steer the agent while it works. */
  onCommand?: (text: string) => void;
  className?: string;
}

const SHOW = [
  { value: "all", label: "All" },
  { value: "tool", label: "Tools" },
  { value: "error", label: "Errors" },
] as const;

const INK: Record<ConsoleLine["kind"], string> = {
  note: "text-body",
  tool: "text-fg",
  error: "text-destructive",
  you: "text-brand-text",
};

/** A running agent’s log. It follows along until you scroll up, and you can talk back. */
export function AgentConsole({ title, lines, running = false, onCommand, className }: AgentConsoleProps) {
  const box = React.useRef<HTMLOListElement>(null);
  const [show, setShow] = React.useState<(typeof SHOW)[number]["value"]>("all");
  const [follow, setFollow] = React.useState(true);
  const [draft, setDraft] = React.useState("");
  const shown = lines.filter((l) => show === "all" || l.kind === show);

  React.useEffect(() => {
    if (follow && box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [follow, shown.length]);

  return (
    <Panel data-slot="agent-console" className={cn("max-w-xl p-0", className)}>
      <PanelHead
        className="p-4 pb-3 pl-5"
        title={title}
        note={running ? "Running" : `Stopped after ${lines.length} lines`}
        icon={running ? <Spin /> : undefined}
      >
        <Choice label="Show" options={SHOW} value={show} onValueChange={setShow} />
      </PanelHead>

      <div className="relative">
        <ol
          ref={box}
          tabIndex={0}
          aria-label="Log"
          onScroll={(e) => {
            const el = e.currentTarget;
            setFollow(el.scrollHeight - el.scrollTop - el.clientHeight < 24);
          }}
          className="m-0 h-64 list-none overflow-y-auto overscroll-contain bg-surface px-5 py-4 font-mono text-[12.5px] leading-6 focus-visible:shadow-none"
        >
          {shown.map((line) => (
            <li key={line.id} className="grid grid-cols-[auto_1fr] gap-4">
              <time className="text-muted-foreground tabular-nums">{line.time}</time>
              <span className={cn("min-w-0 break-words", INK[line.kind])}>
                {line.kind === "you" ? "You: " : ""}
                {line.text}
              </span>
            </li>
          ))}
          {shown.length ? null : <li className="text-muted-foreground">Nothing here so far.</li>}
        </ol>
        {follow ? null : (
          <Btn
            size="sm"
            tone="solid"
            onClick={() => setFollow(true)}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full shadow-[var(--shadow-tactile-raised)]"
          >
            <ArrowDownIcon weight="bold" className="size-3.5" aria-hidden="true" />
            Latest
          </Btn>
        )}
      </div>

      <form
        className="flex items-center gap-2 p-2.5 pl-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.trim()) return;
          onCommand?.(draft.trim());
          setDraft("");
          setFollow(true);
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          aria-label="Tell the agent something"
          placeholder="Tell it something"
          className="h-9 min-w-0 flex-1 border-0 bg-transparent text-base outline-none placeholder:text-muted-foreground focus-visible:shadow-none sm:text-sm"
        />
        <Btn type="submit" size="icon" aria-label="Send" disabled={!draft.trim()}>
          <ArrowElbowDownLeftIcon weight="bold" className="size-4" aria-hidden="true" />
        </Btn>
      </form>
    </Panel>
  );
}
