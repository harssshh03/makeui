"use client";

import { useTheme } from "@/components/theme-toggle";
import { Makeui } from "@/components/ui/brand-marks";
import { WorldToggle } from "@/components/ui/world-toggle";

/** On its own, and small in the bar of an app. Both turn the same page. */
export default function Demo() {
  const { dark, set } = useTheme();
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3 text-sm text-fg">
      <div className="flex w-full justify-center rounded-[28px] bg-bg px-6 py-14 shadow-[var(--shadow-tactile-surface)]">
        <WorldToggle size="lg" dark={dark} onDarkChange={set} label="Dark mode, large" />
      </div>
      <div className="flex w-full items-center gap-2 rounded-[28px] bg-bg py-3 pr-4 pl-5 font-semibold tracking-[-0.03em] shadow-[var(--shadow-tactile-surface)]">
        <Makeui className="size-6.5" />
        makeui
        <WorldToggle size="sm" dark={dark} onDarkChange={set} label="Dark mode, small" className="ml-auto" />
      </div>
    </div>
  );
}
