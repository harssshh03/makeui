"use client";

import { FunnelChart } from "@/components/ui/funnel-chart";
import { Panel, PanelHead } from "@/components/ui/kit";

const STEPS = [
  { label: "Looked", value: 8200 },
  { label: "Put in the bag", value: 3120 },
  { label: "Wrote an address", value: 1240 },
  { label: "Paid", value: 1010 },
];

export default function Demo() {
  return (
    <Panel className="max-w-104">
      <PanelHead title="From looking to buying" note="Most people only look" className="mb-5" />
      <FunnelChart title="From looking to buying" steps={STEPS} />
    </Panel>
  );
}
