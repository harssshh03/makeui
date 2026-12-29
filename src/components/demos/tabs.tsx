"use client";

import * as React from "react";

import { Panel } from "@/components/ui/kit";
import { Tabs } from "@/components/ui/tabs";

const list = (rows: [string, string][]) => (
  <ul className="m-0 flex list-none flex-col p-0">
    {rows.map(([name, note]) => (
      <li key={name} className="flex h-12 items-center justify-between px-3.5">
        <span className="font-medium">{name}</span>
        <span className="text-[13px] text-muted-foreground">{note}</span>
      </li>
    ))}
  </ul>
);

export default function Demo() {
  const [tab, setTab] = React.useState("open");
  return (
    <Panel className="h-60 max-w-96 p-2.5">
      <Tabs
        label="Orders"
        value={tab}
        onValueChange={setTab}
        tabs={[
          { value: "open", label: "On the way", count: 3, content: list([["Linen shirt", "Tomorrow"], ["Desk lamp", "Thursday"], ["Six glasses", "Friday"]]) },
          { value: "done", label: "Arrived", count: 12, content: list([["Wool blanket", "2 October"], ["Teapot", "18 September"]]) },
          { value: "back", label: "Sent back", content: list([["Walking boots", "Too small"]]) },
        ]}
      />
    </Panel>
  );
}
