"use client";

import * as React from "react";

import { ActivityRings } from "@/components/ui/activity-rings";
import { Btn, Panel } from "@/components/ui/kit";

export default function Demo() {
  const [walked, setWalked] = React.useState(5.4);
  return (
    <Panel className="flex max-w-96 flex-col gap-5">
      <ActivityRings
        rings={[
          { label: "Walked", value: walked, goal: 6, unit: "km" },
          { label: "Read", value: 24, goal: 40, unit: "min" },
          { label: "Slept", value: 6.5, goal: 8, unit: "h" },
        ]}
      />
      <Btn onClick={() => setWalked(walked > 8 ? 2 : Math.round((walked + 1.2) * 10) / 10)}>Walk a little more</Btn>
    </Panel>
  );
}
