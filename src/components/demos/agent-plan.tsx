"use client";

import * as React from "react";

import { AgentPlan, type PlanStep } from "@/components/ui/agent-plan";
import { Btn } from "@/components/ui/kit";

const PLAN: PlanStep[] = [
  { id: "a", text: "List every page that mentions the old price", minutes: 2 },
  { id: "b", text: "Rewrite those lines with the new price", minutes: 6 },
  { id: "c", text: "Check the emails and invoices too", minutes: 3 },
  { id: "d", text: "Open one pull request with everything", minutes: 1 },
];

export default function Demo() {
  const [steps, setSteps] = React.useState(PLAN);
  const [current, setCurrent] = React.useState<number>();
  const over = current !== undefined && current >= steps.length;

  React.useEffect(() => {
    if (current === undefined || over) return;
    const timer = setTimeout(() => setCurrent(current + 1), 1400);
    return () => clearTimeout(timer);
  }, [current, over]);

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3">
      <AgentPlan
        goal="Raise the price to $29"
        steps={steps}
        onStepsChange={setSteps}
        onStart={() => setCurrent(0)}
        current={current}
      />
      {over ? <Btn tone="quiet" onClick={() => setCurrent(undefined)}>Edit the plan again</Btn> : null}
    </div>
  );
}
