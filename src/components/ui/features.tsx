"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface FeaturesProps {
  title: string;
  text?: string;
  features: { icon: React.ReactNode; title: string; text: string }[];
  className?: string;
}

/** No boxes. Space keeps them apart, and the icons keep the rhythm. */
export function Features({ title, text, features, className }: FeaturesProps) {
  return (
    <section data-slot="features" className={cn("@container w-full rounded-4xl bg-bg px-6 py-10 text-fg @3xl:px-12 @3xl:py-14", className)}>
      <h2 className="m-0 max-w-[18ch] text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-balance @3xl:text-4xl">{title}</h2>
      {text ? <p className="mt-4 mb-0 max-w-md text-base leading-relaxed text-body">{text}</p> : null}
      <ul className="m-0 mt-10 grid list-none gap-x-8 gap-y-9 p-0 @md:grid-cols-2 @3xl:grid-cols-3">
        {features.map((f) => (
          <li key={f.title}>
            <span aria-hidden="true" className="flex text-brand-text [&>svg]:size-6">
              {f.icon}
            </span>
            <h3 className="mt-3.5 mb-0 text-base font-semibold tracking-[-0.01em]">{f.title}</h3>
            <p className="mt-1 mb-0 text-sm leading-relaxed text-pretty text-body">{f.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
