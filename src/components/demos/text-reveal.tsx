"use client";

import * as React from "react";

import { TextReveal } from "@/components/ui/text-reveal";

export default function Demo() {
  const box = React.useRef<HTMLDivElement>(null);
  return (
    <div
      ref={box}
      tabIndex={0}
      aria-label="A paragraph to scroll through"
      className="relative h-72 w-full max-w-104 overflow-y-auto overscroll-contain rounded-3xl bg-bg px-7 shadow-[var(--shadow-tactile-surface)] outline-none [scrollbar-width:none] [mask-image:linear-gradient(transparent,black_15%,black_85%,transparent)]"
    >
      <p className="m-0 pt-28 pb-24 text-center text-[13px] text-muted-foreground">Scroll here</p>
      <TextReveal container={box}>
        We walked until the path gave up, and then a little further. Nobody spoke. The fog came in from the left, slowly, like someone who does not want to wake you. When it lifted we were standing on the edge of everything.
      </TextReveal>
      <div className="h-44" />
    </div>
  );
}
