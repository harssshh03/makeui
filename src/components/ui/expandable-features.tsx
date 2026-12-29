"use client";

import * as React from "react";
import { motion } from "motion/react";
import { PlusIcon } from "@phosphor-icons/react";

import { Fold, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ExpandableFeature {
  title: string;
  text: string;
  image: { src: string; alt: string };
}

export interface ExpandableFeaturesProps {
  title: string;
  features: ExpandableFeature[];
  className?: string;
}

/** The pictures wait on top of each other, so there is no flash when you change. */
export function ExpandableFeatures({ title, features, className }: ExpandableFeaturesProps) {
  const id = React.useId();
  const spring = useSettle();
  const [on, setOn] = React.useState(0);
  return (
    <section data-slot="expandable-features" className={cn("@container w-full rounded-4xl bg-bg p-3 text-fg", className)}>
      <div className="grid gap-3 @xl:grid-cols-2">
        <div className="flex flex-col justify-between gap-8 p-5 @3xl:p-8">
          <h2 className="m-0 max-w-[14ch] text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-balance @3xl:text-4xl">{title}</h2>
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {features.map((f, i) => {
              const open = on === i;
              return (
                <li key={f.title} className="relative isolate">
                  {open ? <motion.span layoutId={`${id}-on`} transition={spring} className="absolute inset-0 -z-10 rounded-2xl bg-accent" /> : null}
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`${id}-${i}`}
                    onClick={() => setOn(i)}
                    className={cn("flex w-full cursor-pointer items-center justify-between rounded-2xl border-0 bg-transparent px-4 py-3 text-left text-base font-medium outline-none transition-colors focus-visible:bg-brand/12", open ? "text-fg" : "text-muted-foreground hover:text-fg")}
                  >
                    {f.title}
                    <PlusIcon weight="bold" className={cn("size-3.5 transition-[rotate,opacity] duration-250", open && "rotate-45 opacity-0")} />
                  </button>
                  <Fold open={open} id={`${id}-${i}`}>
                    <p className="m-0 px-4 pb-4 text-sm leading-relaxed text-body">{f.text}</p>
                  </Fold>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-[22px] bg-accent @xl:aspect-auto @xl:min-h-[26rem]">
          {features.map((f, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={f.title}
              src={f.image.src}
              alt={on === i ? f.image.alt : ""}
              aria-hidden={on !== i}
              className={cn("absolute inset-0 size-full object-cover transition-[opacity,scale,filter] duration-500 ease-[cubic-bezier(.2,0,0,1)] motion-reduce:scale-100", on === i ? "opacity-100" : "scale-[1.04] opacity-0 blur-[4px]")}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
