"use client";

import { MetricsDashboard, type DashboardMetric } from "@/components/ui/metrics-dashboard";

const wave = (from: number, to: number, shake: number, seed: number) =>
  Array.from({ length: 28 }, (_, i) => from + ((to - from) * i) / 27 + Math.sin(i * 1.7 + seed) * shake + (i % 7 > 4 ? -shake * 1.4 : 0));
const DAYS = Array.from({ length: 28 }, (_, i) => new Date(Date.UTC(2026, 8, i + 1)).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }));
const whole = (v: number) => Math.round(v).toLocaleString("en-US");

const METRICS: DashboardMetric[] = [
  {
    name: "Notes a day",
    now: wave(5200, 7100, 420, 1),
    before: wave(4900, 5300, 380, 2),
    format: whole,
    good: "up",
    why: "School started. Most of the new notes are written between ten and two, by people under twelve.",
    parts: [
      { label: "Schools", value: 2900, change: 64 },
      { label: "Guides", value: 1850, change: 4.1 },
      { label: "Gardens", value: 1400, change: -2.3 },
    ],
  },
  {
    name: "New people",
    now: wave(210, 330, 30, 3),
    before: wave(230, 240, 26, 4),
    format: whole,
    good: "up",
    why: "The story about the stars was shared a lot on the 14th. It faded after four days, but some stayed.",
    parts: [
      { label: "Told by a friend", value: 132, change: 18 },
      { label: "The star story", value: 96, change: 210 },
      { label: "Looking around", value: 60, change: -6.4 },
    ],
  },
  {
    name: "Minutes to answer",
    now: wave(19, 11, 1.6, 5),
    before: wave(18, 20, 1.8, 6),
    format: (v) => `${Math.round(v)}m`,
    good: "down",
    why: "Mina now has help in the mornings. The evenings are still slow.",
    parts: [
      { label: "Morning", value: 6, change: -48 },
      { label: "Afternoon", value: 13, change: -12 },
      { label: "Evening", value: 24, change: 3.5 },
    ],
  },
  {
    name: "Left us",
    now: wave(2.1, 2.6, 0.2, 7),
    before: wave(2.2, 2.1, 0.2, 8),
    format: (v) => `${v.toFixed(1)}%`,
    good: "down",
    why: "Summer people pack up in September, like every year. Nobody named the price as a reason.",
    parts: [
      { label: "Only for summer", value: 1.4, change: 32 },
      { label: "Too many buttons", value: 0.7, change: 0 },
      { label: "Went back to paper", value: 0.3, change: -11 },
    ],
  },
];

export default function Demo() {
  return <MetricsDashboard title="Good morning, Asha" metrics={METRICS} days={DAYS} />;
}
