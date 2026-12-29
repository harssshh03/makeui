"use client";

import * as React from "react";
import { AnimatePresence, Reorder, useDragControls } from "motion/react";
import { DotsSixVerticalIcon, PlusIcon, XIcon } from "@phosphor-icons/react";

import { Btn, Mark, Panel, PanelHead, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface PlanStep {
  id: string;
  text: string;
  minutes: number;
}

export interface AgentPlanProps {
  /** What the plan is for. */
  goal: string;
  /** Each has an id and text. */
  steps: PlanStep[];
  /** Called when a step is edited, moved or dropped. */
  onStepsChange: (steps: PlanStep[]) => void;
  /** The agent waits for this before it does anything. */
  onStart?: (steps: PlanStep[]) => void;
  /** Index of the step being worked on, once it has started. */
  current?: number;
  className?: string;
}

function Row({
  step,
  index,
  current,
  onText,
  onRemove,
  onMove,
}: {
  step: PlanStep;
  index: number;
  current?: number;
  onText: (text: string) => void;
  onRemove: () => void;
  onMove: (by: number) => void;
}) {
  const drag = useDragControls();
  const spring = useSettle();
  const started = current !== undefined;
  return (
    <Reorder.Item
      value={step}
      dragListener={false}
      dragControls={drag}
      transition={spring}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      whileDrag={{ scale: 1.02, zIndex: 5 }}
      className="group/step relative flex min-h-11 items-center gap-2 rounded-xl bg-surface py-1 pr-1.5 pl-1.5"
    >
      {started ? (
        <Mark state={index < current ? "done" : index === current ? "working" : "waiting"} className="mx-1" />
      ) : (
        <button
          type="button"
          aria-label={`Move step ${index + 1}. Use the up and down keys.`}
          onPointerDown={(e) => drag.start(e)}
          onKeyDown={(e) => {
            if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
            e.preventDefault();
            onMove(e.key === "ArrowUp" ? -1 : 1);
          }}
          className="grid h-8 w-6 shrink-0 cursor-grab touch-none place-items-center rounded-lg border-0 bg-transparent text-muted-foreground outline-none hover:text-fg focus-visible:shadow-[var(--focus-ring)] active:cursor-grabbing"
        >
          <DotsSixVerticalIcon weight="bold" className="size-4" aria-hidden="true" />
        </button>
      )}
      <input
        value={step.text}
        readOnly={started}
        onChange={(e) => onText(e.target.value)}
        aria-label={`Step ${index + 1}`}
        className={cn(
          "h-8 min-w-0 flex-1 truncate rounded-md border-0 bg-transparent px-1 text-base outline-none focus-visible:shadow-none sm:text-sm",
          started && index > current && "text-body",
        )}
      />
      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{step.minutes} min</span>
      {started ? (
        <span className="w-1" />
      ) : (
        <button
          type="button"
          aria-label={`Remove step ${index + 1}`}
          onClick={onRemove}
          className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-muted-foreground outline-none hover:bg-accent hover:text-fg focus-visible:shadow-[var(--focus-ring)]"
        >
          <XIcon weight="bold" className="size-3" aria-hidden="true" />
        </button>
      )}
    </Reorder.Item>
  );
}

/** The agent says what it is about to do. Edit it, reorder it, then let it start. */
export function AgentPlan({ goal, steps, onStepsChange, onStart, current, className }: AgentPlanProps) {
  const [draft, setDraft] = React.useState("");
  const started = current !== undefined;
  const total = steps.reduce((sum, s) => sum + s.minutes, 0);
  const move = (from: number, by: number) => {
    const to = from + by;
    if (to < 0 || to >= steps.length) return;
    const next = [...steps];
    next.splice(to, 0, ...next.splice(from, 1));
    onStepsChange(next);
  };

  return (
    <Panel data-slot="agent-plan" className={className}>
      <PanelHead title={goal} note={`${steps.length} steps, about ${total} minutes`} className="mb-4" />
      <Reorder.Group axis="y" values={steps} onReorder={onStepsChange} className="m-0 list-none space-y-1.5 p-0">
        <AnimatePresence initial={false}>
          {steps.map((step, i) => (
            <Row
              key={step.id}
              step={step}
              index={i}
              current={current}
              onText={(text) => onStepsChange(steps.map((s) => (s === step ? { ...s, text } : s)))}
              onRemove={() => onStepsChange(steps.filter((s) => s !== step))}
              onMove={(by) => move(i, by)}
            />
          ))}
        </AnimatePresence>
      </Reorder.Group>
      {started ? null : (
        <form
          className="mt-1.5 flex min-h-11 items-center gap-2 px-1.5"
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim()) return;
            onStepsChange([...steps, { id: crypto.randomUUID(), text: draft.trim(), minutes: 2 }]);
            setDraft("");
          }}
        >
          <PlusIcon weight="bold" className="mx-1 size-4 text-muted-foreground" aria-hidden="true" />
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-label="Add a step"
            placeholder="Add a step"
            className="h-8 min-w-0 flex-1 border-0 bg-transparent px-1 text-base outline-none placeholder:text-muted-foreground focus-visible:shadow-none sm:text-sm"
          />
          <Btn type="submit" tone="solid" disabled={!steps.length} onClick={(e) => {
            if (draft.trim()) return;
            e.preventDefault();
            onStart?.(steps);
          }}>
            {draft.trim() ? "Add" : "Start"}
          </Btn>
        </form>
      )}
    </Panel>
  );
}
