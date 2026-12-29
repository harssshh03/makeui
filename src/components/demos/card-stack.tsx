"use client";

import { CardStack } from "@/components/ui/card-stack";

const PLACES = [
  { id: "lake", name: "Still lake", note: "Go before nine" },
  { id: "lavender", name: "Purple rows", note: "Two weeks in June" },
  { id: "stars", name: "No lamps", note: "Bring a blanket" },
  { id: "poppies", name: "Red field", note: "Closed shoes" },
];

export default function Demo() {
  return (
    <CardStack
      items={PLACES.map((p) => ({
        id: p.id,
        content: (
          <div className="relative size-full bg-cover bg-center text-white" style={{ backgroundImage: `url(/images/nature/${p.id}-640.avif)` }}>
            <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/60 to-transparent p-5 pt-16">
              <b className="block text-xl leading-tight font-semibold tracking-[-0.03em]">{p.name}</b>
              <span className="text-sm">{p.note}</span>
            </div>
          </div>
        ),
      }))}
    />
  );
}
