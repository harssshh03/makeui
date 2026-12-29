"use client";

import * as React from "react";
import { FileTextIcon } from "@phosphor-icons/react";

import { AgentRun, type RunStep } from "@/components/ui/agent-run";
import { Btn } from "@/components/ui/kit";

const STEPS: RunStep[] = [
  { id: "read", doing: "Reading 42 replies", did: "Read 42 replies", tool: "forms.read", seconds: 3 },
  { id: "group", doing: "Grouping what people said", did: "Found 5 themes", seconds: 3 },
  { id: "check", doing: "Checking the roadmap", did: "Matched 3 of 5", tool: "linear.search", seconds: 3 },
  { id: "write", doing: "Writing one page", did: "Wrote one page", tool: "docs.create", seconds: 3 },
];

export default function Demo() {
  const [elapsed, setElapsed] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const [stopped, setStopped] = React.useState(false);
  const current = Math.min(STEPS.length, Math.floor(elapsed / 3));
  const over = current >= STEPS.length;

  React.useEffect(() => {
    if (paused || stopped || over) return;
    const timer = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [over, paused, stopped]);

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3">
      <AgentRun
        goal="Sum up the spring survey"
        steps={STEPS}
        current={current}
        elapsed={elapsed}
        paused={paused}
        onPausedChange={setPaused}
        stopped={stopped}
        onStop={() => setStopped(true)}
        result={
          <div className="flex items-center gap-3 rounded-2xl bg-surface p-3">
            <FileTextIcon weight="duotone" className="size-8 text-brand" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">Spring survey, one page</span>
              <span className="block truncate text-[13px] text-muted-foreground">Offline maps came up most, 11 times</span>
            </span>
          </div>
        }
      />
      {over || stopped ? (
        <Btn
          tone="quiet"
          onClick={() => {
            setElapsed(0);
            setStopped(false);
            setPaused(false);
          }}
        >
          Run it again
        </Btn>
      ) : null}
    </div>
  );
}
