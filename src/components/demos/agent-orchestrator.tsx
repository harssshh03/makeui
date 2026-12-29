"use client";

import * as React from "react";

import { AgentOrchestrator, type OrchestratorAgent } from "@/components/ui/agent-orchestrator";

const TEAM = [
  { id: "read", name: "Reader", task: "Go through 60 customer interviews", output: "Eleven people asked for offline maps. Nobody mentioned the new tabs." },
  { id: "count", name: "Analyst", task: "Check it against real usage", output: "People who lose signal come back 40% less often the week after." },
  { id: "price", name: "Planner", task: "Estimate the work", output: "Two people, about five weeks. Map tiles are most of it." },
  { id: "write", name: "Writer", task: "Turn it into a one-page brief", output: "“Maps that work without a signal.” One page, three risks, a date." },
];

export default function Demo() {
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    if (tick >= 6) return;
    const timer = setTimeout(() => setTick(tick + 1), 1700);
    return () => clearTimeout(timer);
  }, [tick]);

  // The writer waits for the other three.
  const ends = [2, 3, 4, 6];
  const agents: OrchestratorAgent[] = TEAM.map((a, i) => {
    const begun = i < 3 || tick >= 4;
    return { ...a, state: tick >= ends[i]! ? "done" : begun ? "working" : "waiting", output: tick >= ends[i]! ? a.output : undefined };
  });

  return <AgentOrchestrator lead="Lead agent" goal="What should we build next?" agents={agents} />;
}
