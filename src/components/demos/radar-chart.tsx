"use client";

import { Panel, PanelHead } from "@/components/ui/kit";
import { RadarChart } from "@/components/ui/radar-chart";

export default function Demo() {
  return (
    <Panel className="max-w-104">
      <PanelHead title="Two ways to make coffee" note="Point at a corner for the numbers" className="mb-3" />
      <RadarChart
        title="Taste, from 0 to 100"
        axes={["Body", "Sweet", "Bright", "Clean", "Bitter", "Smell"]}
        shapes={[
          { label: "Pour over", values: [42, 70, 86, 90, 30, 78] },
          { label: "Espresso", values: [94, 60, 48, 40, 72, 88] },
        ]}
      />
    </Panel>
  );
}
