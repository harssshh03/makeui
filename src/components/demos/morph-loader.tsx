"use client";

import { MorphLoader } from "@/components/ui/morph-loader";

export default function Demo() {
  return (
    <div className="flex flex-col items-center gap-8">
      <MorphLoader size={88} />
      <div className="flex items-center gap-2.5 rounded-full bg-bg py-2 pr-4 pl-2.5 text-sm font-medium text-fg shadow-[var(--shadow-tactile-surface)]">
        <MorphLoader size={22} label="" />
        Drawing your room
      </div>
    </div>
  );
}
