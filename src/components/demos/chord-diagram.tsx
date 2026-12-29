"use client";

import { ChordDiagram } from "@/components/ui/chord-diagram";
import { Panel, PanelHead } from "@/components/ui/kit";

export default function Demo() {
  return (
    <Panel className="max-w-104">
      <PanelHead title="Who helps whom" note="Hours lent between teams this month" className="mb-3" />
      <ChordDiagram
        title="Hours lent between teams"
        names={["Design", "Web", "Phone", "Data", "Support"]}
        format={(v) => `${v} h`}
        matrix={[
          [0, 34, 26, 6, 12],
          [18, 0, 22, 14, 8],
          [12, 20, 0, 9, 6],
          [4, 26, 12, 0, 18],
          [16, 10, 14, 5, 0],
        ]}
      />
    </Panel>
  );
}
