"use client";

import * as React from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ArrowRightIcon } from "@phosphor-icons/react";

import { Btn, Face, Mark, Panel, PanelHead, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface AgentTask {
  id: string;
  title: string;
  agent: string;
  state: "asking" | "running" | "done";
  /** 0 to 1, while it runs. */
  progress?: number;
  /** The question it has, or what came out of it. */
  note?: string;
}

export interface AgentTasksProps {
  /** Each has an id, title, agent and state. */
  tasks: AgentTask[];
  /** Called when a row is pressed. */
  onOpen?: (task: AgentTask) => void;
  /** Called by the Answer button on a task that needs you. */
  onAnswer?: (task: AgentTask) => void;
  className?: string;
}

const GROUPS = [
  { state: "asking", title: "Needs you" },
  { state: "running", title: "Running" },
  { state: "done", title: "Done" },
] as const;

function Ring({ value }: { value: number }) {
  const r = 8;
  const round = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 20 20" fill="none" role="img" aria-label={`${Math.round(value * 100)}%`} className="size-5 -rotate-90">
      <circle cx="10" cy="10" r={r} strokeWidth="2.6" className="stroke-accent" />
      <circle
        cx="10"
        cy="10"
        r={r}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeDasharray={`${round * value} ${round}`}
        className="stroke-brand transition-[stroke-dasharray] duration-500 motion-reduce:transition-none"
      />
    </svg>
  );
}

/** What all your agents are on. Anything waiting for you floats to the top. */
export function AgentTasks({ tasks, onOpen, onAnswer, className }: AgentTasksProps) {
  const spring = useSettle();
  const id = React.useId();
  const count = (state: AgentTask["state"]) => tasks.filter((t) => t.state === state).length;

  return (
    <Panel data-slot="agent-tasks" className={cn("p-2.5", className)}>
      <PanelHead
        className="px-2.5 pt-1.5 pb-1"
        title="Tasks"
        note={`${count("running")} running, ${count("done")} done`}
      />
      <LayoutGroup id={id}>
        {GROUPS.map(({ state, title }) => {
          const list = tasks.filter((t) => t.state === state);
          return (
            <AnimatePresence key={state} initial={false}>
              {list.length ? (
                <motion.section
                  layout="position"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={spring}
                  className="pt-3"
                >
                  <h4 className="m-0 px-2.5 pb-1 text-xs font-medium text-muted-foreground">{title}</h4>
                  <ul className="m-0 list-none p-0">
                    {list.map((task) => (
                      <motion.li key={task.id} layoutId={`${id}-${task.id}`} layout="position" transition={spring}>
                        <div className="group/task relative flex items-center gap-3 rounded-2xl p-2.5 transition-colors hover:bg-surface">
                          <Face name={task.agent} />
                          <span className="min-w-0 flex-1">
                            <button
                              type="button"
                              onClick={() => onOpen?.(task)}
                              className="block w-full cursor-pointer truncate border-0 bg-transparent p-0 text-left font-medium outline-none after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:shadow-none focus-visible:after:shadow-[var(--focus-ring)]"
                            >
                              {task.title}
                            </button>
                            <span className="block truncate text-[13px] text-muted-foreground">
                              {task.note ?? task.agent}
                            </span>
                          </span>
                          {state === "asking" ? (
                            <Btn size="sm" tone="solid" className="relative z-10" onClick={() => onAnswer?.(task)}>
                              Answer
                            </Btn>
                          ) : state === "running" ? (
                            <Ring value={task.progress ?? 0} />
                          ) : (
                            <span className="grid size-5 place-items-center">
                              <span className="col-start-1 row-start-1 transition-opacity group-hover/task:opacity-0">
                                <Mark state="done" />
                              </span>
                              <ArrowRightIcon
                                weight="bold"
                                aria-hidden="true"
                                className="col-start-1 row-start-1 size-4 opacity-0 transition-opacity group-hover/task:opacity-100"
                              />
                            </span>
                          )}
                        </div>
                      </motion.li>
                    ))}
                  </ul>
                </motion.section>
              ) : null}
            </AnimatePresence>
          );
        })}
      </LayoutGroup>
    </Panel>
  );
}
