"use client";

import * as React from "react";
import { TextAaIcon } from "@phosphor-icons/react";

import { Btn, Choice, Toggle } from "@/components/ui/kit";
import { Popover } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export default function Demo() {
  const [size, setSize] = React.useState<"s" | "m" | "l">("m");
  const [wide, setWide] = React.useState(false);
  return (
    <div className="flex w-full max-w-88 flex-col gap-3">
      <div className="flex items-center justify-between text-fg">
        <span className="text-[15px] font-semibold">Chapter four</span>
        <Popover
          title="Reading"
          align="end"
          content={
            <div className="flex flex-col gap-4">
              <Choice
                label="Text size"
                value={size}
                onValueChange={setSize}
                className="w-full"
                options={[
                  { value: "s", label: "Small" },
                  { value: "m", label: "Normal" },
                  { value: "l", label: "Large" },
                ]}
              />
              <span className="flex items-center justify-between">
                More room between lines
                <Toggle label="More room between lines" on={wide} onChange={setWide} />
              </span>
            </div>
          }
        >
          <Btn className="bg-bg shadow-[var(--shadow-tactile-surface)]">
            <TextAaIcon className="size-4.5" />
            Text
          </Btn>
        </Popover>
      </div>
      <p className={cn("m-0 text-body transition-[font-size,line-height] duration-200", { s: "text-sm", m: "text-base", l: "text-lg" }[size], wide ? "leading-loose" : "leading-normal")}>
        The boat came in after dark, and nobody on the pier said a word until the ropes were tied.
      </p>
    </div>
  );
}
