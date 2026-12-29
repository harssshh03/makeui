"use client";

import * as React from "react";

import { AgentStatus, type AgentState } from "@/components/ui/agent-status";
import { Btn, Choice } from "@/components/ui/kit";

const STATES: { value: AgentState; label: string }[] = [
  { value: "listening", label: "Listening" },
  { value: "thinking", label: "Thinking" },
  { value: "working", label: "Working" },
  { value: "asking", label: "Asking" },
  { value: "done", label: "Done" },
];

export default function Demo() {
  const [state, setState] = React.useState<AgentState>("listening");
  const [touched, setTouched] = React.useState(false);

  React.useEffect(() => {
    if (touched || state === "asking") return;
    const timer = setTimeout(() => {
      const at = STATES.findIndex((s) => s.value === state);
      setState(STATES[(at + 1) % STATES.length]!.value);
    }, 2100);
    return () => clearTimeout(timer);
  }, [state, touched]);

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="grid h-36 place-items-center">
        <AgentStatus state={state} detail={state === "asking" ? "The table for 7 PM is gone. Is 8:15 all right?" : undefined}>
          {state === "asking" ? (
            <>
              <Btn size="sm" tone="solid" onClick={() => setState("done")}>8:15 is fine</Btn>
              <Btn size="sm" onClick={() => setState("working")}>Look again</Btn>
            </>
          ) : null}
        </AgentStatus>
      </div>
      <Choice
        label="State"
        options={STATES}
        value={state}
        onValueChange={(next) => {
          setTouched(true);
          setState(next);
        }}
      />
    </div>
  );
}
