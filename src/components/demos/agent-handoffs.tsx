"use client";

import * as React from "react";

import { AgentHandoffs, type Handoff } from "@/components/ui/agent-handoffs";
import { Btn } from "@/components/ui/kit";

const ALL: Handoff[] = [
  { id: "1", name: "Front desk", role: "answers first", did: "Saw that it is about money", passed: ["Order 20418", "Two photos of a torn sleeve"], took: "4s" },
  { id: "2", name: "Money helper", role: "refunds", did: "Checked the order and the date", passed: ["Refund of $48 is allowed", "Bought 12 days ago"], took: "9s" },
  { id: "3", name: "Mina Okafor", role: "a person", did: "Said yes to the refund", passed: ["Send a new jacket too"], took: "3m" },
  { id: "4", name: "Letter writer", role: "writes back", did: "Writing to Ruth" },
];

export default function Demo() {
  const [n, setN] = React.useState(3);
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
      <AgentHandoffs task="Torn rain jacket" steps={ALL.slice(0, n)} />
      <Btn tone="quiet" onClick={() => setN(n < ALL.length ? n + 1 : 1)}>
        {n < ALL.length ? "Pass it on" : "Start again"}
      </Btn>
    </div>
  );
}
