"use client";

import { CopyButton } from "@/components/ui/copy-button";

export default function Demo() {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-2 rounded-2xl bg-bg py-1.5 pr-1.5 pl-5 shadow-[var(--shadow-tactile-surface)]">
        <span className="font-mono text-sm text-fg">SPRING-24</span>
        <CopyButton value="SPRING-24" className="bg-transparent hover:bg-accent" />
      </div>
      <CopyButton value="https://makeui.xyz" label="Copy link" />
    </div>
  );
}
