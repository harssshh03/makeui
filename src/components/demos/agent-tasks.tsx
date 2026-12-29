"use client";

import * as React from "react";

import { AgentTasks, type AgentTask } from "@/components/ui/agent-tasks";

const START: AgentTask[] = [
  { id: "venue", title: "Book a room for the team day", agent: "Event Planner", state: "asking", note: "Is $400 for the garden room fine?" },
  { id: "report", title: "December sales report", agent: "Number Cruncher", state: "running", progress: 0.35, note: "Comparing with last year" },
  { id: "translate", title: "Help pages in Spanish", agent: "Language Desk", state: "running", progress: 0.7, note: "14 of 20 pages" },
  { id: "photos", title: "Alt text for 88 photos", agent: "Media Helper", state: "done", note: "Two are worth a look" },
];

export default function Demo() {
  const [tasks, setTasks] = React.useState(START);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setTasks((now) =>
        now.map((t) => {
          if (t.state !== "running") return t;
          const progress = (t.progress ?? 0) + 0.06;
          return progress >= 1 ? { ...t, state: "done", note: "Ready to read" } : { ...t, progress };
        }),
      );
    }, 1300);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex min-h-[27rem] w-full max-w-md items-start">
      <AgentTasks
        tasks={tasks}
        onAnswer={(task) =>
          setTasks((now) =>
            now.map((t) => (t.id === task.id ? { ...t, state: "running", progress: 0.1, note: "Booking the garden room" } : t)),
          )
        }
      />
    </div>
  );
}
