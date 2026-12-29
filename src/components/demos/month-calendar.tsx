"use client";

import * as React from "react";

import { MonthCalendar, type MonthEvent } from "@/components/ui/month-calendar";

export default function Demo() {
  const [events, setEvents] = React.useState<MonthEvent[]>([
    { id: "1", day: "2026-09-02", title: "School talk", time: "10:00", tone: 0 },
    { id: "2", day: "2026-09-04", title: "Star walk", time: "22:30", tone: 2 },
    { id: "3", day: "2026-09-09", title: "Dentist", time: "8:15", tone: 1 },
    { id: "4", day: "2026-09-14", title: "New map", time: "9:00", tone: 0 },
    { id: "5", day: "2026-09-14", title: "Lunch with Leo", time: "12:00", tone: 1 },
    { id: "6", day: "2026-09-14", title: "Swim", time: "18:30", tone: 2 },
    { id: "7", day: "2026-09-17", title: "Boat to Oban", time: "7:40", tone: 0 },
    { id: "8", day: "2026-09-19", title: "Mother’s birthday", tone: 1 },
    { id: "9", day: "2026-09-23", title: "Test in the rain", tone: 0 },
    { id: "10", day: "2026-09-24", title: "Test in the rain", tone: 0 },
    { id: "11", day: "2026-09-29", title: "Pay the harbour", time: "9:00", tone: 1 },
  ]);
  return <MonthCalendar events={events} onChange={setEvents} calendars={["Work", "Home", "Outside"]} today="2026-09-14" />;
}
