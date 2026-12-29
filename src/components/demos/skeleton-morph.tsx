"use client";

import * as React from "react";

import { Btn, Panel } from "@/components/ui/kit";
import { SkeletonMorph } from "@/components/ui/skeleton-morph";

export default function Demo() {
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => {
    const timer = setTimeout(() => setReady(true), 1500);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div className="flex w-full max-w-72 flex-col items-center gap-4">
      <Panel className="p-3">
        <SkeletonMorph ready={ready} shape="rounded-[18px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/nature/lavender-640.avif" alt="Lavender in rows at sunset" className="block aspect-[16/10] w-full rounded-[18px] object-cover" />
        </SkeletonMorph>
        <div className="flex flex-col items-start gap-2 px-2 pt-4 pb-2">
          <SkeletonMorph ready={ready} order={1}>
            <h3 className="m-0 text-[17px] leading-tight font-semibold">The lavender road</h3>
          </SkeletonMorph>
          <SkeletonMorph ready={ready} order={2}>
            <p className="m-0 text-sm leading-snug text-muted-foreground">Eleven kilometres, best in the last week of June.</p>
          </SkeletonMorph>
          <SkeletonMorph ready={ready} order={3} className="mt-2" shape="rounded-xl">
            <Btn tone="solid">Save this walk</Btn>
          </SkeletonMorph>
        </div>
      </Panel>
      <Btn tone="quiet" onClick={() => setReady(!ready)}>
        {ready ? "Load again" : "Finish loading"}
      </Btn>
    </div>
  );
}
