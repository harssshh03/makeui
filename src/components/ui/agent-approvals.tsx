"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUUpLeftIcon, WarningIcon } from "@phosphor-icons/react";

import { Btn, Face, Fold, Mark, Panel, PanelHead, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ApprovalRequest {
  id: string;
  agent: string;
  /** What it wants to do: "Refund $48.00". */
  action: string;
  ago: string;
  /** The exact values it will use. */
  details: { label: string; value: string }[];
  /** Cannot be undone, so it is never part of "Allow all". */
  risky?: boolean;
}

export interface AgentApprovalsProps {
  /** What it wants to do. The first one is on top. */
  requests: ApprovalRequest[];
  /** Called with the answer to one request. */
  onDecide?: (id: string, allowed: boolean) => void;
  /** Called when an answer is taken back. */
  onUndo?: (id: string) => void;
  className?: string;
}

/** One queue for everything your agents want permission for. A allows, D denies. */
export function AgentApprovals({ requests, onDecide, onUndo, className }: AgentApprovalsProps) {
  const spring = useSettle();
  const [answers, setAnswers] = React.useState<{ id: string; allowed: boolean }[]>([]);
  const [picked, setPicked] = React.useState<string | null>(null);
  const waiting = requests.filter((r) => !answers.some((a) => a.id === r.id));
  const open = waiting.find((r) => r.id === picked) ?? waiting[0];
  const safe = waiting.filter((r) => !r.risky);
  const last = answers.at(-1);

  const decide = (ids: string[], allowed: boolean) => {
    setAnswers((before) => [...before, ...ids.map((id) => ({ id, allowed }))]);
    ids.forEach((id) => onDecide?.(id, allowed));
  };

  return (
    <Panel
      data-slot="agent-approvals"
      aria-label="Approvals"
      className={cn("p-2.5", className)}
      onKeyDown={(e) => {
        if (!open || e.metaKey || e.ctrlKey) return;
        const key = e.key.toLowerCase();
        if (key === "a" || key === "d") decide([open.id], key === "a");
      }}
    >
      <PanelHead
        className="px-2.5 pt-1.5 pb-1"
        title={waiting.length ? `${waiting.length} waiting for you` : "All clear"}
      >
        {safe.length > 1 ? (
          <Btn size="sm" tone="quiet" onClick={() => decide(safe.map((r) => r.id), true)}>
            Allow {safe.length} safe ones
          </Btn>
        ) : null}
      </PanelHead>

      <ul className="m-0 list-none p-0">
        <AnimatePresence initial={false}>
          {waiting.map((r) => {
            const on = r === open;
            return (
              <motion.li
                key={r.id}
                exit={{ height: 0, opacity: 0 }}
                transition={spring}
                className="overflow-hidden"
              >
                <div className={cn("rounded-2xl transition-colors duration-200", on && "bg-surface")}>
                  <button
                    type="button"
                    aria-expanded={on}
                    onClick={() => setPicked(r.id)}
                    className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border-0 bg-transparent p-2.5 text-left outline-none focus-visible:shadow-[var(--focus-ring)]"
                  >
                    <Face name={r.agent} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{r.action}</span>
                      <span className="block truncate text-[13px] text-muted-foreground">
                        {r.agent}, {r.ago}
                      </span>
                    </span>
                    {r.risky ? (
                      <WarningIcon weight="fill" className="size-4.5 text-chart-2" aria-label="Cannot be undone" />
                    ) : null}
                  </button>
                  <Fold open={on} className="px-2.5 pb-2.5">
                    <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 px-11 pt-1 pb-4 text-[13px]">
                      {r.details.map((d) => (
                        <React.Fragment key={d.label}>
                          <dt className="text-muted-foreground">{d.label}</dt>
                          <dd className="m-0 min-w-0 break-words">{d.value}</dd>
                        </React.Fragment>
                      ))}
                    </dl>
                    <div className="flex gap-2 pl-11">
                      <Btn tone="solid" onClick={() => decide([r.id], true)}>
                        Allow <kbd className="font-sans text-xs opacity-60">A</kbd>
                      </Btn>
                      <Btn tone="quiet" onClick={() => decide([r.id], false)}>
                        Deny <kbd className="font-sans text-xs opacity-60">D</kbd>
                      </Btn>
                    </div>
                  </Fold>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      {last ? (
        <div role="status" className="flex h-10 items-center gap-2.5 px-3 text-[13px] text-body">
          <Mark state={last.allowed ? "done" : "failed"} className="size-4" />
          <span className="min-w-0 flex-1 truncate">
            {last.allowed ? "Allowed: " : "Denied: "}
            {requests.find((r) => r.id === last.id)?.action}
          </span>
          <Btn
            size="sm"
            tone="quiet"
            onClick={() => {
              setAnswers(answers.slice(0, -1));
              onUndo?.(last.id);
            }}
          >
            <ArrowUUpLeftIcon weight="bold" className="size-3.5" aria-hidden="true" />
            Undo
          </Btn>
        </div>
      ) : null}
    </Panel>
  );
}
