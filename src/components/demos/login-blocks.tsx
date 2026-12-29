"use client";

import { LeafIcon } from "@phosphor-icons/react";

import { LoginBlocks } from "@/components/ui/login-blocks";

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4 py-6">
      <LoginBlocks
        title="Open your notebook"
        logo={<LeafIcon weight="fill" className="size-8 text-success" />}
        onEmail={() => wait(900)}
        onCode={async (code) => {
          await wait(800);
          return code === "246810";
        }}
      />
      <p className="m-0 text-[13px] text-muted-foreground tabular-nums">Any address works. The code is 246810.</p>
    </div>
  );
}
