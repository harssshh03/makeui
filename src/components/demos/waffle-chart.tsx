"use client";

import { Panel, PanelHead } from "@/components/ui/kit";
import { WaffleChart } from "@/components/ui/waffle-chart";

export default function Demo() {
  return (
    <Panel className="max-w-104">
      <PanelHead title="Out of a hundred letters" note="How fast we answered in September" className="mb-5" />
      <WaffleChart
        title="How fast we answered"
        parts={[
          { label: "Same day", value: 62 },
          { label: "Next day", value: 27 },
          { label: "Later", value: 11 },
        ]}
      />
    </Panel>
  );
}
