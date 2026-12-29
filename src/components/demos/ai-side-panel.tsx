"use client";

import * as React from "react";

import { AiSidePanel } from "@/components/ui/ai-side-panel";
import { cn } from "@/lib/utils";

const STAYS: { name: string; photo: string; price: number; note: string; answers: Record<string, string> }[] = [
  {
    name: "Fern Lake Cabin",
    photo: "cabin",
    price: 142,
    note: "Two people, by the water",
    answers: {
      "Is it warm in winter?": "It has a wood stove and thick walls, and guests in January said it was warm by evening. Bring slippers, the floor is stone.",
      "How far is the shop?": "Eleven minutes by car, or forty on foot along the lake. It closes at six.",
    },
  },
  {
    name: "Dune House",
    photo: "shore",
    price: 188,
    note: "Four people, 200 m to the beach",
    answers: {
      "Is it good for kids?": "Yes. The garden is fenced and the beach is shallow for a long way out. The stairs have no gate, though.",
      "Is it windy there?": "Most afternoons from March to May. The terrace faces away from it.",
    },
  },
  {
    name: "Hill Barn",
    photo: "hills",
    price: 96,
    note: "Two people, very quiet",
    answers: {
      "Do I need a car?": "Yes. The nearest bus stops 7 km away and does not run on Sunday.",
      "Can I work there?": "The connection is fine for calls. There is one desk, upstairs by the window.",
    },
  },
];

export default function Demo() {
  const [open, setOpen] = React.useState(true);
  const [at, setAt] = React.useState(0);
  const stay = STAYS[at]!;

  return (
    <AiSidePanel
      open={open}
      onOpenChange={setOpen}
      context={{ title: stay.name, note: stay.note, asks: Object.keys(stay.answers) }}
      onAsk={async (question) => {
        await new Promise((resolve) => setTimeout(resolve, 900));
        return stay.answers[question] ?? "I could not find that on the page. The host usually answers within an hour.";
      }}
      className="h-[26rem] max-w-3xl rounded-3xl bg-bg shadow-[var(--shadow-tactile-surface)]"
    >
      <ul className="m-0 list-none space-y-1 p-3">
        {STAYS.map((s, i) => (
          <li key={s.name}>
            <button
              type="button"
              aria-pressed={i === at}
              onClick={() => setAt(i)}
              className={cn(
                "flex w-full cursor-pointer items-center gap-4 rounded-2xl border-0 p-2.5 text-left outline-none transition-colors focus-visible:shadow-[var(--focus-ring)]",
                i === at ? "bg-accent" : "bg-transparent hover:bg-surface",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/images/nature/${s.photo}-640.avif`} alt="" className="block size-20 rounded-xl object-cover" />
              <span className="min-w-0">
                <span className="block truncate text-[15px] font-medium">{s.name}</span>
                <span className="block truncate text-[13px] text-body">{s.note}</span>
                <span className="mt-1.5 block font-medium tabular-nums">${s.price} a night</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </AiSidePanel>
  );
}
