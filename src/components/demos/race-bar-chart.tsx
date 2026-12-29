"use client";

import { Panel, PanelHead } from "@/components/ui/kit";
import { RaceBarChart } from "@/components/ui/race-bar-chart";

const YEARS = Array.from({ length: 9 }, (_, i) => String(2018 + i));
const TOWNS = [
  { label: "Harbor", values: [410, 430, 390, 470, 560, 640, 700, 790, 860] },
  { label: "Old Town", values: [620, 640, 520, 540, 580, 600, 610, 620, 640] },
  { label: "Mill Lane", values: [180, 240, 260, 340, 470, 590, 720, 830, 940] },
  { label: "Station", values: [540, 560, 380, 410, 480, 520, 560, 590, 600] },
  { label: "Market", values: [330, 350, 300, 360, 400, 440, 470, 520, 560] },
  { label: "East Pier", values: [90, 130, 210, 290, 330, 380, 410, 460, 500] },
  { label: "Hill Road", values: [260, 270, 280, 300, 310, 330, 350, 360, 390] },
];

export default function Demo() {
  return (
    <Panel className="max-w-104">
      <PanelHead title="Bikes parked on a weekday" note="Watch Mill Lane" className="mb-5" />
      <RaceBarChart title="Bikes parked" runners={TOWNS} steps={YEARS} follow="Mill Lane" rows={6} />
    </Panel>
  );
}
