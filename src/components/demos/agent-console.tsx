"use client";

import * as React from "react";

import { AgentConsole, type ConsoleLine } from "@/components/ui/agent-console";

const SCRIPT: Omit<ConsoleLine, "id" | "time">[] = [
  { kind: "note", text: "Goal: find out why checkout got slower on Friday" },
  { kind: "tool", text: "metrics.query checkout_p95 --since 7d" },
  { kind: "note", text: "p95 went from 420 ms to 1.9 s at 14:06" },
  { kind: "tool", text: "git.log --between 13:30 14:10" },
  { kind: "note", text: "3 deploys in that window. Checking each one." },
  { kind: "tool", text: "db.explain orders_by_customer" },
  { kind: "error", text: "Timed out after 10 s. Trying the replica." },
  { kind: "tool", text: "db.explain orders_by_customer --replica" },
  { kind: "note", text: "Full table scan. The index was dropped in deploy 8f21c." },
  { kind: "tool", text: "github.draft_pr “Restore orders index”" },
  { kind: "note", text: "Draft is ready for review. Done." },
];

const stamp = (n: number) => `14:${String(20 + Math.floor((n * 7) / 60)).padStart(2, "0")}:${String((n * 7) % 60).padStart(2, "0")}`;

export default function Demo() {
  const [lines, setLines] = React.useState<ConsoleLine[]>([]);
  const [at, setAt] = React.useState(0);

  const add = (line: Omit<ConsoleLine, "id" | "time">) =>
    setLines((now) => [...now, { ...line, id: now.length, time: stamp(now.length) }]);

  React.useEffect(() => {
    if (at >= SCRIPT.length) return;
    const timer = setTimeout(() => {
      add(SCRIPT[at]!);
      setAt(at + 1);
    }, at ? 1100 : 200);
    return () => clearTimeout(timer);
  }, [at]);

  return (
    <AgentConsole
      title="Slow checkout"
      lines={lines}
      running={at < SCRIPT.length}
      onCommand={(text) => {
        add({ kind: "you", text });
        setTimeout(() => add({ kind: "note", text: "Got it. I’ll keep that in mind." }), 700);
      }}
    />
  );
}
