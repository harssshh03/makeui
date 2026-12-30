"use client";

import { useTheme } from "@/components/theme-toggle";
import { Makeui } from "@/components/ui/brand-marks";
import { WorldToggle } from "@/components/ui/world-toggle";

/** Three places for three sizes. They all turn the same page. */
export default function Demo() {
  const { dark, set } = useTheme();
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3 text-sm text-fg">
      <div className="flex w-full flex-col items-center gap-9 rounded-[28px] bg-bg px-6 pt-13 pb-7 shadow-[var(--shadow-tactile-surface)]">
        <WorldToggle size="lg" dark={dark} onDarkChange={set} label="Dark mode, large" />
        <p className="m-0 max-w-72 text-center leading-relaxed text-balance text-body">The sun and the moon are always there. You only roll the world in front of one of them.</p>
      </div>
      <div className="flex w-full items-center justify-between gap-4 rounded-[28px] bg-bg py-4 pr-5 pl-6 shadow-[var(--shadow-tactile-surface)]">
        <span>
          <span className="block font-medium">Appearance</span>
          <span className="block text-[13px] text-muted-foreground">{dark ? "It is night here" : "It is day here"}</span>
        </span>
        <WorldToggle size="md" dark={dark} onDarkChange={set} label="Dark mode, medium" />
      </div>
      <div className="flex w-full items-center gap-2 rounded-[28px] bg-bg py-3 pr-4 pl-5 font-semibold tracking-[-0.03em] shadow-[var(--shadow-tactile-surface)]">
        <Makeui className="size-6.5" />
        makeui
        <WorldToggle size="sm" dark={dark} onDarkChange={set} label="Dark mode, small" className="ml-auto" />
      </div>
    </div>
  );
}
