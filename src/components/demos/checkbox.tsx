"use client";

import * as React from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { Panel } from "@/components/ui/kit";

const LETTERS = [
  { id: "orders", name: "Orders", note: "When something ships or arrives" },
  { id: "news", name: "News", note: "Once a month, no more" },
  { id: "tips", name: "Tips", note: "How to look after what you bought" },
];

export default function Demo() {
  const [on, setOn] = React.useState(["orders", "tips"]);
  return (
    <Panel className="flex max-w-72 flex-col gap-4">
      <Checkbox checked={on.length === LETTERS.length} mixed={on.length > 0 && on.length < LETTERS.length} onCheckedChange={(all) => setOn(all ? LETTERS.map((l) => l.id) : [])}>
        All letters
      </Checkbox>
      <div className="ml-1 flex flex-col gap-3.5 pl-7">
        {LETTERS.map((l) => (
          <Checkbox key={l.id} note={l.note} checked={on.includes(l.id)} onCheckedChange={(yes) => setOn(yes ? [...on, l.id] : on.filter((id) => id !== l.id))}>
            {l.name}
          </Checkbox>
        ))}
      </div>
    </Panel>
  );
}
