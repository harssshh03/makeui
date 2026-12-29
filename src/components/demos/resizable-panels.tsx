"use client";

import * as React from "react";
import { NotePencilIcon } from "@phosphor-icons/react";

import { ResizablePanels } from "@/components/ui/resizable-panels";
import { cn } from "@/lib/utils";

const NOTES = ["Morning swim", "Bread, second try", "Names for the boat", "What the tide left"];

export default function Demo() {
  const [on, setOn] = React.useState(1);
  return (
    <ResizablePanels
      className="max-w-110"
      panes={[
        {
          id: "list",
          label: "Notes",
          start: 36,
          min: 14,
          content: (
            <ul className="m-0 flex list-none flex-col gap-0.5 p-1.5">
              {NOTES.map((n, i) => (
                <li key={n}>
                  <button type="button" onClick={() => setOn(i)} className={cn("flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-[10px] border-0 bg-transparent px-2.5 text-left text-fg outline-none transition-colors hover:bg-accent focus-visible:bg-accent", on === i && "bg-brand/12 text-brand-text")}>
                    <NotePencilIcon className="size-4 shrink-0" />
                    <span className="truncate @max-[84px]:hidden">{n}</span>
                  </button>
                </li>
              ))}
            </ul>
          ),
        },
        {
          id: "note",
          label: "Note",
          start: 64,
          min: 40,
          content: (
            <article className="p-5">
              <h3 className="m-0 text-base font-semibold text-balance">{NOTES[on]}</h3>
              <p className="mt-2 mb-0 leading-relaxed text-body">More water this time, and a colder night. It rose slowly and kept its shape when I turned it out.</p>
              <p className="mt-3 mb-0 leading-relaxed text-body">Pull the edge on the left to give the page more room.</p>
            </article>
          ),
        },
      ]}
    />
  );
}
