"use client";

import { HoloCard } from "@/components/ui/holo-card";

export default function Demo() {
  return (
    <HoloCard>
      <div className="flex size-full flex-col justify-between bg-cover bg-center p-4 text-white" style={{ backgroundImage: "linear-gradient(to top, rgb(8 10 30 / .85), rgb(8 10 30 / .1) 55%), url(/images/nature/stars-640.avif)" }}>
        <span className="flex items-center justify-between text-xs font-medium">
          <span>Night walks</span>
          <span className="tabular-nums">07 of 40</span>
        </span>
        <span>
          <b className="block text-2xl leading-tight font-semibold tracking-[-0.03em]">The long river</b>
          <span className="mt-1 block text-[13px] leading-snug text-white/80">Seen from the north ridge on a night with no moon.</span>
        </span>
      </div>
    </HoloCard>
  );
}
