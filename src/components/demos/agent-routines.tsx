"use client";

import * as React from "react";

import { AgentRoutines, type Routine } from "@/components/ui/agent-routines";

const START: Routine[] = [
  {
    id: "brief",
    name: "Morning brief",
    time: "7:30 AM",
    days: [0, 1, 2, 3, 4],
    on: true,
    text: "Reads overnight email and support tickets, then sends five lines on what needs you today.",
    history: [true, true, true, false, true, true, true, true, true, true],
  },
  {
    id: "stock",
    name: "Check stock levels",
    time: "12:00 PM",
    days: [1, 4],
    on: true,
    text: "Finds anything with less than two weeks left and drafts the order. You approve it.",
    history: [true, true, true, true, true, true, true, true],
  },
  {
    id: "tidy",
    name: "Tidy the shared drive",
    time: "6:00 PM",
    days: [4],
    on: false,
    text: "Puts loose files where they belong and lists what it moved.",
    history: [true, false, true, true],
  },
];

export default function Demo() {
  const [routines, setRoutines] = React.useState(START);
  return (
    <AgentRoutines
      routines={routines}
      onRoutinesChange={setRoutines}
      onRun={async (r) => {
        await new Promise((resolve) => setTimeout(resolve, 2200));
        setRoutines((now) => now.map((x) => (x.id === r.id ? { ...x, history: [...x.history.slice(-9), true] } : x)));
      }}
    />
  );
}
