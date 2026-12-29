"use client";

import { CheckCircleIcon, MapPinIcon } from "@phosphor-icons/react";

import { HeroSection } from "@/components/ui/hero-section";

export default function Demo() {
  return (
    <HeroSection
      title="Notes that survive the weather"
      text="Fieldnote is a notebook for people who work outside. It needs no signal, and it does not mind the rain."
      action={{ label: "Start a notebook", href: "#start" }}
      aside="Free for 30 days"
      image={{ src: "/images/nature/valley-1600.avif", alt: "A wide valley in the morning" }}
    >
      <div className="mx-auto w-full max-w-88 rounded-t-3xl bg-bg p-5 pb-7 text-sm shadow-[var(--shadow-tactile-raised)]">
        <p className="m-0 flex items-center justify-between text-[13px] text-muted-foreground tabular-nums">
          <span className="flex items-center gap-1.5">
            <MapPinIcon weight="fill" className="size-4 text-brand" />
            Upper valley
          </span>
          6:42
        </p>
        <p className="mt-3 mb-0 text-base leading-relaxed">Fog until the second gate, then clear. Two herons by the water, same place as last week.</p>
        <p className="mt-4 mb-0 flex items-center gap-1.5 text-[13px] text-muted-foreground">
          <CheckCircleIcon weight="fill" className="size-4 text-success" />
          Kept on this phone
        </p>
      </div>
    </HeroSection>
  );
}
