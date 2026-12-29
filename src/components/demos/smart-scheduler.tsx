"use client";

import * as React from "react";

import { SmartScheduler, type TimeOption } from "@/components/ui/smart-scheduler";

const PEOPLE = ["Asha Rao", "Leo Martin", "Mina Okafor", "Sofia Lind"];
const WEEKS: TimeOption[][] = [
  [
    { id: "thu", day: "Thursday 7 January", time: "10:00 to 10:30", reason: "Free for all four of you" },
    { id: "fri", day: "Friday 8 January", time: "9:30 to 10:00", reason: "Early, but nobody has to move anything" },
    { id: "wed", day: "Wednesday 6 January", time: "15:00 to 15:30", reason: "Soonest. Leo is on the ferry", misses: ["Leo Martin"] },
  ],
  [
    { id: "mon", day: "Monday 11 January", time: "11:00 to 11:30", reason: "Right after the tide report" },
    { id: "tue", day: "Tuesday 12 January", time: "14:00 to 14:30", reason: "Sofia is back from the huts" },
    { id: "thu2", day: "Thursday 14 January", time: "10:00 to 10:30", reason: "Same hour as last time" },
  ],
];

export default function Demo() {
  const [n, setN] = React.useState(0);
  return <SmartScheduler title="Plan the spring trails" people={PEOPLE} options={WEEKS[n % 2]!} onPick={() => undefined} onMore={() => setN(n + 1)} />;
}
