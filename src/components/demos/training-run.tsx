"use client";

import * as React from "react";

import { TrainingRun } from "@/components/ui/training-run";

const TOTAL = 60;
const wobble = (i: number, k: number) => Math.sin(i * 1.7 + k) * 0.03 + Math.sin(i * 0.61 + k * 2) * 0.03;
const LOSS = Array.from({ length: TOTAL }, (_, i) => 0.32 + 1.9 * Math.exp(-i / 11) + wobble(i, 1) * (0.5 + 12 / (i + 12)));
const CHECK = Array.from({ length: TOTAL }, (_, i) => 0.52 + 1.75 * Math.exp(-i / 10) + Math.max(0, i - 34) * 0.009 + wobble(i, 4));

export default function Demo() {
  const [n, setN] = React.useState(30);
  const [running, setRunning] = React.useState(true);
  React.useEffect(() => {
    if (!running || n >= TOTAL) return;
    const timer = setTimeout(() => setN(n + 1), 420);
    return () => clearTimeout(timer);
  }, [n, running]);
  return <TrainingRun title="Trail names, small model" loss={LOSS.slice(0, n)} check={CHECK.slice(0, n)} total={TOTAL} running={running} onRunningChange={setRunning} onKeep={() => setRunning(false)} />;
}
