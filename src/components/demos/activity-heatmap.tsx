"use client";

import { ActivityHeatmap } from "@/components/ui/activity-heatmap";
import { Panel, PanelHead } from "@/components/ui/kit";

// More on weekends, less in winter, and a holiday in the middle.
const DAYS = Array.from({ length: 365 }, (_, i) => {
  const wave = Math.sin((i / 365) * Math.PI) * 5 + (i % 7 > 4 ? 3 : 0);
  const luck = ((i * 37) % 11) / 11;
  return luck < 0.25 || (i > 250 && i < 262) ? 0 : Math.max(0, Math.round(wave * luck));
});

export default function Demo() {
  return (
    <Panel className="max-w-3xl">
      <PanelHead title="Out walking" note="Best in the long evenings of summer" className="mb-4" />
      <ActivityHeatmap days={DAYS} from={new Date(2025, 10, 3)} unit="kilometres" />
    </Panel>
  );
}
