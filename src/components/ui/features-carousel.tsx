"use client";

import * as React from "react";
import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react";

import { Btn } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface CarouselFeature {
  title: string;
  text: string;
  image: string;
}

export interface FeaturesCarouselProps {
  title: string;
  features: CarouselFeature[];
  className?: string;
}

/** Plain scrolling underneath, so fingers, wheels, keys and buttons all work. */
export function FeaturesCarousel({ title, features, className }: FeaturesCarouselProps) {
  const row = React.useRef<HTMLUListElement>(null);
  const [at, setAt] = React.useState(0);
  const [end, setEnd] = React.useState(false);
  const go = (i: number) => {
    const el = row.current;
    const card = el?.children[Math.min(features.length - 1, Math.max(0, i))] as HTMLElement | undefined;
    el?.scrollTo({ left: (card?.offsetLeft ?? 0) - (el.children[0] as HTMLElement).offsetLeft, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  return (
    <section data-slot="features-carousel" className={cn("@container w-full overflow-hidden rounded-4xl bg-bg py-3 text-sm text-fg", className)}>
      <header className="flex items-end justify-between gap-6 px-8 pt-7 pb-7 @3xl:px-10 @3xl:pt-10">
        <h2 className="m-0 max-w-[14ch] text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-balance @3xl:text-4xl">{title}</h2>
        <div className="flex gap-1.5">
          <Btn aria-label="Back" disabled={at === 0} onClick={() => go(at - 1)} className="size-10 rounded-2xl p-0">
            <ArrowLeftIcon weight="bold" className="size-4" />
          </Btn>
          <Btn aria-label="Next" disabled={end} onClick={() => go(at + 1)} className="size-10 rounded-2xl p-0">
            <ArrowRightIcon weight="bold" className="size-4" />
          </Btn>
        </div>
      </header>
      <ul
        ref={row}
        tabIndex={0}
        aria-label={title}
        onScroll={(e) => {
          const el = e.currentTarget;
          const step = (el.children[1] as HTMLElement | undefined)?.offsetLeft ?? 1;
          setAt(Math.round(el.scrollLeft / Math.max(1, step - (el.children[0] as HTMLElement).offsetLeft)));
          setEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
        }}
        className="relative m-0 flex snap-x snap-mandatory list-none scroll-px-3 gap-3 overflow-x-auto px-3 pb-3 outline-none [scrollbar-width:none]"
      >
        {features.map((f, i) => (
          <li key={f.title} className="w-[min(20rem,72cqw)] shrink-0 snap-start">
            <div className={cn("aspect-[4/5] overflow-hidden rounded-[22px] bg-accent transition-opacity duration-300", i < at && "opacity-50")}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.image} alt="" className="size-full object-cover" draggable={false} />
            </div>
            <div className="px-3 pt-4">
              <h3 className="m-0 text-base font-semibold tracking-[-0.01em]">{f.title}</h3>
              <p className="mt-1 mb-0 leading-relaxed text-pretty text-body">{f.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
