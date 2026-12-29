"use client";

import { Panel } from "@/components/ui/kit";
import { SpoilerDust } from "@/components/ui/spoiler-dust";

export default function Demo() {
  return (
    <Panel className="max-w-96 text-[15px] leading-relaxed text-body">
      <p className="m-0">I finished the book you lent me. I was sure it was the gardener, but in the last chapter</p>
      <SpoilerDust className="my-1 -ml-1 font-medium text-fg">the lighthouse keeper opens the door and it is his own brother standing there.</SpoilerDust>
      <p className="m-0">Did you see that coming?</p>
    </Panel>
  );
}
