"use client";

import * as React from "react";

import { ForkKnifeIcon, MapTrifoldIcon, PencilSimpleIcon, SailboatIcon, SwimmingPoolIcon } from "@phosphor-icons/react";

import { WeekCalendar, type WeekEvent } from "@/components/ui/week-calendar";

export default function Demo() {
  const [events, setEvents] = React.useState<WeekEvent[]>([
    { id: "1", title: "Week start", day: 0, from: 9, to: 9.5, tone: 0 },
    { id: "2", title: "New map", day: 0, from: 10, to: 12.5, tone: 0, mark: <MapTrifoldIcon weight="fill" className="text-chart-1" /> },
    { id: "3", title: "Dentist", day: 1, from: 8.25, to: 9.25, tone: 1 },
    { id: "4", title: "Call with Ruth", day: 1, from: 11, to: 12, tone: 0 },
    { id: "5", title: "Drawing with Sofia", day: 2, from: 9.5, to: 11.5, tone: 0, mark: <PencilSimpleIcon weight="fill" className="text-chart-1" /> },
    { id: "6", title: "Lunch by the water", day: 2, from: 12, to: 13.5, tone: 2, mark: <ForkKnifeIcon weight="fill" className="text-chart-3" /> },
    { id: "7", title: "Test in the rain", day: 3, from: 10, to: 15, tone: 2 },
    { id: "8", title: "Leo asks for help", day: 3, from: 13, to: 14, tone: 0 },
    { id: "9", title: "Look back", day: 4, from: 14, to: 15, tone: 0 },
    { id: "10", title: "Swim", day: 4, from: 16.5, to: 18, tone: 2, mark: <SwimmingPoolIcon weight="fill" className="text-chart-3" /> },
    { id: "11", title: "Boat", day: 5, days: 2, from: 9, to: 13, tone: 1, mark: <SailboatIcon weight="fill" className="text-chart-2" /> },
  ]);
  return <WeekCalendar events={events} onChange={setEvents} monday={new Date(Date.UTC(2026, 8, 14))} now={{ day: 2, hour: 11.8 }} />;
}
