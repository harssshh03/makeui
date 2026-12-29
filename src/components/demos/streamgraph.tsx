"use client";

import { Panel, PanelHead } from "@/components/ui/kit";
import { Streamgraph } from "@/components/ui/streamgraph";

const WEEKS = ["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];

export default function Demo() {
  return (
    <Panel className="max-w-110">
      <PanelHead title="Out of the garden" note="Kilos each month" className="mb-4" />
      <Streamgraph
        title="Kilos each month"
        steps={WEEKS}
        format={(v) => `${v} kg`}
        streams={[
          { label: "Tomatoes", values: [0, 1, 4, 16, 34, 41, 28, 9, 1] },
          { label: "Pumpkin", values: [0, 0, 1, 3, 8, 19, 36, 44, 18] },
          { label: "Salad", values: [4, 14, 22, 24, 16, 12, 14, 10, 4] },
          { label: "Herbs", values: [2, 4, 7, 9, 10, 9, 7, 4, 2] },
        ]}
      />
    </Panel>
  );
}
