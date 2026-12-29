"use client";

import { Carousel } from "@/components/ui/carousel";

const PLACES = [
  { id: "valley", name: "Upper valley", note: "Three hours, one hut" },
  { id: "shore", name: "Morning shore", note: "Low tide at 6:20" },
  { id: "hills", name: "Forest lake", note: "Bring something to swim in" },
  { id: "dusk", name: "West pier", note: "Best in September" },
];

export default function Demo() {
  return (
    <Carousel
      label="Places to walk"
      slides={PLACES.map((p) => ({
        id: p.id,
        name: p.name,
        content: (
          <div className="flex aspect-[4/5] items-end rounded-[28px] bg-cover bg-center p-5 text-white" style={{ backgroundImage: `linear-gradient(to top, rgb(0 0 0 / .6), transparent 45%), url(/images/nature/${p.id}-1600.avif)` }}>
            <span>
              <b className="block text-2xl leading-tight font-semibold tracking-[-0.03em]">{p.name}</b>
              <span className="text-sm">{p.note}</span>
            </span>
          </div>
        ),
      }))}
    />
  );
}
