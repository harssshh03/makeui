"use client";

import * as React from "react";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircleIcon, PlayIcon, PlusIcon, XIcon } from "@phosphor-icons/react";

import { Btn, Glow, Panel, PanelHead, popup, Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface WorkflowKind {
  id: string;
  /** Said before the step: "When", "Only if", "Then". */
  word: string;
  /** What it does, as it reads in the list and in the menu. */
  text: string;
  icon: React.ReactNode;
}

export interface WorkflowStep {
  id: string;
  /** Which of the kinds it is. */
  kind: string;
}

export interface AiWorkflowProps {
  /** Name of the workflow. */
  title: string;
  /** The first one starts it and cannot be taken out. */
  steps: WorkflowStep[];
  /** Called when a step is added or taken out. */
  onStepsChange: (steps: WorkflowStep[]) => void;
  /** Everything that can be a step. */
  kinds: WorkflowKind[];
  /** Index of the step that runs right now. Null when it rests, steps.length when it is through. */
  at?: number | null;
  /** Called by the run button. */
  onRun?: () => void;
  className?: string;
}

/** Reads like a sentence from top to bottom. Every gap holds a plus. */
export function AiWorkflow({ title, steps, onStepsChange, kinds, at = null, onRun, className }: AiWorkflowProps) {
  const spring = useSettle();
  const running = at !== null && at < steps.length;
  const count = React.useRef(0);
  const add = (i: number, kind: string) => onStepsChange([...steps.slice(0, i), { id: `new-${count.current++}-${kind}`, kind }, ...steps.slice(i)]);
  return (
    <Panel data-slot="ai-workflow" className={cn("max-w-sm", className)}>
      <PanelHead title={title} note={running ? "Running" : at === null ? `${steps.length} steps` : "Ran through"}>
        <Btn onClick={onRun} disabled={running}>
          <PlayIcon weight="fill" aria-hidden="true" className="size-3.5" />
          Try it
        </Btn>
      </PanelHead>
      <ol className="m-0 mt-4 list-none p-0">
        <AnimatePresence initial={false}>
          {steps.map((s, i) => {
            const kind = kinds.find((k) => k.id === s.kind);
            const passed = at !== null && i < at;
            const now = at === i;
            return (
              <motion.li key={s.id} layout="position" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={spring} className="overflow-hidden">
                <div className={cn("group/step flex h-14 items-center gap-3 rounded-2xl pr-2 pl-3 transition-colors duration-200", now ? "bg-brand/14" : "bg-surface")}>
                  <span aria-hidden="true" className={cn("grid size-8 shrink-0 place-items-center transition-colors [&_svg]:size-5", now || passed ? "text-brand" : "text-body")}>
                    <Swap id={passed ? "done" : "icon"}>{passed ? <CheckCircleIcon weight="fill" /> : kind?.icon}</Swap>
                  </span>
                  <span className="min-w-0 flex-1 truncate">
                    <span className="text-muted-foreground">{kind?.word}</span> <span className="font-medium">{now ? <Glow>{kind?.text}</Glow> : kind?.text}</span>
                  </span>
                  {i > 0 && !running ? (
                    <Btn size="icon" tone="quiet" aria-label={`Take out: ${kind?.text}`} onClick={() => onStepsChange(steps.filter((x) => x.id !== s.id))} className="opacity-0 group-hover/step:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-60">
                      <XIcon weight="bold" className="size-3" />
                    </Btn>
                  ) : null}
                </div>
                <div className="relative grid h-7 place-items-center">
                  {i < steps.length - 1 ? (
                    <span aria-hidden="true" className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-accent">
                      <motion.span initial={false} animate={{ scaleY: passed ? 1 : 0 }} transition={spring} className="block h-full origin-top bg-brand" />
                    </span>
                  ) : null}
                  {running ? null : (
                    <BaseMenu.Root>
                      <BaseMenu.Trigger aria-label={`Add a step after: ${kind?.text}`} className="relative grid size-5 cursor-pointer place-items-center rounded-full border-0 bg-[color-mix(in_srgb,var(--fg)_9%,var(--bg))] p-0 text-body outline-none transition-[scale,background-color,color] duration-150 after:absolute after:-inset-1.5 hover:scale-115 hover:bg-brand hover:text-white focus-visible:bg-brand focus-visible:text-white data-[popup-open]:bg-brand data-[popup-open]:text-white">
                        <PlusIcon weight="bold" className="size-2.5" />
                      </BaseMenu.Trigger>
                      <BaseMenu.Portal>
                        <BaseMenu.Positioner sideOffset={6} className="z-50">
                          <BaseMenu.Popup className={cn(popup, "w-64")}>
                            {kinds
                              .filter((k) => k.id !== steps[0]?.kind)
                              .map((k) => (
                                <BaseMenu.Item key={k.id} onClick={() => add(i + 1, k.id)} className="flex h-10 cursor-pointer items-center gap-3 rounded-xl px-2.5 outline-none data-[highlighted]:bg-accent [&_svg]:size-4.5 [&_svg]:text-body">
                                  {k.icon}
                                  {k.text}
                                </BaseMenu.Item>
                              ))}
                          </BaseMenu.Popup>
                        </BaseMenu.Positioner>
                      </BaseMenu.Portal>
                    </BaseMenu.Root>
                  )}
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
      <span role="status" className="sr-only">
        {running ? kinds.find((k) => k.id === steps[at]?.kind)?.text : ""}
      </span>
    </Panel>
  );
}
