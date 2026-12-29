"use client";

import * as React from "react";

import { ProjectBoard } from "@/components/ui/project-board";

export default function Demo() {
  const [goals, setGoals] = React.useState<React.ComponentProps<typeof ProjectBoard>["goals"]>([
    {
      id: "map",
      name: "A map that works without a signal",
      steps: [
        { name: "Keep the last ten kilometres", done: true, who: "Leo Martin" },
        { name: "Draw dots at night colours", done: true, who: "Sofia Lind" },
        { name: "North stays north", done: false, who: "Leo Martin", late: "2 days" },
        { name: "Walk it with Tom", done: false, who: "Tom Ito" },
      ],
    },
    {
      id: "voice",
      name: "Voice notes",
      steps: [
        { name: "Hold the side key", done: true, who: "Dev Patel" },
        { name: "Understand wind", done: false, who: "Dev Patel" },
        { name: "Ask before keeping sound", done: false, who: "Mina Okafor", late: "Today" },
      ],
    },
    {
      id: "school",
      name: "Something for schools",
      steps: [
        { name: "Talk to Ruth", done: true, who: "Mina Okafor" },
        { name: "One colour for each child", done: true, who: "Sofia Lind" },
        { name: "A price they can pay", done: true, who: "Asha Rao" },
      ],
    },
  ]);
  return (
    <ProjectBoard
      name="Autumn version"
      mood="Mostly on time. The map needs one more good day."
      left={12}
      goals={goals}
      onChange={setGoals}
      news={[
        { who: "Sofia Lind", text: "finished the night colours", when: "An hour ago" },
        { who: "Ruth Cole", text: "tried it with thirty children", when: "This morning" },
        { who: "Leo Martin", text: "found out why north moves", when: "Yesterday" },
      ]}
    />
  );
}
