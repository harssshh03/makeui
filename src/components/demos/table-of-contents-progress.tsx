"use client";

import * as React from "react";

import { Panel } from "@/components/ui/kit";
import { TableOfContentsProgress } from "@/components/ui/table-of-contents-progress";

const TEXT = [
  { id: "bread-start", title: "The start", body: "Flour, water and salt. Nothing else goes in the bowl, and nothing else is needed. Stir until no dry bits are left, cover it and walk away for half an hour." },
  { id: "bread-fold", title: "Folding", body: "Wet your hand. Take one side, pull it up and lay it over the middle. Turn the bowl and do it again, four times in all. The dough will feel rough at first and smooth by the third round. Give it half an hour between rounds." },
  { id: "bread-wait", title: "The long wait", body: "Put the bowl in the fridge until tomorrow. The cold slows everything down, and slow is where the taste comes from." },
  { id: "bread-bake", title: "Baking", body: "Heat the pot until it is almost too hot to look at. Tip the dough in, cut the top once and close the lid. Twenty-five minutes covered, fifteen open. Listen to it when it comes out. It sings." },
];

export default function Demo() {
  const page = React.useRef<HTMLDivElement>(null);
  return (
    <Panel className="flex h-80 max-w-110 gap-5 p-0">
      <TableOfContentsProgress sections={TEXT} scroller={page} minutes={4} className="w-32 shrink-0 py-6 pl-5" />
      <div ref={page} tabIndex={0} role="region" aria-label="Bread" className="flex-1 overflow-y-auto py-6 pr-5 outline-none [scrollbar-width:none]">
        {TEXT.map((part) => (
          <section key={part.id} id={part.id} className="scroll-mt-6 pb-6">
            <h3 className="m-0 mb-1.5 text-[17px] font-semibold tracking-tight">{part.title}</h3>
            <p className="m-0 text-[15px] leading-relaxed text-body">{part.body}</p>
          </section>
        ))}
      </div>
    </Panel>
  );
}
