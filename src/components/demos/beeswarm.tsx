"use client";

import { Beeswarm } from "@/components/ui/beeswarm";
import { Panel, PanelHead } from "@/components/ui/kit";

const TIMES = [18, 21, 22, 24, 24, 25, 26, 26, 27, 27, 28, 28, 28, 29, 29, 30, 30, 31, 31, 31, 32, 32, 33, 33, 34, 34, 35, 35, 36, 37, 37, 38, 39, 40, 41, 42, 43, 45, 46, 48, 50, 53, 56, 61];
const RUNNERS = TIMES.map((value, i) => ({ label: `Runner ${i + 1}`, value, mark: [3, 11, 17, 24, 36].includes(i) }));

export default function Demo() {
  return (
    <Panel className="max-w-110">
      <PanelHead title="Round the lake, five kilometres" note="Forty-four runners, one dot each" className="mb-4" />
      <Beeswarm title="Minutes" dots={RUNNERS} marked="Harbor club" format={(v) => `${v} min`} />
    </Panel>
  );
}
