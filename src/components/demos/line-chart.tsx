"use client";

import { Panel, PanelHead } from "@/components/ui/kit";
import { LineChart } from "@/components/ui/line-chart";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LINES = [
  { label: "Coffee", values: [420, 460, 440, 510, 480, 430, 390, 400, 520, 590, 640, 690] },
  { label: "Iced tea", values: [60, 70, 120, 210, 340, 480, 610, 580, 360, 190, 110, 80] },
];

export default function Demo() {
  return (
    <Panel className="max-w-110">
      <PanelHead title="Cups a week" note="Iced tea wins from June to August" className="mb-5" />
      <LineChart title="Cups a week" steps={MONTHS} series={LINES} />
    </Panel>
  );
}
