"use client";

import * as React from "react";

import { GanttTimeline, type GanttTask } from "@/components/ui/gantt-timeline";

export default function Demo() {
  const [tasks, setTasks] = React.useState<GanttTask[]>([
    { id: "1", name: "Talk to ten guides", group: "Find out", who: "Mina Okafor", start: 0, days: 7, done: 1 },
    { id: "2", name: "Walk with two of them", group: "Find out", who: "Asha Rao", start: 5, days: 5, done: 1 },
    { id: "3", name: "First drawings", group: "Make it", who: "Sofia Lind", start: 8, days: 8, done: 0.8 },
    { id: "4", name: "New map", group: "Make it", who: "Leo Martin", start: 11, days: 13, done: 0.35 },
    { id: "5", name: "Voice notes", group: "Make it", who: "Dev Patel", start: 15, days: 11, done: 0.1 },
    { id: "6", name: "Test in the rain", group: "Send it out", who: "Tom Ito", start: 24, days: 5, done: 0 },
    { id: "7", name: "Write the story", group: "Send it out", who: "Mina Okafor", start: 22, days: 8, done: 0 },
    { id: "8", name: "Open the doors", group: "Send it out", who: "Asha Rao", start: 31, days: 2, done: 0 },
  ]);
  return <GanttTimeline title="Autumn version" tasks={tasks} onChange={setTasks} from={new Date(Date.UTC(2026, 8, 7))} weeks={5} today={14} />;
}
